"""Transactional email — port of `services/emailService.ts`.

Provider precedence mirrors Express: Resend (HTTP, works on serverless) first,
then SMTP, then a development fallback that logs the message.

Every send is fire-and-forget at the call sites (`.catch(log.warn)` in Express),
so a delivery failure never changes an API response.

Every template goes through `_render`, which puts the logo, an icon and the
footer around its blocks. How those look is in `email_template`. Anything that
came from a user (names, site names, messages) is escaped before it reaches the
HTML.
"""

from __future__ import annotations

import base64
import functools
import html
import re
import smtplib
from collections.abc import Awaitable, Callable, Sequence
from contextvars import ContextVar
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from email.message import EmailMessage
from email.utils import formataddr, parseaddr
from typing import Any, ParamSpec, TypeVar

import anyio
import httpx

from .. import db
from ..config import get_settings
from ..logging import create_logger
from .email_template import (
    FONT,
    THRAVIC,
    button,
    code_block,
    details,
    document,
    esc,
    facts,
    heading,
    icon,
    link,
    meter,
    note,
    paragraph,
    stats,
    subheading,
)

log = create_logger("Email")

RESEND_ENDPOINT = "https://api.resend.com/emails"


class EmailSendError(RuntimeError):
    """Raised by `send_email_or_raise` when a configured provider fails."""


@dataclass(frozen=True)
class Attachment:
    filename: str
    content: bytes
    mime_type: str = "application/pdf"


def _sender() -> str:
    return get_settings().SMTP_FROM or "Thravic <onboarding@resend.dev>"


def sender_named(name: str) -> str:
    """Our sending address under another display name (white-label emails)."""
    _, address = parseaddr(_sender())
    clean = re.sub(r"[\r\n<>\"]", "", name).strip()[:60]
    return formataddr((clean, address)) if clean else _sender()


async def _send_via_resend(
    api_key: str,
    to: str,
    subject: str,
    html_body: str,
    text: str = "",
    reply_to: str = "",
    sender: str = "",
    attachments: Sequence[Attachment] = (),
) -> tuple[bool, str]:
    """Returns `(ok, error_message)`; the message is empty on success."""
    payload: dict[str, Any] = {
        "from": sender or _sender(), "to": [to], "subject": subject, "html": html_body
    }
    if text:
        payload["text"] = text
    if reply_to:
        payload["reply_to"] = reply_to
    if attachments:
        payload["attachments"] = [
            {"filename": a.filename, "content": base64.b64encode(a.content).decode()}
            for a in attachments
        ]
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.post(
                RESEND_ENDPOINT,
                headers={"Authorization": f"Bearer {api_key}"},
                json=payload,
            )
        if response.status_code >= 400:
            log.error(f"Resend error → {to}: {response.text[:200]}")
            return False, response.text[:200]
        log.info(f'Email sent via Resend — "{subject}" → {to}')
        return True, ""
    except Exception as exc:
        log.error(f"Resend FAILED → {to}: {exc}")
        return False, str(exc)


def _send_via_smtp_sync(
    to: str,
    subject: str,
    html_body: str,
    text: str = "",
    reply_to: str = "",
    sender: str = "",
    attachments: Sequence[Attachment] = (),
) -> tuple[bool, str]:
    """Returns `(ok, error_message)`; the message is empty on success."""
    settings = get_settings()
    if not (settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASS):
        return False, "No SMTP provider configured"

    message = EmailMessage()
    message["From"] = sender or _sender()
    message["To"] = to
    message["Subject"] = subject
    if reply_to:
        message["Reply-To"] = reply_to
    # Plain text first, HTML as the preferred alternative
    if text:
        message.set_content(text)
        message.add_alternative(html_body, subtype="html")
    else:
        message.set_content(html_body, subtype="html")
    for attachment in attachments:
        maintype, _, subtype = attachment.mime_type.partition("/")
        message.add_attachment(
            attachment.content, maintype=maintype, subtype=subtype, filename=attachment.filename
        )

    try:
        port = settings.SMTP_PORT or 587
        with smtplib.SMTP(settings.SMTP_HOST, port, timeout=15) as server:
            if port != 465:
                server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASS)
            server.send_message(message)
        log.info(f'Email sent via SMTP — "{subject}" → {to}')
        return True, ""
    except Exception as exc:
        log.error(f"SMTP FAILED → {to}: {exc}")
        return False, str(exc)


# ── Email log ────────────────────────────────────────────────────────────────
# Every send is written to `email_log` for the admin's per-user email history.
# The template a send came from is its `kind`: each `send_*_email` below is
# wrapped in `_kind(...)`, and callers outside this module pass `kind=`.

_current_kind: ContextVar[str] = ContextVar("email_kind", default="other")

_P = ParamSpec("_P")
_R = TypeVar("_R")


def _kind(name: str) -> Callable[[Callable[_P, Awaitable[_R]]], Callable[_P, Awaitable[_R]]]:
    def wrap(fn: Callable[_P, Awaitable[_R]]) -> Callable[_P, Awaitable[_R]]:
        @functools.wraps(fn)
        async def inner(*args: _P.args, **kwargs: _P.kwargs) -> _R:
            token = _current_kind.set(name)
            try:
                return await fn(*args, **kwargs)
            finally:
                _current_kind.reset(token)

        return inner

    return wrap


