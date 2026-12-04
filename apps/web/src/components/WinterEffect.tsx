'use client';

/*
 * Seasonal snowfall: Dec to Feb only. Delete this file and the
 * <WinterEffect /> line in app/layout.tsx to remove it.
 *
 * Falling snow on a canvas, frosty screen edges, and snow that settles on the
 * nav, the main calls to action and the content cards, with icicles that drip.
 * Plain canvas and SVG, no dependencies. Everything is built after mount and
 * removed again on unmount, so the server render never sees it.
 */

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/* ── What the snow settles on ── */
const TARGETS = {
    nav: ['.lp-bar'],
    ctas: ['.lp-hero-content .btn-primary', '.lp-cta-box .btn-primary', '.lp-plan > a'],
    cards: ['.lp-step', '.lp-also', '.lp-checks', '.lp-plan', '.lp-cta-box', '.lp-hero-preview', '.lp-shot', '.lp-video'],
};

/*
 * The glass buttons clip their shine sweep with overflow:hidden, which would
 * also clip a drift. For these only, the sweep is redone with a moving
 * background inside the button's own rounded shape, so overflow can be visible.
 * Any other element with overflow other than visible is skipped.
 */
const UNCLIP = '.glass-scope :is(.btn-primary, .btn-secondary)';

/* App screens keep a calm surface: no snow there */
const SKIP_ROUTES = ['/dashboard', '/demo', '/share', '/auth'];

/* The nav sits at 50, the phone menu at 49, the phone sticky CTA at 40 */
const Z_SNOW = 30;
const Z_FROST = 29;

export default function WinterEffect() {
    const pathname = usePathname() ?? '/';
    useEffect(() => {
        if (SKIP_ROUTES.some(p => pathname.startsWith(p))) return;
        const month = new Date().getMonth();
        if (month > 1 && month < 11) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        return startWinter();
    }, [pathname]);
    return null;
}

/* ────────────────────────────────────────────────────────────────────────── */

const NS = 'http://www.w3.org/2000/svg';
const TH = (85 * Math.PI) / 180;            // how far down each corner the drift reaches
const MAX_DEPTH = 14;                         // px on the flat top of a full drift
const START_GROWTH = 0.18;
const GROW_PER_SEC = (1 - START_GROWTH) / 60; // full in about a minute

const CSS = `
@keyframes wfx-twinkle { 0%, 100% { opacity: .1; transform: scale(.5); } 50% { opacity: 1; transform: scale(1.2); } }
.wfx-glint { transform-box: fill-box; transform-origin: center; animation: wfx-twinkle var(--d, 2.6s) ease-in-out var(--dl, 0s) infinite; }
svg.wfx-cap.wfx-cap.wfx-cap { transform: none !important; transition: none !important; max-width: none; }
.wfx-unclip.wfx-unclip.wfx-unclip { overflow: visible !important; }
.glass-scope .wfx-unclip.wfx-unclip.wfx-unclip::after {
  border-radius: inherit;
  transform: none !important;
  background-size: 300% 100% !important;
  background-repeat: no-repeat !important;
  background-position: 115% 0;
}
.glass-scope :is(.lp-hero-content, .lp-cta-box, .lp-sticky-cta) .wfx-unclip.wfx-unclip::after { animation-name: wfx-idle; }
@media (hover: hover) { .glass-scope .wfx-unclip.wfx-unclip.wfx-unclip:hover::after { animation-name: wfx-sweep; } }
@keyframes wfx-sweep { from { background-position: 115% 0; } to { background-position: -15% 0; } }
@keyframes wfx-idle { 0%, 72% { background-position: 115% 0; } 88%, 100% { background-position: -15% 0; } }
`;

