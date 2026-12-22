"""The look of every email: one blue card that reads the same in light and dark.

The colours are fixed on purpose. The card carries its own background and the
page behind it is left transparent, so it sits on whatever the mail app uses
and nothing has to change between the two modes.

Mail apps drop SVG, flexbox and most modern CSS, so layout is tables with inline
styles, and the logo, corner art and icons are PNGs served by the web app from
`/email/`. This module never adds a Thravic name or image by itself: agencies
send their own reports through it in their own colour (`theme_from`).

Text arguments are escaped here. Arguments named `inner_html` must already be.
"""

from __future__ import annotations

import html
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Any

FONT = "Roboto, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"


@dataclass(frozen=True)
class Theme:
    card: str
    line: str
    ink: str  # headings, body text, links and the button
    muted: str
    well: str  # the boxes inside the card
    up: str
    down: str


THRAVIC = Theme(
    card="#014BAA", line="#2A69BD", ink="#F8F3F0", muted="#C9DAF3", well="#013A85",
    up="#9BE8BF", down="#FFC4BC",
)


def _channels(color: str) -> list[int]:
    return [int(color[i:i + 2], 16) for i in (1, 3, 5)]


def _mix(color: str, other: str, share: float) -> str:
    pairs = zip(_channels(color), _channels(other), strict=True)
    return "#" + "".join(f"{round(a * (1 - share) + b * share):02X}" for a, b in pairs)