async def _log_email(to: str, subject: str, kind: str, status: str, error: str = "") -> None:
    """One `email_log` row; never lets a logging problem affect the send."""
    if db.pool is None:
        return
    try:
        await db.execute(
            """
            INSERT INTO email_log (user_id, to_email, subject, kind, status, error)
            VALUES ((SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1),
                    $1, $2, $3, $4, NULLIF($5, ''))
            """,
            to[:320],
            subject[:300],
            (kind or _current_kind.get())[:40],
            status,
            error[:1000],
        )
    except Exception as exc:  # noqa: BLE001
        log.warning(f"Could not log email to {to}: {exc}")


async def send_email(
    to: str, subject: str, html: str, text: str = "", reply_to: str = "", *, kind: str = ""
) -> None:
    """Deliver an email using Resend, then SMTP, then the dev fallback.

    `reply_to` makes the recipient's Reply button answer that address instead
    of the no-reply sender.
    """
    settings = get_settings()
    error = ""

    if settings.RESEND_API_KEY:
        ok, error = await _send_via_resend(settings.RESEND_API_KEY, to, subject, html, text, reply_to)
        if ok:
            await _log_email(to, subject, kind, "sent")
            return

    ok, smtp_error = await anyio.to_thread.run_sync(_send_via_smtp_sync, to, subject, html, text, reply_to)
    if ok:
        await _log_email(to, subject, kind, "sent")
        return

    if settings.RESEND_API_KEY or (settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASS):
        await _log_email(to, subject, kind, "failed", error or smtp_error)
        return

    await _log_email(to, subject, kind, "dev")
    log.warning("No email provider configured (set RESEND_API_KEY or SMTP_HOST)")
    log.info(f"[DEV EMAIL] To: {to} | Subject: {subject}")
    log.info(f"[DEV EMAIL] {text or html}")


async def send_email_or_raise(
    to: str,
    subject: str,
    html: str,
    text: str = "",
    *,
    reply_to: str = "",
    sender: str = "",
    attachments: Sequence[Attachment] = (),
    kind: str = "",
) -> None:
    """Express-compatible send that surfaces provider failures.

    `send_email` above degrades gracefully because every call site mirrors the
    Express `.catch(log.warn)`. Jobs that retry, and the `/api/test-email`
    diagnostic, need to see failures: this raises when a configured provider
    rejects, and falls back to a log line only when no provider is configured.

    DEVIATION: the error *message* text comes from httpx/smtplib rather than the
    Resend SDK / nodemailer, so it is not byte-identical to Express.
    """
    settings = get_settings()

    if settings.RESEND_API_KEY:
        ok, error = await _send_via_resend(
            settings.RESEND_API_KEY, to, subject, html, text, reply_to, sender, attachments
        )
        await _log_email(to, subject, kind, "sent" if ok else "failed", error)
        if not ok:
            raise EmailSendError(error)
        return

    if settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASS:
        ok, error = await anyio.to_thread.run_sync(
            _send_via_smtp_sync, to, subject, html, text, reply_to, sender, attachments
        )
        await _log_email(to, subject, kind, "sent" if ok else "failed", error)
        if not ok:
            raise EmailSendError(error)
        return

    await _log_email(to, subject, kind, "dev")
    log.warning("No email provider configured (set RESEND_API_KEY or SMTP_HOST)")
    log.info(f"[DEV EMAIL] To: {to} | Subject: {subject}")
    log.info(f"[DEV EMAIL] {text or html}")


# ── Layout ───────────────────────────────────────────────────────────────────


def _frontend() -> str:
    return (get_settings().FRONTEND_URL or "http://localhost:3000").rstrip("/")


def _plain(paragraphs: Sequence[str]) -> str:
    """The plain-text version of paragraphs written as HTML."""
    return "\n\n".join(html.unescape(re.sub(r"<[^>]+>", "", p)) for p in paragraphs)


def _change(now: int, before: int) -> tuple[str, str]:
    """`("Up 12%", colour)` for a value against the previous period."""
    if before == 0:
        return ("New", THRAVIC.up) if now else ("No change", THRAVIC.muted)
    pct = round((now - before) / before * 100)
    if pct == 0:
        return "No change", THRAVIC.muted
    return (f"Up {pct:,}%", THRAVIC.up) if pct > 0 else (f"Down {abs(pct)}%", THRAVIC.down)


