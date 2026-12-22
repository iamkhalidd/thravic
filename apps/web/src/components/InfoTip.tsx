'use client';

import { useRef } from 'react';
import { Info } from 'lucide-react';

const EDGE = 12;
const GAP = 8;

/** A small ⓘ that explains a term in one sentence on hover or keyboard focus. */
export function InfoTip({ text }: { text: string }) {
    const bubble = useRef<HTMLSpanElement>(null);

    // Centred above the icon, moved sideways (or below) just enough to stay on
    // screen. Fixed, so it can never widen the page on a phone.
    const place = (icon: HTMLElement) => {
        const el = bubble.current;
        if (!el) return;
        el.style.left = '0px';
        el.style.top = '0px';
        const tip = el.getBoundingClientRect();
        const at = icon.getBoundingClientRect();
        const maxLeft = document.documentElement.clientWidth - EDGE - tip.width;
        const left = Math.max(EDGE, Math.min(at.left + at.width / 2 - tip.width / 2, maxLeft));
        const above = at.top - GAP - tip.height;
        const top = above < EDGE ? at.bottom + GAP : above;
        el.style.left = `${left - tip.left}px`;
        el.style.top = `${top - tip.top}px`;
    };

    return (
        <button type="button" className="info-tip" aria-label={text} onPointerEnter={e => place(e.currentTarget)} onFocus={e => place(e.currentTarget)}>
            <Info size={13} aria-hidden="true" />
            <span ref={bubble} role="tooltip">{text}</span>
        </button>
    );
}
