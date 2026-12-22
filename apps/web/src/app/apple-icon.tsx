import { ImageResponse } from 'next/og';

export const runtime = 'edge';

// iOS home-screen icon. iOS rounds the corners itself, so no radius here.

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#014BAA',
                }}
            >
                <svg width="112" height="112" viewBox="0 0 100 100" fill="#F8F3F0">
                    <path d="M33 2.979V28H5.1A50 50 0 0 1 33 2.979ZM46 0.16A50 50 0 0 1 94.9 28H46ZM46 41H99.183A50 50 0 0 1 97.021 67H60A14 14 0 0 1 46 53ZM33 41V53A27 27 0 0 0 60 80H90A50 50 0 0 1 0.817 41Z" />
                </svg>
            </div>
        ),
        size,
    );
}