def contrast(a: str, b: str) -> float:
    """WCAG contrast ratio between two `#rrggbb` colours."""
    def luminance(color: str) -> float:
        r, g, b = (
            v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
            for v in (c / 255 for c in _channels(color))
        )
        return 0.2126 * r + 0.7152 * g + 0.0722 * b

    high, low = sorted((luminance(a), luminance(b)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def theme_from(color: str) -> Theme:
    """The same roles worked out from one `#rrggbb` colour, always readable on it."""
    ink = max("#FFFFFF", "#111111", key=lambda c: contrast(color, c))
    away = "#000000" if ink == "#FFFFFF" else "#FFFFFF"
    muted = next(
        (m for m in (_mix(color, ink, s) for s in (0.82, 0.9)) if contrast(color, m) >= 4.5), ink
    )
    return Theme(
        card=color, line=_mix(color, ink, 0.2), ink=ink, muted=muted,
        well=_mix(color, away, 0.2), up=ink, down=ink,
    )


def esc(value: Any) -> str:
    return html.escape(str(value))


def _type(size: int, line: int, weight: int, color: str) -> str:
    return (
        f"font-family:{FONT};font-size:{size}px;line-height:{line}px;"
        f"font-weight:{weight};color:{color};"
    )


# ── Text ─────────────────────────────────────────────────────────────────────


def paragraph(
    inner_html: str, *, small: bool = False, muted: bool = False, bold: bool = False,
    gap: int = 16, theme: Theme = THRAVIC,
) -> str:
    size, line = (14, 20) if small else (16, 24)
    style = _type(size, line, 600 if bold else 400, theme.muted if muted else theme.ink)
    return f'<p style="margin:0 0 {gap}px;{style}word-break:break-word;text-wrap:pretty;">{inner_html}</p>'


def heading(text: str, *, theme: Theme = THRAVIC) -> str:
    return (
        f'<h1 class="h" style="margin:0 0 16px;{_type(30, 36, 600, theme.ink)}'
        f'letter-spacing:-0.01em;word-break:break-word;text-wrap:balance;">{esc(text)}</h1>'
    )


def subheading(text: str, *, theme: Theme = THRAVIC) -> str:
    return (
        f'<h2 style="margin:24px 0 8px;{_type(18, 28, 600, theme.ink)}'
        f'word-break:break-word;">{esc(text)}</h2>'
    )


def link(url: str, label: str, *, theme: Theme = THRAVIC) -> str:
    return (
        f'<a href="{esc(url)}" style="color:{theme.ink};text-decoration:underline;'
        f'text-underline-offset:2px;">{esc(label)}</a>'
    )


# ── Blocks ───────────────────────────────────────────────────────────────────


def icon(base: str, name: str) -> str:
    """A cream tile with one icon: `/email/icon-<name>.png`."""
    return (
        f'<img src="{esc(base)}/email/icon-{name}.png" width="48" height="48" alt="" '
        'style="display:block;border:0;width:48px;height:48px;margin:0 0 24px;">'
    )


def button(url: str, label: str, *, theme: Theme = THRAVIC) -> str:
    return (
        '<table class="w" role="presentation" cellpadding="0" cellspacing="0" border="0" '
        'style="margin:8px 0 24px;border-collapse:separate;"><tr>'
        f'<td align="center" bgcolor="{theme.ink}" '
        f'style="background-color:{theme.ink};border-radius:8px;mso-padding-alt:12px 24px;">'
        f'<a href="{esc(url)}" style="display:block;padding:12px 24px;'
        f'{_type(16, 24, 600, theme.card)}text-decoration:none;">{esc(label)}</a>'
        "</td></tr></table>"
    )


def _box(rows_html: str, theme: Theme, gap: int = 24) -> str:
    return (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" '
        f'bgcolor="{theme.well}" style="margin:8px 0 {gap}px;background-color:{theme.well};'
        f'border:1px solid {theme.line};border-radius:12px;border-collapse:separate;">'
        f"{rows_html}</table>"
    )


def _edge(index: int, count: int, between: int) -> str:
    """Vertical padding of a row: 16px at the ends of the box, `between` inside it."""
    top = 16 if index == 0 else between
    bottom = 16 if index == count - 1 else between
    return f"padding:{top}px 24px {bottom}px;"


def details(rows: Sequence[tuple[str, str]], *, theme: Theme = THRAVIC) -> str:
    """Label on the left, short value on the right."""
    return _box("".join(
        f'<tr><td align="left" style="{_edge(i, len(rows), 4)}{_type(14, 20, 400, theme.muted)}'
        f'white-space:nowrap;vertical-align:top;">{esc(label)}</td>'
        f'<td align="right" style="{_edge(i, len(rows), 4)}{_type(14, 20, 500, theme.ink)}'
        f'word-break:break-word;vertical-align:top;">{esc(value)}</td></tr>'
        for i, (label, value) in enumerate(rows)
    ), theme)


def facts(rows: Sequence[tuple[str, str]], *, theme: Theme = THRAVIC) -> str:
    """Label above value, for values that can be long."""
    return _box("".join(
        f'<tr><td style="{_edge(i, len(rows), 8)}word-break:break-word;">'
        f'<div style="{_type(14, 20, 400, theme.muted)}">{esc(label)}</div>'
        f'<div style="{_type(16, 24, 500, theme.ink)}">{esc(value)}</div></td></tr>'
        for i, (label, value) in enumerate(rows)
    ), theme)


def note(title: str, text: str, last_html: str, *, theme: Theme = THRAVIC) -> str:
    """One finding: a title, what happened, and a quiet last line (trusted HTML)."""
    return _box(
        '<tr><td style="padding:24px;word-break:break-word;">'
        f'<div style="{_type(18, 28, 600, theme.ink)}margin:0 0 8px;">{esc(title)}</div>'
        f'<div style="{_type(16, 24, 400, theme.ink)}margin:0 0 12px;">{esc(text)}</div>'
        f'<div style="{_type(14, 20, 400, theme.muted)}">{last_html}</div></td></tr>',
        theme, 16,
    )


def code_block(value: str, *, theme: Theme = THRAVIC) -> str:
    return _box(
        f'<tr><td align="center" style="padding:24px;{_type(36, 40, 600, theme.ink)}'
        f'letter-spacing:0.1em;">{esc(value)}</td></tr>',
        theme,
    )


def stats(items: Sequence[tuple[str, str, str, str]], *, theme: Theme = THRAVIC) -> str:
    """`(label, value, change, change colour)`: the first one large, the other two below it."""
    def cell(item: tuple[str, str, str, str], number: str, css: str = "") -> str:
        label, value, change, color = item
        return (
            f'<div style="{_type(14, 20, 400, theme.muted)}">{esc(label)}</div>'
            f'<div{css} style="{number}">{esc(value)}</div>'
            f'<div style="{_type(14, 20, 600, color)}">{esc(change)}</div>'
        )

    large = _type(48, 52, 600, theme.ink) + "letter-spacing:-0.02em;padding-bottom:4px;"
    first, *rest = items
    return _box(
        f'<tr><td colspan="{len(rest)}" style="padding:24px 24px 0;">{cell(first, large)}</td></tr><tr>'
        + "".join(
            f'<td width="{100 // len(rest)}%" style="padding:24px {24 if i == len(rest) - 1 else 8}px 24px '
            f'{24 if i == 0 else 8}px;vertical-align:top;">'
            + cell(item, _type(24, 32, 600, theme.ink), ' class="n"') + "</td>"
            for i, item in enumerate(rest)
        )
        + "</tr>",
        theme, 16,
    )


def meter(used: int, limit: int, *, theme: Theme = THRAVIC) -> str:
    """How much of an allowance is gone, as numbers and a bar."""
    pct = min(100, max(1, round(used / limit * 100))) if limit > 0 else 100
    left = '<td style="font-size:0;line-height:8px;">&nbsp;</td>' if pct < 100 else ""
    return _box(
        f'<tr><td align="left" style="padding:16px 0 12px 24px;{_type(14, 20, 600, theme.ink)}">'
        f"{used:,} used</td>"
        f'<td align="right" style="padding:16px 24px 12px 8px;{_type(14, 20, 400, theme.muted)}">'
        f"{limit:,} included</td></tr>"
        '<tr><td colspan="2" style="padding:0 24px 16px;">'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" '
        f'bgcolor="{theme.line}" style="background-color:{theme.line};border-radius:4px;'
        'border-collapse:separate;"><tr>'
        f'<td width="{pct}%" bgcolor="{theme.ink}" style="height:8px;font-size:0;line-height:8px;'
        f'background-color:{theme.ink};border-radius:4px;">&nbsp;</td>{left}</tr></table></td></tr>',
        theme,
    )


# ── Page ─────────────────────────────────────────────────────────────────────


def document(
    *, subject: str, top_html: str, inner_html: str, preheader: str = "", theme: Theme = THRAVIC
) -> str:
    """The full HTML document: `top_html` is the card's first row, above the content."""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>{esc(subject)}</title>
<style>
  :root {{ color-scheme:light dark; }}
  @media (max-width:620px) {{
    .pad {{ padding:24px !important; }}
    .left {{ padding-left:24px !important; }}
    .top {{ padding:24px 24px 8px !important; }}
    .h {{ font-size:24px !important;line-height:32px !important; }}
    .w {{ width:100% !important; }}
  }}
  @media (max-width:359px) {{
    .art {{ width:90px !important;height:72px !important; }}
    .n {{ font-size:18px !important;line-height:28px !important; }}
  }}
</style>
</head>
<body style="margin:0;padding:0;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">{esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td align="center" style="padding:16px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{theme.card}"
  style="max-width:600px;background-color:{theme.card};border:1px solid {theme.line};border-radius:16px;border-collapse:separate;text-align:left;">
{top_html}
<tr><td class="pad" style="padding:24px 40px 40px;">{inner_html}</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>"""