def _render(
    *,
    subject: str,
    icon_name: str,
    title: str,
    blocks: Sequence[str],
    reason: str,
    preheader: str = "",
    manage_link: bool = False,
) -> str:
    """The full HTML document. `title` and `reason` are escaped; `blocks` are trusted HTML."""
    base = _frontend()
    top = (
        '<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
        '<td class="left" height="96" style="padding:0 0 0 40px;vertical-align:middle;">'
        f'<a href="{esc(base)}" style="font-family:{FONT};font-size:20px;line-height:28px;font-weight:600;'
        f'color:{THRAVIC.ink};text-decoration:none;"><img src="{esc(base)}/email/thravic.png" '
        'width="148" height="32" alt="thravic" style="display:block;border:0;width:148px;height:32px;"></a></td>'
        '<td align="right" width="120" style="padding:0;vertical-align:top;">'
        f'<img class="art" src="{esc(base)}/email/corner.png" width="120" height="96" alt="" '
        'style="display:block;border:0;width:120px;height:96px;"></td></tr></table></td></tr>'
    )
    footer = [esc(reason)]
    if manage_link:
        footer.append(
            link(f"{base}/dashboard/settings?tab=notifications", "Manage email notifications")
        )
    footer.append(
        "Thravic, web analytics that respects privacy. " + link(base, base.split("//")[-1])
    )
    footer_html = "".join(
        paragraph(line, small=True, muted=True, gap=0 if i == len(footer) - 1 else 8)
        for i, line in enumerate(footer)
    )
    return document(
        subject=subject,
        preheader=preheader,
        top_html=top,
        inner_html=icon(base, icon_name) + heading(title) + "".join(blocks)
        + f'<div style="padding:8px 0 0;">{footer_html}</div>',
    )


def _greeting(name: str | None) -> str:
    return paragraph(f"Hi {esc(name or 'there')},")


def _small(inner_html: str) -> str:
    return paragraph(inner_html, small=True, muted=True)


def _when(value: Any) -> str:
    """`Fri, 9 Oct 2026, 11:53 UTC`; anything that isn't a datetime is shown as is."""
    if not isinstance(value, datetime):
        return str(value)
    utc = value.astimezone(UTC) if value.tzinfo else value.replace(tzinfo=UTC)
    return f"{utc:%a}, {utc.day} {utc:%b %Y, %H:%M} UTC"


def _js_date_string(value: datetime) -> str:
    """`Date.prototype.toDateString()` -> `Wed Oct 17 2026`.

    Note the day is **not** zero-padded here, unlike `Date.prototype.toString()`.
    """
    utc = value.astimezone(UTC)
    weekday = ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")[utc.weekday()]
    month = (
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    )[utc.month - 1]
    return f"{weekday} {month} {utc.day} {utc.year}"


# Order matters: Edge and Opera also say Chrome, and Chrome also says Safari.
_BROWSERS = (
    (r"Edg(e|A|iOS)?/", "Edge"), (r"OPR/|Opera", "Opera"), (r"SamsungBrowser/", "Samsung Internet"),
    (r"Firefox/|FxiOS/", "Firefox"), (r"Chrome/|CriOS/", "Chrome"), (r"Safari/", "Safari"),
)
_SYSTEMS = (
    (r"iPhone", "iPhone"), (r"iPad", "iPad"), (r"Android", "Android"), (r"Windows", "Windows"),
    (r"CrOS", "ChromeOS"), (r"Macintosh|Mac OS X", "Mac"), (r"Linux", "Linux"),
)


def _device(user_agent: str) -> str:
    """`Chrome on Windows`, or the raw string when it isn't a browser we know."""
    browser = next((name for pattern, name in _BROWSERS if re.search(pattern, user_agent)), "")
    system = next((name for pattern, name in _SYSTEMS if re.search(pattern, user_agent)), "")
    return f"{browser} on {system}" if browser and system else user_agent or "Unknown"


# ── Account ──────────────────────────────────────────────────────────────────

AFFECTS_YOU = "You get this because it affects your account."


@_kind("welcome")
async def send_welcome_email(to: str, name: str) -> None:
    base = _frontend()
    subject = "Welcome to Thravic"
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="rocket",
            title=f"Welcome to Thravic, {name or 'there'}",
            preheader="Add your site and see your first visitors in minutes.",
            blocks=[
                paragraph("Your account is ready. Add your website and paste the tracking snippet "
                          "into its pages. Visits show up on your dashboard within seconds."),
                button(f"{base}/dashboard/tracking", "Add your first site"),
                _small("No cookies and no personal data. Thravic counts visits without "
                       "tracking people."),
            ],
            reason="You get this because you created a Thravic account.",
        ),
        f"Welcome to Thravic, {name or 'there'}!\n\nYour account is ready. Add your website "
        f"and install the tracking snippet: {base}/dashboard/tracking",
    )


@_kind("login_alert")
async def send_login_alert_email(
    to: str, name: str, ip: str, user_agent: str, when: Any
) -> None:
    base = _frontend()
    subject = "New sign in to your Thravic account"
    device = _device(user_agent)
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="log-in",
            title="New sign in to your account",
            preheader=f"Signed in from {ip}.",
            blocks=[
                _greeting(name),
                paragraph("Your Thravic account was just signed in to."),
                details([("Time", _when(when)), ("IP address", ip), ("Device", device)]),
                paragraph("If this was you, there’s nothing to do. If it wasn’t, reset your "
                          "password now."),
                button(f"{base}/forgot-password", "Reset password"),
            ],
            reason="We send this for every new sign in to keep your account safe.",
        ),
        f"Hi {name or 'there'},\n\nNew sign in to your Thravic account.\n"
        f"Time: {_when(when)}\nIP: {ip}\nDevice: {device}\n\n"
        f"If this wasn’t you, reset your password: {base}/forgot-password",
    )