const DEFS = `
<defs>
  <linearGradient id="wfx-snow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/>
    <stop offset=".55" stop-color="#F4F8FC"/>
    <stop offset="1" stop-color="#D5E2F0"/>
  </linearGradient>
  <linearGradient id="wfx-ice" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F2F8FF" stop-opacity=".9"/>
    <stop offset=".6" stop-color="#C9DDF2" stop-opacity=".6"/>
    <stop offset="1" stop-color="#AFC9E8" stop-opacity=".35"/>
  </linearGradient>
  <filter id="wfx-rough" x="-6%" y="-80%" width="112%" height="260%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.1" xChannelSelector="R" yChannelSelector="G" result="rough"/>
    <feDropShadow in="rough" dx="0" dy="-.6" stdDeviation=".7" flood-color="#5A7896" flood-opacity=".35" result="lit"/>
    <feDropShadow in="lit" dx="0" dy="1.4" stdDeviation="1.2" flood-color="#46648C" flood-opacity=".4"/>
  </filter>
</defs>`;

type Pt = { x: number; y: number; nx: number; ny: number; u: number; f: number; th: number };
type Icicle = {
    side: -1 | 1; th: number; lenMax: number; wid: number; delay: number;
    bx: number; by: number; len: number;
    path: SVGPathElement; sheen: SVGPathElement;
    drop: { swelling: boolean; r: number; rMax: number; swellT: number; wait: number };
};
type Cap = {
    el: HTMLElement; svg: SVGSVGElement; drift: SVGPathElement; hi: SVGPathElement;
    glints: { q: number; el: SVGCircleElement }[]; icicles: Icicle[];
    w: number; h: number; r: number; k: number; pts: Pt[];
    bumps: { c: number; s: number; a: number }[]; waves: { f: number; p: number; a: number }[];
    growth: number; drawn: number; rect: DOMRect | null; on: boolean;
    ro: ResizeObserver; restorePos: boolean; unclipped: boolean;
};
type Flake = {
    layer: 0 | 1 | 2; kind: 0 | 1; x: number; y: number; size: number; vy: number;
    a: number; ph: number; sa: number; sf: number; rot: number; vr: number;
};
type Falling = { x: number; y: number; y0: number; vy: number; r: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const n1 = (v: number) => v.toFixed(1);

function startWinter(): () => void {
    const doc = document;
    const disposers: Array<() => void> = [];

    /* ── Shared style and defs ── */
    const style = doc.createElement('style');
    style.textContent = CSS;
    doc.head.appendChild(style);
    disposers.push(() => style.remove());

    const defs = doc.createElementNS(NS, 'svg');
    defs.setAttribute('aria-hidden', 'true');
    defs.setAttribute('focusable', 'false');
    defs.setAttribute('width', '0');
    defs.setAttribute('height', '0');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    defs.innerHTML = DEFS;
    doc.body.appendChild(defs);
    disposers.push(() => defs.remove());

    /* ── 2. Frosty edges ── */
    const frost = doc.createElement('div');
    frost.setAttribute('aria-hidden', 'true');
    frost.style.cssText = [
        'position:fixed', 'inset:0', `z-index:${Z_FROST}`, 'pointer-events:none',
        'background:' + [
            'linear-gradient(to bottom, rgba(214,228,245,.5), rgba(214,228,245,0) 16%)',
            'radial-gradient(circle at 0 0, rgba(208,224,244,.55), rgba(208,224,244,0) 24%)',
            'radial-gradient(circle at 100% 0, rgba(208,224,244,.55), rgba(208,224,244,0) 24%)',
            'linear-gradient(to top, rgba(205,222,242,.45), rgba(205,222,242,0) 10%)',
        ].join(','),
    ].join(';');
    doc.body.appendChild(frost);
    disposers.push(() => frost.remove());

    /* ── 1. Falling snow canvas ── */
    const canvas = doc.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = `position:fixed;inset:0;width:100%;height:100%;z-index:${Z_SNOW};pointer-events:none`;
    doc.body.appendChild(canvas);
    disposers.push(() => canvas.remove());
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => disposers.forEach(d => d());

    const sprites = makeSprites();
    let W = 0, H = 0, dpr = 1;
    const flakes: Flake[] = [];
    const falling: Falling[] = [];

    const spawn = (f: Flake, anywhere: boolean) => {
        const L = f.layer;
        f.kind = Math.random() < [0.15, 0.5, 0.8][L] ? 1 : 0;
        f.size = L === 0 ? rnd(3, 6) : L === 1 ? rnd(7, 13) : rnd(16, 28);
        f.vy = L === 0 ? rnd(16, 30) : L === 1 ? rnd(34, 60) : rnd(75, 120);
        f.a = L === 0 ? rnd(0.4, 0.65) : L === 1 ? rnd(0.75, 0.92) : rnd(0.85, 0.95);
        f.sa = L === 0 ? rnd(4, 10) : L === 1 ? rnd(8, 18) : rnd(12, 26);
        f.sf = rnd(0.4, 1.1);
        f.ph = rnd(0, Math.PI * 2);
        f.rot = rnd(0, Math.PI * 2);
        f.vr = rnd(-0.6, 0.6);
        f.x = rnd(-80, W + 80);
        f.y = anywhere ? rnd(-30, H) : -f.size - rnd(0, 60);
    };
    const newFlake = (): Flake => {
        const p = Math.random();
        const f = { layer: (p < 0.55 ? 0 : p < 0.88 ? 1 : 2) as 0 | 1 | 2 } as Flake;
        spawn(f, true);
        return f;
    };

    const resize = () => {
        W = window.innerWidth;
        H = window.innerHeight;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        const want = Math.round(clamp((W * H) / 8500, 60, 170));
        while (flakes.length < want) flakes.push(newFlake());
        flakes.length = want;
    };
    resize();
    window.addEventListener('resize', resize);
    disposers.push(() => window.removeEventListener('resize', resize));

    /* ── 3. Snow settling on elements ── */
    const caps: Cap[] = [];
    const capped = new WeakSet<Element>();

    const snowCap = (el: HTMLElement) => {
        if (capped.has(el) || el.tagName === 'DETAILS') return;
        const cs = getComputedStyle(el);
        let unclipped = false;
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
            if (!el.matches(UNCLIP)) return;
            el.classList.add('wfx-unclip');
            unclipped = true;
        }
        capped.add(el);
        const restorePos = cs.position === 'static';
        if (restorePos) el.style.position = 'relative';

        const svg = doc.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'wfx-cap');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.style.cssText = 'position:absolute;overflow:visible;pointer-events:none;display:block;margin:0;padding:0';
        const gIce = doc.createElementNS(NS, 'g');
        const gDrift = doc.createElementNS(NS, 'g');
        gDrift.setAttribute('filter', 'url(#wfx-rough)');
        const drift = doc.createElementNS(NS, 'path');
        drift.setAttribute('fill', 'url(#wfx-snow)');
        const hi = doc.createElementNS(NS, 'path');
        hi.setAttribute('fill', 'none');
        hi.setAttribute('stroke', '#fff');
        hi.setAttribute('stroke-width', '1.1');
        hi.setAttribute('stroke-linecap', 'round');
        hi.setAttribute('stroke-opacity', '.9');
        gDrift.append(drift, hi);
        const gGlint = doc.createElementNS(NS, 'g');
        svg.append(gIce, gDrift, gGlint);

        const glints = Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => {
            const c = doc.createElementNS(NS, 'circle');
            c.setAttribute('class', 'wfx-glint');
            c.setAttribute('fill', '#fff');
            c.setAttribute('r', n1(rnd(0.6, 1.2)));
            c.style.setProperty('--d', `${n1(rnd(1.8, 3.6))}s`);
            c.style.setProperty('--dl', `${n1(rnd(0, 3))}s`);
            gGlint.appendChild(c);
            return { q: rnd(0.15, 0.85), el: c };
        });

        const cap: Cap = {
            el, svg, drift, hi, glints, icicles: [],
            w: 0, h: 0, r: 0, k: 1, pts: [], bumps: [], waves: [],
            growth: START_GROWTH, drawn: -1, rect: null, on: false,
            ro: new ResizeObserver(() => measure(cap)), restorePos, unclipped,
        };
        el.appendChild(svg);
        measure(cap);

        const perSide = cap.w > 220 ? 3 : 2;
        for (const side of [-1, 1] as const) {
            for (let i = 0; i < perSide; i++) {
                const path = doc.createElementNS(NS, 'path');
                path.setAttribute('fill', 'url(#wfx-ice)');
                path.setAttribute('stroke', 'rgba(100,140,190,.75)');
                path.setAttribute('stroke-width', '.6');
                const sheen = doc.createElementNS(NS, 'path');
                sheen.setAttribute('stroke', '#fff');
                sheen.setAttribute('stroke-width', '.5');
                sheen.setAttribute('stroke-opacity', '.75');
                sheen.setAttribute('stroke-linecap', 'round');
                gIce.append(path, sheen);
                cap.icicles.push({
                    side, th: rnd(64, 84) * Math.PI / 180,
                    lenMax: rnd(5, 16), wid: rnd(2, 4.2), delay: Math.random(),
                    bx: 0, by: 0, len: 0, path, sheen,
                    drop: { swelling: false, r: 0, rMax: rnd(1.4, 2.3), swellT: rnd(2.5, 6), wait: rnd(0.5, 4) },
                });
            }
        }
        cap.ro.observe(el);
        caps.push(cap);
    };

    const scan = () => {
        const all = [...TARGETS.nav, ...TARGETS.ctas, ...TARGETS.cards].join(',');
        doc.querySelectorAll<HTMLElement>(all).forEach(snowCap);
    };
    // Again shortly after: client-loaded content and reveal-on-scroll pieces
    const scanTimers = [0, 1200, 4000].map(ms => window.setTimeout(scan, ms));
    disposers.push(() => scanTimers.forEach(clearTimeout));

    /* ── Animation loop ── */
    let raf = 0, last = 0, t = 0;

    const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
        last = now;
        t += dt;

        // Read every element's box first, then write
        for (const c of caps) {
            const rect = c.el.getBoundingClientRect();
            c.rect = rect;
            c.on = rect.width > 0 && rect.bottom > -40 && rect.top < H + 40 && isShown(c.el);
        }
        for (const c of caps) {
            c.growth = Math.min(1, c.growth + GROW_PER_SEC * dt);
            if (c.on && Math.abs(c.growth - c.drawn) > 0.008) draw(c);
        }

        // Landing zones: the flat top of each visible element, on its snow
        const zones = caps.filter(c => c.on && c.rect).map(c => ({
            c, l: c.rect!.left + c.r, rr: c.rect!.right - c.r,
            top: c.rect!.top - MAX_DEPTH * c.k * c.growth * 0.5,
        }));

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const wind = 22 * Math.sin(t * 0.11) + 12 * Math.sin(t * 0.29 + 1.7);
        const windBy = [0.45, 0.8, 1.2];
        for (const f of flakes) {
            const prevY = f.y;
            f.y += f.vy * dt;
            f.x += wind * windBy[f.layer] * dt;
            f.rot += f.vr * dt;
            const x = f.x + Math.sin(f.ph + t * f.sf) * f.sa;

            if (f.layer > 0) {
                const z = zones.find(z => x > z.l && x < z.rr && prevY < z.top && f.y >= z.top);
                if (z) {
                    z.c.growth = Math.min(1, z.c.growth + (f.layer === 2 ? 0.006 : 0.003));
                    spawn(f, false);
                    continue;
                }
            }
            if (f.y - f.size > H || x < -100 || x > W + 100) { spawn(f, false); continue; }

            const spr = sprites[f.kind][f.layer === 2 ? 1 : 0];
            const s = f.size / 0.81;
            ctx.globalAlpha = f.a;
            if (f.kind === 1) {
                const co = Math.cos(f.rot) * dpr, si = Math.sin(f.rot) * dpr;
                ctx.setTransform(co, si, -si, co, x * dpr, f.y * dpr);
            } else {
                ctx.setTransform(dpr, 0, 0, dpr, x * dpr, f.y * dpr);
            }
            ctx.drawImage(spr, -s / 2, -s / 2, s, s);
        }

        // ── 4. Drips: swell at each icicle tip, let go, fall and fade ──
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (const c of caps) {
            if (!c.on || !c.rect) continue;
            for (const ic of c.icicles) {
                const d = ic.drop;
                if (ic.len < 3) { d.swelling = false; d.r = 0; continue; }
                if (!d.swelling) {
                    d.wait -= dt;
                    if (d.wait <= 0) { d.swelling = true; d.r = 0; }
                    continue;
                }
                d.r += (d.rMax * Math.max(0.6, c.k) / d.swellT) * dt;
                const tipX = c.rect.left + ic.bx;
                const tipY = c.rect.top + ic.by + ic.len;
                const rMax = d.rMax * Math.max(0.6, c.k);
                if (d.r >= rMax) {
                    falling.push({ x: tipX, y: tipY + d.r, y0: tipY + d.r, vy: 0, r: d.r });
                    d.swelling = false; d.r = 0; d.wait = rnd(0.4, 3); d.swellT = rnd(2.5, 6);
                } else {
                    drawDrop(ctx, tipX, tipY + d.r * 0.8, d.r, d.r * 1.1, 1);
                }
            }
        }
        for (let i = falling.length - 1; i >= 0; i--) {
            const d = falling[i];
            d.vy += 700 * dt;
            d.y += d.vy * dt;
            const dist = d.y - d.y0;
            if (dist > 70) { falling.splice(i, 1); continue; }
            const alpha = dist < 40 ? 1 : 1 - (dist - 40) / 30;
            drawDrop(ctx, d.x, d.y, d.r * (1 - Math.min(0.35, d.vy / 900)), d.r * (1 + Math.min(1.4, d.vy / 220)), alpha);
        }
        ctx.globalAlpha = 1;
    };

    const play = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const pause = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVisibility = () => (doc.hidden ? pause() : play());
    doc.addEventListener('visibilitychange', onVisibility);
    disposers.push(() => doc.removeEventListener('visibilitychange', onVisibility));
    if (!doc.hidden) play();
    disposers.push(pause);

    disposers.push(() => {
        for (const c of caps) {
            c.ro.disconnect();
            c.svg.remove();
            if (c.restorePos) c.el.style.position = '';
            if (c.unclipped) c.el.classList.remove('wfx-unclip');
        }
        caps.length = 0;
    });

    return () => { for (let i = disposers.length - 1; i >= 0; i--) disposers[i](); };
}

