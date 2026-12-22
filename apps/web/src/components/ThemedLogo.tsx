// The Thravic logo, drawn as shapes so it stays sharp at any size.
const MARK =
    'M33 2.979V28H5.1A50 50 0 0 1 33 2.979ZM46 0.16A50 50 0 0 1 94.9 28H46ZM46 41H99.183A50 50 0 0 1 97.021 67H60A14 14 0 0 1 46 53ZM33 41V53A27 27 0 0 0 60 80H90A50 50 0 0 1 0.817 41Z';

/** Each letter of "thravic": how far along it sits, and its outline. */
const LETTERS: ReadonlyArray<readonly [number, string]> = [
    [0, 'M16-30H36V0H62V18H36V66C36 78 41 83 52 83H62V101H48C26 101 16 90 16 70V18H0V0H16Z'],
    [76, 'M0-42H20V22C28 6 41-2 56-2C80-2 92 14 92 40V100H72V44C72 26 65 17 51 17C34 17 20 30 20 52V100H0Z'],
    [187, 'M0 0H20V20C28 5 41-1 58 0V20C36 19 20 30 20 54V100H0Z'],
    [250, 'M82 0H102V100H82V80C74 94 62 102 46 102C18 102 0 80 0 50C0 20 18-2 46-2C62-2 74 6 82 20ZM82 50C82 30 70 17 51 17C32 17 20 30 20 50C20 70 32 83 51 83C70 83 82 70 82 50Z'],
    [360, 'M0 0H22L48 74L74 0H96L58 100H38Z'],
    [465, 'M0 0H20V100H0ZM-3-28A13 13 0 1 1 23-28A13 13 0 1 1-3-28Z'],
    [499, 'M90 68C84 90 68 102 47 102C18 102 0 80 0 50C0 20 18-2 47-2C68-2 84 10 90 32L70 37C66 24 58 17 47 17C31 17 20 30 20 50C20 70 31 83 47 83C58 83 66 76 70 63Z'],
];

/** The round mark on its own. It takes the colour of the text around it. */
export function LogoMark({ size }: { size: number }) {
    return (
        <svg viewBox="0 0 100 100" width={size} height={size} fill="currentColor" aria-hidden>
            <path d={MARK} />
        </svg>
    );
}

/**
 * The full logo: royal blue on the light theme, cream on the dark theme.
 * `onBlue` keeps it cream on both, for the blue sidebar and panels.
 */
export function ThemedLogo({ height, onBlue = false }: { height: number; onBlue?: boolean }) {
    return (
        <svg
            className={onBlue ? 'logo logo-on-blue' : 'logo'}
            viewBox="0 0 462.7 100"
            height={height}
            width={Math.round(height * 4.627)}
            fill="currentColor"
            role="img"
            aria-label="Thravic"
        >
            <path d={MARK} />
            <g transform="translate(124 74.15) scale(0.575) translate(0 -71)">
                {LETTERS.map(([x, d]) => (
                    <path key={x} transform={`translate(${x} 0)`} d={d} />
                ))}
            </g>
        </svg>
    );
}