@_kind("password_reset")
async def send_password_reset_email(to: str, reset_link: str, expires_minutes: int = 15) -> None:
    subject = "Reset your Thravic password"
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="key-round",
            title="Reset your password",
            preheader=f"This link expires in {expires_minutes} minutes.",
            blocks=[
                paragraph("We got a request to reset the password for your Thravic account. "
                          f"The link works once and expires in {expires_minutes} minutes."),
                button(reset_link, "Choose a new password"),
                _small("If the button doesn’t work, paste this into your browser:<br>"
                       f'<span style="word-break:break-all;">{esc(reset_link)}</span>'),
                _small("Didn’t ask for this? Ignore this email and your password stays the same."),
            ],
            reason="You get this because someone entered your email on our password page.",
        ),
        f"Reset your Thravic password (expires in {expires_minutes} minutes):\n{reset_link}\n\n"
        "Didn’t ask for this? Ignore this email and your password stays the same.",
    )


@_kind("password_changed")
async def send_password_changed_email(to: str, name: str, ip: str) -> None:
    base = _frontend()
    subject = "Your Thravic password was changed"
    now = _when(datetime.now(UTC))
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="lock",
            title="Your password was changed",
            preheader=f"Changed from {ip}.",
            blocks=[
                _greeting(name),
                paragraph("The password for your Thravic account was just changed."),
                details([("Time", now), ("IP address", ip)]),
                paragraph("If you didn’t do this, reset your password right away and contact "
                          "support."),
                button(f"{base}/forgot-password", "Reset password"),
            ],
            reason="We send this every time your password changes.",
        ),
        f"Hi {name or 'there'},\n\nYour Thravic password was changed at {now} from {ip}.\n\n"
        f"If this wasn’t you, reset it now: {base}/forgot-password",
    )


@_kind("account_suspended")
async def send_account_suspended_email(to: str, name: str) -> None:
    base = _frontend()
    subject = "Your Thravic account has been suspended"
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="ban",
            title="Your account has been suspended",
            blocks=[
                _greeting(name),
                paragraph("Your Thravic account has been suspended, so you can no longer sign in."),
                paragraph("If you believe this is a mistake, contact us and we’ll review your "
                          "account."),
                button(f"{base}/contact", "Contact support"),
            ],
            reason=AFFECTS_YOU,
        ),
        f"Hi {name or 'there'},\n\nYour Thravic account has been suspended. Please contact "
        f"support if you believe this is a mistake: {base}/contact",
    )


@_kind("account_reactivated")
async def send_account_reactivated_email(to: str, name: str) -> None:
    base = _frontend()
    subject = "Your Thravic account has been reactivated"
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="user-check",
            title="Your account is active again",
            blocks=[
                _greeting(name),
                paragraph("Your Thravic account has been reactivated and you can sign in again."),
                button(f"{base}/login", "Sign in"),
            ],
            reason=AFFECTS_YOU,
        ),
        f"Hi {name or 'there'},\n\nYour Thravic account has been reactivated. "
        f"You can now sign in at {base}/login",
    )


@_kind("account_restricted")
async def send_account_restricted_email(to: str, name: str, grace_days: int) -> None:
    """The account was restricted because its owner is under 18."""
    base = _frontend()
    subject = "Your Thravic account has been restricted"
    paragraphs = [
        "Thravic is only for people aged 18 or older, so your account has been "
        "restricted. The dashboard is locked and your sites have stopped collecting data.",
        f"The account and its data will be deleted in {grace_days} days. If your date of "
        "birth was entered by mistake, contact support before then and we’ll correct it.",
    ]
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="user-x",
            title=subject,
            blocks=[
                _greeting(name),
                *(paragraph(p) for p in paragraphs),
                button(f"{base}/contact", "Contact support"),
            ],
            reason=AFFECTS_YOU,
        ),
        f"Hi {name or 'there'},\n\n{_plain(paragraphs)}\n\nContact support: {base}/contact",
    )


# ── Billing ──────────────────────────────────────────────────────────────────


@_kind("payment_receipt")
async def send_payment_receipt_email(
    to: str,
    name: str,
    plan_name: str,
    amount: float,
    currency: str,
    reference: str,
    period_end: datetime,
) -> None:
    """Receipt for a one-off payment. `amount` is in currency units (naira, not
    kobo); `period_end` is when the paid period ends — renewals extend it."""
    base = _frontend()
    paid = f"{currency} {amount:,.2f}"
    ends = _js_date_string(period_end)
    subject = f"Thravic payment confirmed ({plan_name} plan)"
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="receipt",
            title="Payment confirmed",
            preheader=f"{paid} for the {plan_name} plan.",
            blocks=[
                _greeting(name),
                paragraph("Thanks, your payment went through. Here’s your receipt."),
                details([("Plan", plan_name), ("Amount", paid), ("Reference", reference),
                         ("Active until", ends)]),
                paragraph("Plans don’t renew automatically. We’ll email you a week before this "
                          "date so you can renew."),
                button(f"{base}/dashboard/settings?tab=subscription", "Manage subscription"),
            ],
            reason="Keep this email as your receipt.",
        ),
        f"Hi {name or 'there'},\n\nPayment confirmed for the {plan_name} plan.\n\n"
        f"Amount: {paid}\nReference: {reference}\nActive until: {ends}\n\n"
        "Plans don’t renew automatically. We’ll email you a week before this date.\n\n"
        f"Manage your subscription at {base}/dashboard/settings?tab=subscription",
    )