/* ── Element geometry ── */

function measure(c: Cap) {
    const el = c.el;
    c.w = el.offsetWidth;
    c.h = el.offsetHeight;
    const raw = getComputedStyle(el).borderTopLeftRadius;
    let rad = parseFloat(raw) || 0;
    if (raw.trim().endsWith('%')) rad = (rad / 100) * Math.min(c.w, c.h);
    c.r = Math.max(2, Math.min(rad, c.h / 2, c.w / 2));
    c.k = Math.min(1, c.h / 56);
    c.svg.style.left = `${-el.clientLeft}px`;
    c.svg.style.top = `${-el.clientTop}px`;
    c.svg.setAttribute('width', String(c.w));
    c.svg.setAttribute('height', String(c.h));
    if (!c.bumps.length && c.w) {
        // Fixed per element, so the shape only deepens as it grows
        const n = clamp(2 + Math.floor(c.w / 90), 2, 12);
        c.bumps = Array.from({ length: n }, () => ({ c: rnd(0.05, 0.95), s: rnd(0.025, 0.07), a: rnd(-0.25, 0.5) }));
        const sc = Math.max(1, c.w / 300);
        c.waves = [
            { f: rnd(1.5, 3) * sc, p: rnd(0, 6.28), a: 0.1 },
            { f: rnd(4, 7) * sc, p: rnd(0, 6.28), a: 0.05 },
        ];
    }
    c.pts = c.w ? buildPts(c) : [];
    c.drawn = -1;
}

