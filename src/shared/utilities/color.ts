const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Perceived lightness, 0..1. */
export const lightness = (hex: string) => { const [r, g, b] = rgb(hex).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return Math.cbrt(0.2126 * r + 0.7152 * g + 0.0722 * b); };
const luminance = (hex: string) => lightness(hex) ** 3;
/** WCAG contrast ratio, 1..21. */
export const contrast = (a: string, b: string) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