@_kind("subscription_notice")
async def send_subscription_notice_email(
    to: str,
    name: str,
    kind: str,
    *,
    plan_name: str,
    period_end: datetime,
    grace_days: int,
    free_plan_name: str = "Hobby",
    free_sites: int = 1,
    paused_sites: int = 0,
    data_hold_days: int = 90,
) -> None:
    """One email per stage of a paid period that is ending:

    `renew_7d` / `renew_1d` before the end, `grace_started` when it ends (access
    continues `grace_days` more), `downgraded` when the account falls back to the
    free plan. Raises if the provider rejects it, so the job can retry.
    """
    renew_url = f"{_frontend()}/dashboard/settings?tab=subscription"
    sites_url = f"{_frontend()}/dashboard/tracking"
    ends = _js_date_string(period_end)
    grace_ends = _js_date_string(period_end + timedelta(days=grace_days))
    plan, free = esc(plan_name), esc(free_plan_name)
    data_kept = (
        f"Your data is kept for {data_hold_days} days and everything comes back when you renew."
    )

    if kind in ("renew_7d", "renew_1d"):
        when = "tomorrow" if kind == "renew_1d" else f"on {ends}"
        icon_name = "calendar-clock"
        subject = f"Your Thravic {plan_name} plan ends {when}"
        paragraphs = [
            f"Plans don’t renew automatically. Renew before {ends} to keep your "
            f"{plan} features without a break.",
            f"If you don’t, you keep access for {grace_days} more days, then the account "
            f"moves to the free {free} plan. {data_kept}",
        ]
        action = "Renew now"
        reason = "You get this because your plan is about to end."
    elif kind == "grace_started":
        icon_name = "hourglass"
        subject = f"Your Thravic {plan_name} plan has ended. You have {grace_days} days to renew"
        paragraphs = [
            f"Your {plan} plan ended on {ends}. You keep full access until {grace_ends}.",
            f"After that the account moves to the free {free} plan. {data_kept}",
        ]
        action = "Renew now"
        reason = "You get this because your plan has ended."
    elif kind == "downgraded":
        icon_name = "credit-card"
        subject = f"Your Thravic account is now on the {free_plan_name} plan"
        paragraphs = [
            f"Your {plan} plan wasn’t renewed, so on {grace_ends} the account moved to the "
            f"free {free} plan. Nothing was deleted. {data_kept}",
        ]
        if paused_sites:
            paragraphs.append(
                f"{free} covers {free_sites} website{'' if free_sites == 1 else 's'}, so "
                f"{paused_sites} of your sites stopped collecting. Their data stays, and you can "
                f"choose which site keeps collecting on the {link(sites_url, 'Tracking')} page."
            )
        action = f"Renew {plan_name}"
        reason = "You get this because your plan has changed."
    else:
        raise ValueError(f"Unknown subscription notice {kind!r}")

    await send_email_or_raise(
        to,
        subject,
        _render(
            subject=subject,
            icon_name=icon_name,
            title=subject,
            blocks=[_greeting(name), *(paragraph(p) for p in paragraphs), button(renew_url, action)],
            reason=reason,
        ),
        f"Hi {name or 'there'},\n\n{_plain(paragraphs)}\n\n{action}: {renew_url}",
    )


@_kind("usage_limit")
async def send_usage_limit_email(
    to: str,
    name: str,
    threshold: int,
    used: int,
    limit: int,
    plan: str,
    resets_at: datetime,
) -> None:
    """Event allowance at 80%, used up (100%: still collecting, within the grace
    headroom), or past the grace limit (collection stopped). `resets_at` is when
    the allowance renews (the plan's billing cycle, or the 1st for free accounts).
    Raises if the provider rejects it, so the caller can try again later instead
    of losing it."""
    billing_url = f"{_frontend()}/dashboard/settings?tab=subscription"
    used_text, limit_text = f"{used:,}", f"{limit:,}"
    safe_plan = esc(plan)
    renews = _js_date_string(resets_at)

    if threshold > 100:
        icon_name = "pause"
        subject = "Thravic has stopped storing your events"
        lead = (
            f"Your sites have sent {used_text} events. That is past the {limit_text} in the "
            f"{safe_plan} plan and the extra {threshold - 100}% we allow on top."
        )
        after = (
            "New events and session recordings are not being stored until the allowance "
            f"renews on {renews}, or until you upgrade."
        )
        reason = "You get this because your account passed its limit."
    elif threshold == 100:
        icon_name = "gauge"
        subject = "Your Thravic event limit has been reached"
        lead = (
            f"Your sites have sent {used_text} events. The {safe_plan} plan includes "
            f"{limit_text} for this period."
        )
        after = (
            "Nothing is lost yet. We keep collecting for a while longer, then new events stop "
            f"being stored until the allowance renews on {renews}. Upgrade now to keep everything."
        )
        reason = "You get this because your account reached its limit."
    else:
        icon_name = "gauge"
        subject = f"You have used {threshold}% of your Thravic events"
        lead = (
            f"Your sites have sent {used_text} of the {limit_text} events in the {safe_plan} "
            "plan for this period."
        )
        after = (
            "Past the allowance we keep collecting for a while. Then new events stop being "
            f"stored until it renews on {renews}."
        )
        reason = "You get this because your account is close to its limit."

    await send_email_or_raise(
        to,
        subject,
        _render(
            subject=subject,
            icon_name=icon_name,
            title=subject,
            preheader=f"{used_text} of {limit_text} events used.",
            blocks=[_greeting(name), paragraph(lead), meter(used, limit), paragraph(after),
                    button(billing_url, "See usage and plans")],
            reason=reason,
        ),
        f"Hi {name or 'there'},\n\n{_plain([lead, after])}\n\nSee usage and plans: {billing_url}",
    )