const profile = (th: number) => (th === 0 ? 1 : 0.24 + 0.76 * Math.pow(Math.cos(th), 1.5));

function at(c: Cap, side: -1 | 1, th: number): Pt {
    const { w, r } = c;
    const arc = r * TH, flat = Math.max(0, w - 2 * r), total = 2 * arc + flat || 1;
    const s = Math.sin(th), co = Math.cos(th);
    return side < 0
        ? { x: r - r * s, y: r - r * co, nx: -s, ny: -co, u: (arc - r * th) / total, f: profile(th), th }
        : { x: w - r + r * s, y: r - r * co, nx: s, ny: -co, u: (arc + flat + r * th) / total, f: profile(th), th };
}

function buildPts(c: Cap): Pt[] {
    const { w, r } = c;
    const arc = r * TH, flat = Math.max(0, w - 2 * r), total = 2 * arc + flat || 1;
    const pts: Pt[] = [];
    const nA = Math.max(6, Math.ceil(arc / 2.5));
    const nF = Math.max(2, Math.ceil(flat / 4));
    for (let i = 0; i < nA; i++) pts.push(at(c, -1, TH * (1 - i / nA)));
    for (let i = 0; i <= nF; i++) {
        pts.push({ x: r + (flat * i) / nF, y: 0, nx: 0, ny: -1, u: (arc + (flat * i) / nF) / total, f: 1, th: 0 });
    }
    for (let i = 1; i <= nA; i++) pts.push(at(c, 1, (TH * i) / nA));
    return pts;
}

