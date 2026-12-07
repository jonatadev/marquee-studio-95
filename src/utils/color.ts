import type { RgbColor } from '../types/marquee';

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function isValidHexColor(value: string | null | undefined): value is string {
  return typeof value === 'string' && HEX_COLOR_PATTERN.test(value);
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

export function shadeHexColor(hex: string, factor: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clampedFactor = Math.max(0, factor);
  return `rgb(${Math.min(255, Math.floor(r * clampedFactor))}, ${Math.min(255, Math.floor(g * clampedFactor))}, ${Math.min(255, Math.floor(b * clampedFactor))})`;
}

export function getUnlitLedColor(bgHex: string, fgHex: string): string {
  const bg = hexToRgb(bgHex);
  const fg = hexToRgb(fgHex);
  const r = Math.min(255, Math.floor(bg.r * 0.85 + fg.r * 0.08 + 10));
  const g = Math.min(255, Math.floor(bg.g * 0.85 + fg.g * 0.08 + 10));
  const b = Math.min(255, Math.floor(bg.b * 0.85 + fg.b * 0.08 + 10));
  return `rgb(${r}, ${g}, ${b})`;
}