# ── Notifications (Settings → Notifications) ─────────────────────────────────


def _site_link(path: str, domain_id: str | None) -> str:
    """A dashboard link that opens on the site the email is about, not whichever was last picked."""
    return f"{_frontend()}{path}" + (f"?site={domain_id}" if domain_id else "")


@_kind("alerts")
async def send_alerts_email(to: str, name: str, items: Sequence[dict[str, Any]]) -> None:
    """New smart alerts across an owner's sites, in one email.

    Each item has `domain`, `domain_id` and `alert` (an `alert_service.Alert`)."""
    base = _frontend()
    count = len(items)
    subject = (
        items[0]["alert"].title if count == 1 else f"{count} things need your attention"
    )
    blocks: list[str] = []
    lines: list[str] = []
    for item in items:
        alert, domain_id = item["alert"], item["domain_id"]
        open_url = _site_link(alert.link, domain_id)
        watch = [
            (f"{base}/dashboard/sessions?site={domain_id}&recording={rid}", f"Recording {n}")
            for n, rid in enumerate(alert.recordings, 1)
        ]
        links = " &nbsp; ".join(
            [link(open_url, "Open in Thravic")] + [link(url, label) for url, label in watch]
        )
        blocks.append(note(alert.title, alert.message, links))
        lines.append(
            f"{alert.title}\n{alert.message}\nOpen in Thravic: {open_url}"
            + "".join(f"\n{label}: {url}" for url, label in watch)
        )
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="bell",
            title="Something changed on your site" if count == 1 else subject,
            preheader=items[0]["alert"].message,
            blocks=[
                _greeting(name),
                paragraph("Thravic noticed this in the last few hours, compared with a normal day."),
                *blocks,
                button(f"{base}/dashboard/alerts", "See all alerts"),
            ],
            reason="You get this because alerts are on for your account.",
            manage_link=True,
        ),
        f"Hi {name or 'there'},\n\n" + "\n\n".join(lines)
        + f"\n\nSee all alerts: {base}/dashboard/alerts",
    )


def _site_report(site: dict[str, Any], *, named: bool) -> str:
    """One site's week: three numbers with their change, then top page and source."""
    items = []
    for label, key in (("Visitors", "visitors"), ("Sessions", "sessions"), ("Pageviews", "pageviews")):
        now, before = int(site.get(key) or 0), int(site.get(f"{key}_before") or 0)
        items.append((label, f"{now:,}", *_change(now, before)))
    extras = [
        (label, site[key])
        for label, key in (("Top page", "top_page"), ("Top source", "top_source"))
        if site.get(key)
    ]
    return (
        (subheading(site["domain"]) if named else "")
        + stats(items)
        + (details(extras) if extras else "")
    )


@_kind("weekly_report")
async def send_weekly_report_email(
    to: str, name: str, sites: Sequence[dict[str, Any]], week_start: datetime, week_end: datetime
) -> None:
    """Last week per site, each number against the week before. Raises on failure
    so the job can release its claim and retry."""
    base = _frontend()
    last_day = week_end - timedelta(days=1)
    period = f"{week_start.day} {week_start:%b} to {last_day.day} {last_day:%b %Y}"
    total = sum(int(s.get("visitors") or 0) for s in sites)
    subject = f"Your Thravic week: {total:,} visitor{'' if total == 1 else 's'}"
    who = sites[0]["domain"] if len(sites) == 1 else "your sites"
    lines = []
    for s in sites:
        change, _ = _change(int(s.get("visitors") or 0), int(s.get("visitors_before") or 0))
        lines.append(
            f"{s['domain']}: {int(s.get('visitors') or 0):,} visitors ({change}), "
            f"{int(s.get('sessions') or 0):,} sessions, {int(s.get('pageviews') or 0):,} pageviews"
        )
    await send_email_or_raise(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="chart",
            title="Your weekly report",
            preheader=f"{period}, compared with the week before.",
            blocks=[
                _greeting(name),
                paragraph(f"Here’s how {esc(who)} did from {esc(period)}, compared with the "
                          "week before."),
                *(_site_report(s, named=len(sites) > 1) for s in sites),
                button(f"{base}/dashboard", "Open dashboard"),
            ],
            reason="You get this because weekly reports are on for your account.",
            manage_link=True,
        ),
        f"Hi {name or 'there'},\n\nYour Thravic week, {period}:\n\n" + "\n".join(lines)
        + f"\n\nOpen dashboard: {base}/dashboard",
    )