function lump(c: Cap, u: number) {
    let v = 1;
    for (const b of c.bumps) v += b.a * Math.exp(-((u - b.c) ** 2) / (2 * b.s * b.s));
    for (const wv of c.waves) v += wv.a * Math.sin(u * wv.f * Math.PI * 2 + wv.p);
    return clamp(v, 0.35, 1.9);
}

function draw(c: Cap) {
    c.drawn = c.growth;
    const P = c.pts;
    if (!P.length) return;
    const D = MAX_DEPTH * c.k * c.growth;
    const out = P.map(p => {
        const d = D * p.f * lump(c, p.u);
        return { x: p.x + p.nx * d, y: p.y + p.ny * d, d };
    });

    // Drift: outer surface left to right, a curled ledge at each end, back along the outline
    const first = P[0], last = P[P.length - 1];
    const o0 = out[0], oN = out[out.length - 1];
    const tL = { x: -Math.cos(first.th), y: Math.sin(first.th) };
    const tR = { x: Math.cos(last.th), y: Math.sin(last.th) };
    const lipL = { x: first.x + tL.x * o0.d + first.nx * o0.d * 0.3, y: first.y + tL.y * o0.d + first.ny * o0.d * 0.3 };
    const lipR = { x: last.x + tR.x * oN.d + last.nx * oN.d * 0.3, y: last.y + tR.y * oN.d + last.ny * oN.d * 0.3 };
    let d = `M${n1(lipL.x)} ${n1(lipL.y)}Q${n1(o0.x + tL.x * o0.d * 1.2)} ${n1(o0.y + tL.y * o0.d * 1.2)} ${n1(o0.x)} ${n1(o0.y)}`;
    for (let i = 1; i < out.length; i++) d += `L${n1(out[i].x)} ${n1(out[i].y)}`;
    d += `Q${n1(oN.x + tR.x * oN.d * 1.2)} ${n1(oN.y + tR.y * oN.d * 1.2)} ${n1(lipR.x)} ${n1(lipR.y)}`;
    for (let i = P.length - 1; i >= 0; i--) d += `L${n1(P[i].x)} ${n1(P[i].y)}`;
    c.drift.setAttribute('d', d + 'Z');

    // Highlight along the top surface
    let h = '';
    P.forEach((p, i) => {
        if (p.th > 1) return;
        const k = Math.max(0, out[i].d - 0.8);
        h += `${h ? 'L' : 'M'}${n1(p.x + p.nx * k)} ${n1(p.y + p.ny * k)}`;
    });
    c.hi.setAttribute('d', h);

    // Glints sit just inside the surface
    for (const g of c.glints) {
        const i = Math.round(g.q * (P.length - 1));
        g.el.setAttribute('cx', n1(out[i].x - P[i].nx));
        g.el.setAttribute('cy', n1(out[i].y - P[i].ny));
        g.el.style.display = c.growth > 0.25 ? '' : 'none';
    }

    // Icicles hang straight down from the outer face of the corner ledges
    for (const ic of c.icicles) {
        const g = clamp((c.growth - 0.3 - ic.delay * 0.25) / 0.4, 0, 1);
        const p = at(c, ic.side, ic.th);
        const dd = D * p.f * lump(c, p.u) * 0.55;
        let bx = p.x + p.nx * dd;
        const by = p.y + p.ny * dd;
        bx = ic.side < 0 ? Math.min(bx, -0.6) : Math.max(bx, c.w + 0.6);
        const L = ic.lenMax * c.k * g;
        const wd = ic.wid * c.k * (0.5 + 0.5 * g);
        ic.bx = bx; ic.by = by; ic.len = L;
        if (L < 0.8) {
            ic.path.setAttribute('d', '');
            ic.sheen.setAttribute('d', '');
            continue;
        }
        ic.path.setAttribute('d',
            `M${n1(bx - wd / 2)} ${n1(by)}Q${n1(bx - wd * 0.3)} ${n1(by + L * 0.55)} ${n1(bx)} ${n1(by + L)}` +
            `Q${n1(bx + wd * 0.25)} ${n1(by + L * 0.5)} ${n1(bx + wd / 2)} ${n1(by)}Z`);
        ic.sheen.setAttribute('d', `M${n1(bx - wd * 0.18)} ${n1(by + 1)}L${n1(bx - wd * 0.05)} ${n1(by + L * 0.6)}`);
    }
}

