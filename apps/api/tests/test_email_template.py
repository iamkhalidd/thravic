"""Every email renders on the shared template, with images that exist and nothing unescaped."""

from __future__ import annotations

import re
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace

import pytest

from app.services import client_report_service, email_service
from app.services.email_template import THRAVIC, contrast, theme_from

IMAGES = Path(__file__).resolve().parents[2] / "web" / "public" / "email"
BASE = "https://app.example"
EVIL = '<script>alert("x")</script>'
WHEN = datetime(2026, 12, 22, 9, 41, tzinfo=UTC)
CHROME = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/143.0.0.0 Safari/537.36"
)
ALERT = SimpleNamespace(title=EVIL, message=EVIL, link="/dashboard/alerts", recordings=["r1", "r2"])
SITE = {
    "domain": EVIL, "visitors": 4512, "visitors_before": 4065, "sessions": 5806,
    "sessions_before": 5806, "pageviews": 14730, "pageviews_before": 15186,
    "top_page": EVIL, "top_source": "Google",
}
INSIGHT = {"title": EVIL, "description": EVIL, "recommendation": EVIL}
NOTICE = {"plan_name": "Pro", "period_end": WHEN, "grace_days": 3, "paused_sites": 2}

s = email_service
SENDS = {
    "welcome": lambda to: s.send_welcome_email(to, EVIL),
    "login": lambda to: s.send_login_alert_email(to, EVIL, "203.0.113.24", EVIL, WHEN),
    "reset": lambda to: s.send_password_reset_email(to, f"{BASE}/reset?t=1&x={EVIL}"),
    "changed": lambda to: s.send_password_changed_email(to, EVIL, "203.0.113.24"),
    "suspended": lambda to: s.send_account_suspended_email(to, EVIL),
    "reactivated": lambda to: s.send_account_reactivated_email(to, EVIL),
    "restricted": lambda to: s.send_account_restricted_email(to, EVIL, 30),
    "receipt": lambda to: s.send_payment_receipt_email(to, EVIL, EVIL, 45000, "NGN", EVIL, WHEN),
    "renew_7d": lambda to: s.send_subscription_notice_email(to, EVIL, "renew_7d", **NOTICE),
    "renew_1d": lambda to: s.send_subscription_notice_email(to, EVIL, "renew_1d", **NOTICE),
    "grace": lambda to: s.send_subscription_notice_email(to, EVIL, "grace_started", **NOTICE),
    "downgraded": lambda to: s.send_subscription_notice_email(to, EVIL, "downgraded", **NOTICE),
    "usage_80": lambda to: s.send_usage_limit_email(to, EVIL, 80, 80214, 100000, EVIL, WHEN),
    "usage_100": lambda to: s.send_usage_limit_email(to, EVIL, 100, 100012, 100000, EVIL, WHEN),
    "usage_120": lambda to: s.send_usage_limit_email(to, EVIL, 120, 120042, 100000, EVIL, WHEN),
    "alert": lambda to: s.send_alerts_email(to, EVIL, [{"alert": ALERT, "domain_id": "d1"}]),
    "alerts": lambda to: s.send_alerts_email(to, EVIL, [{"alert": ALERT, "domain_id": "d1"}] * 2),
    "weekly": lambda to: s.send_weekly_report_email(to, EVIL, [SITE], WHEN, WHEN),
    "weekly_many": lambda to: s.send_weekly_report_email(to, EVIL, [SITE] * 3, WHEN, WHEN),
    "insight": lambda to: s.send_insight_alert_email(to, EVIL, EVIL, [INSIGHT], "d1"),
    "insight_weekly": lambda to: s.send_insight_alert_email(to, EVIL, EVIL, [INSIGHT], weekly=True),
    "product": lambda to: s.send_product_update_email(to, EVIL, EVIL, f"{EVIL}\n\nTwo"),
    "direct": lambda to: s.send_direct_email(to, EVIL, EVIL, f"{EVIL}\n\nTwo"),
    "signup": lambda to: s.send_owner_signup_alert(EVIL, "a@example.com"),
    "domain": lambda to: s.send_owner_domain_alert(EVIL, "a@example.com", EVIL, "web"),
    "paid": lambda to: s.send_owner_subscription_alert(
        EVIL, "a@example.com", "Pro", 45000, "NGN", EVIL, WHEN),
    "system": lambda to: s.send_owner_system_alert("Subject", EVIL, [("Changed by", EVIL)]),
    "code": lambda to: s.send_admin_setup_code_email(to, EVIL, "482913"),
    "twofa": lambda to: s.send_admin_2fa_enabled_email(to, EVIL, "203.0.113.24"),
}


@pytest.fixture
def outbox(monkeypatch):
    sent: list[dict[str, str]] = []

    async def capture(to, subject, html, text="", **_):
        sent.append({"subject": subject, "html": html, "text": text})

    monkeypatch.setattr(email_service, "send_email", capture)
    monkeypatch.setattr(email_service, "send_email_or_raise", capture)
    monkeypatch.setattr(
        email_service, "get_settings",
        lambda: SimpleNamespace(FRONTEND_URL=BASE, OWNER_NOTIFY_EMAIL="owner@example.com"),
    )
    return sent


def _check(html: str) -> None:
    assert "<script" not in html
    assert THRAVIC.card in html
    images = re.findall(rf'src="{BASE}/email/([^"]+)"', html)
    assert {"thravic.png", "corner.png"} < set(images)
    for name in images:
        assert (IMAGES / name).is_file(), name


@pytest.mark.parametrize("name", SENDS)
async def test_every_email_renders(outbox, name):
    await SENDS[name]("a@example.com")
    assert len(outbox) == 1
    _check(outbox[0]["html"])
    assert outbox[0]["text"]
    assert "&nbsp;" not in outbox[0]["text"]


def test_contact_and_diagnostic_render(outbox):
    form = dict.fromkeys(("name", "email", "type", "subject", "message"), EVIL)
    _check(email_service.contact_form_email(form)[1])
    _check(email_service.diagnostic_email("2026-12-22T09:41:00Z", EVIL)[1])


async def test_weekly_report_words_the_change(outbox):
    await SENDS["weekly"]("a@example.com")
    html = outbox[0]["html"]
    assert "Up 11%" in html and "Down 3%" in html and "No change" in html


@pytest.mark.parametrize(("agent", "label"), [
    (CHROME, "Chrome on Windows"),
    (CHROME + " Edg/143.0.0.0", "Edge on Windows"),
    ("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 "
     "(KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1", "Safari on iPhone"),
    ("Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0", "Firefox on Linux"),
    ("curl/8.9.1", "curl/8.9.1"),
    ("", "Unknown"),
])
def test_device_names(agent, label):
    assert email_service._device(agent) == label


@pytest.mark.parametrize("color", [
    "#000000", "#ffffff", "#14532d", "#1a73e8", "#facc15", "#808080", "#ef4444", "#00ff00",
])
def test_agency_colours_stay_readable(color):
    theme = theme_from(color)
    for text in (theme.ink, theme.muted):
        assert contrast(theme.card, text) >= 4.4
        assert contrast(theme.well, text) >= 4.4


def test_client_report_has_no_thravic_images():
    data = {"site": EVIL, "periodLabel": "November 2026", "visitors": 1, "pageviews": 2,
            "conversions": 3, "summary": [EVIL]}
    brand = {"color": "#14532d", "name": EVIL, "showPoweredBy": True}
    _, html, _ = client_report_service.render_email(data, brand, None)
    assert "<script" not in html and "<img" not in html and "#14532d" in html