@_kind("insight_alert")
async def send_insight_alert_email(
    to: str,
    name: str,
    domain: str,
    insights: Sequence[dict[str, Any]],
    domain_id: str | None = None,
    weekly: bool = False,
) -> None:
    """High-priority insights for one site. Raises on failure so the job can retry.

    `weekly` is the free plan's Monday preview: its button leads to the plans,
    since the Insights page itself needs a paid plan."""
    url = (
        f"{_frontend()}/dashboard/settings?tab=subscription"
        if weekly
        else _site_link("/dashboard/insights", domain_id)
    )
    action = "Get daily insights" if weekly else "See all insights"
    count = len(insights)
    subject = (
        f"{insights[0]['title']} ({domain})" if count == 1
        else f"{count} things need attention on {domain}"
    )
    text = "\n\n".join(
        f"{i['title']}\n{i.get('description') or ''}\nNext step: {i.get('recommendation') or ''}"
        for i in insights
    )
    await send_email_or_raise(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="lightbulb",
            title=f"New insights for {domain}",
            preheader=insights[0]["title"],
            blocks=[
                _greeting(name),
                paragraph(f"{'This week’s' if weekly else 'Today’s'} analysis of {esc(domain)} "
                          "found something worth a look."),
                *(
                    note(i["title"], i.get("description") or "",
                         f"Next step: {esc(i.get('recommendation') or '')}")
                    for i in insights
                ),
                button(url, action),
            ],
            reason="You get this because AI insight alerts are on for your account.",
            manage_link=True,
        ),
        f"Hi {name or 'there'},\n\nNew insights for {domain}:\n\n{text}\n\n"
        f"{action}: {url}",
    )


def _message_blocks(message: str) -> list[str]:
    """Free text: paragraphs on blank lines, line breaks kept, all escaped."""
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", message.strip()) if p.strip()]
    return [paragraph(esc(p).replace("\n", "<br>")) for p in paragraphs]


@_kind("product_update")
async def send_product_update_email(to: str, name: str, subject: str, message: str) -> None:
    """An announcement to someone who opted in to product updates. Raises on failure."""
    base = _frontend()
    await send_email_or_raise(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="megaphone",
            title=subject,
            preheader=message.strip().split("\n")[0][:120],
            blocks=[_greeting(name), *_message_blocks(message),
                    button(f"{base}/dashboard", "Open Thravic")],
            reason="You get this because product updates are on for your account.",
            manage_link=True,
        ),
        f"Hi {name or 'there'},\n\n{message.strip()}\n\n"
        f"Turn these off: {base}/dashboard/settings?tab=notifications",
    )


# ── Other mail ───────────────────────────────────────────────────────────────


@_kind("direct")
async def send_direct_email(to: str, name: str, subject: str, message: str) -> None:
    """A message an admin wrote to one user."""
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="message-square",
            title=subject,
            blocks=[_greeting(name), *_message_blocks(message)],
            reason="You get this because you have a Thravic account.",
        ),
        message,
    )


# ── Owner alerts ─────────────────────────────────────────────────────────────


async def _send_owner_alert(
    subject: str, icon_name: str, title: str, rows: Sequence[tuple[str, str]], reply_to: str = ""
) -> None:
    """Tell the owner (`OWNER_NOTIFY_EMAIL`) something happened. Never raises:
    a failed alert must not break the sign-up, domain or payment behind it."""
    to = (get_settings().OWNER_NOTIFY_EMAIL or "").strip()
    if not to:
        return
    try:
        await send_email(
            to,
            subject,
            _render(
                subject=subject,
                icon_name=icon_name,
                title=title,
                preheader=subject,
                blocks=[facts(rows)],
                reason="You get this because you own this Thravic account.",
            ),
            title + "\n\n" + "\n".join(f"{label}: {value}" for label, value in rows),
            reply_to=reply_to,
        )
    except Exception as exc:  # noqa: BLE001
        log.error(f"Owner alert failed ({subject}): {exc}")


def _person(name: str, email: str) -> str:
    return f"{name}, {email}" if name else email


@_kind("owner_signup_alert")
async def send_owner_signup_alert(name: str, email: str, provider: str = "email") -> None:
    via = {"email": "Email and password", "google": "Google", "github": "GitHub"}
    await _send_owner_alert(
        f"New sign-up: {name or email}",
        "user-plus",
        "Someone signed up",
        [("Name", name or "Not given"), ("Email", email),
         ("Signed up with", via.get(provider, provider)), ("When", _when(datetime.now(UTC)))],
        reply_to=email,
    )