function isShown(el: HTMLElement) {
    const check = (el as HTMLElement & { checkVisibility?: (o: object) => boolean }).checkVisibility;
    return check ? check.call(el, { opacityProperty: true, visibilityProperty: true }) : true;
}

/* ── Sprites and drops ── */

function makeSprites(): HTMLCanvasElement[][] {
    const S = 64, R = 26;
    const base = (paint: (g: CanvasRenderingContext2D) => void) => {
        const c = document.createElement('canvas');
        c.width = c.height = S;
        const g = c.getContext('2d')!;
        g.translate(S / 2, S / 2);
        paint(g);
        return c;
    };
    const blurred = (src: HTMLCanvasElement) => {
        const c = document.createElement('canvas');
        c.width = c.height = S;
        const g = c.getContext('2d')!;
        if ('filter' in g) g.filter = 'blur(2.5px)';
        g.drawImage(src, 0, 0);
        return c;
    };

    const round = base(g => {
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, R);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.5, 'rgba(255,255,255,.95)');
        grad.addColorStop(0.78, 'rgba(226,237,250,.88)');
        grad.addColorStop(0.9, 'rgba(140,172,212,.75)');
        grad.addColorStop(1, 'rgba(140,172,212,0)');
        g.fillStyle = grad;
        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.fill();
    });

    const crystal = base(g => {
        const arms = () => {
            g.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI) / 3;
                const ax = Math.cos(a), ay = Math.sin(a);
                g.moveTo(0, 0);
                g.lineTo(ax * R, ay * R);
                for (const [at, len] of [[0.45, 0.3], [0.72, 0.2]]) {
                    const px = ax * R * at, py = ay * R * at;
                    for (const s of [-1, 1]) {
                        const b = a + (s * Math.PI) / 3;
                        g.moveTo(px, py);
                        g.lineTo(px + Math.cos(b) * R * len, py + Math.sin(b) * R * len);
                    }
                }
            }
        };
        g.lineCap = 'round';
        g.lineJoin = 'round';
        arms();
        g.strokeStyle = 'rgba(95,125,170,.9)';
        g.lineWidth = 5.2;
        g.stroke();
        arms();
        g.strokeStyle = '#fff';
        g.lineWidth = 2.6;
        g.stroke();
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(0, 0, 3.2, 0, Math.PI * 2);
        g.fill();
    });

    return [[round, blurred(round)], [crystal, blurred(crystal)]];
}

function drawDrop(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, alpha: number) {
    if (rx < 0.3) return;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(205,228,250,.8)';
    ctx.fill();
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(85,125,180,.85)';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.35, y - ry * 0.35, rx * 0.3, ry * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.fill();
}