@_kind("owner_domain_alert")
async def send_owner_domain_alert(name: str, email: str, domain: str, platform: str) -> None:
    kinds = {"web": "Website", "ios": "iOS app", "android": "Android app", "cross": "Mobile app"}
    await _send_owner_alert(
        f"New domain added: {domain}",
        "globe",
        "A domain was added",
        [("Domain", domain), ("Type", kinds.get(platform, platform)),
         ("Added by", _person(name, email)), ("When", _when(datetime.now(UTC)))],
        reply_to=email,
    )


@_kind("owner_subscription_alert")
async def send_owner_subscription_alert(
    name: str, email: str, plan_name: str, amount: float, currency: str,
    reference: str, period_end: datetime,
) -> None:
    """`amount` is in currency units (naira, not kobo)."""
    await _send_owner_alert(
        f"New subscription: {plan_name} by {name or email}",
        "wallet",
        "Someone paid for a plan",
        [("Plan", plan_name), ("Amount", f"{currency} {amount:,.2f}"),
         ("Customer", _person(name, email)), ("Reference", reference),
         ("Active until", _js_date_string(period_end)), ("When", _when(datetime.now(UTC)))],
        reply_to=email,
    )


@_kind("owner_system_alert")
async def send_owner_system_alert(
    subject: str, title: str, rows: Sequence[tuple[str, str]], icon_name: str = "wallet"
) -> None:
    """Anything else the owner must hear about: a big switch flipped, a payment
    that needs a look, an error in the payment webhook. Never raises."""
    await _send_owner_alert(
        subject, icon_name, title, [*rows, ("When", _when(datetime.now(UTC)))]
    )


# ── Admin sign-in ────────────────────────────────────────────────────────────

FOR_ADMINS = "You get this because you are a Thravic admin."


@_kind("admin_setup_code")
async def send_admin_setup_code_email(to: str, name: str, code: str) -> None:
    """The code that proves the admin owns this inbox while setting up the app."""
    subject = f"{code} is your Thravic admin setup code"
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="smartphone",
            title="Set up two step sign in",
            preheader="Enter this code in the admin panel. It expires in 5 minutes.",
            blocks=[
                _greeting(name),
                paragraph("You’re connecting an authenticator app to your Thravic admin account. "
                          "Enter this code in the admin panel, with the code from the app."),
                code_block(code),
                _small("It expires in 5 minutes. If you didn’t just sign in to the admin panel, "
                       "someone has your password. Change it now."),
            ],
            reason=FOR_ADMINS,
        ),
        f"Hi {name or 'there'},\n\nYour Thravic admin setup code is {code}. "
        "It expires in 5 minutes.\n\nIf you didn’t just sign in to the admin panel, "
        "someone has your password. Change it now.",
    )


@_kind("admin_2fa_enabled")
async def send_admin_2fa_enabled_email(to: str, name: str, ip: str) -> None:
    subject = "Two step sign in is on for your Thravic admin account"
    await send_email(
        to,
        subject,
        _render(
            subject=subject,
            icon_name="shield-check",
            title="Two step sign in is on",
            preheader="Signing in to the admin panel now needs your authenticator app.",
            blocks=[
                _greeting(name),
                paragraph("An authenticator app was connected to your Thravic admin account. "
                          "From now on, signing in to the admin panel needs a code from it."),
                details([("When", _when(datetime.now(UTC))), ("IP address", ip)]),
                _small("If this wasn’t you, change your password and ask the owner to reset "
                       "two step sign in on your account."),
            ],
            reason=FOR_ADMINS,
        ),
        f"Hi {name or 'there'},\n\nAn authenticator app was connected to your Thravic "
        f"admin account (IP {ip}). If this wasn’t you, change your password and ask the "
        "owner to reset two step sign in.",
    )


def contact_form_email(data: dict[str, Any]) -> tuple[str, str, str]:
    """`(subject, html, text)` for a contact form submission sent to the team."""
    subject = f"[Contact Form] {data['type']}: {data['subject']}"
    html_body = _render(
        subject=subject,
        icon_name="mail",
        title="New contact form message",
        preheader=str(data["subject"]),
        blocks=[
            facts([("From", f"{data['name']}, {data['email']}"), ("Type", str(data["type"])),
                   ("Subject", str(data["subject"]))]),
            *_message_blocks(str(data["message"])),
        ],
        reason="Sent from the Thravic contact form.",
    )
    text = (
        f"New contact form message\n\nName: {data['name']}\nEmail: {data['email']}\n"
        f"Type: {data['type']}\nSubject: {data['subject']}\n\nMessage:\n{data['message']}"
    )
    return subject, html_body, text


def diagnostic_email(sent_at: str, server: str) -> tuple[str, str, str]:
    """`(subject, html, text)` for the `/api/test-email` diagnostic."""
    subject = "Thravic test email"
    html_body = _render(
        subject=subject,
        icon_name="send",
        title="Email delivery is working",
        blocks=[facts([("Sent at", sent_at), ("Server", server)]),
                paragraph("If you can read this, your email provider is set up correctly.")],
        reason="You get this because someone ran the email test.",
    )
    return subject, html_body, f"This is a test email from Thravic at {sent_at}. Delivery is working."
