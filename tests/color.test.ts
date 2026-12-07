import { describe, expect, it } from 'vitest';
import { getUnlitLedColor, hexToRgb, isValidHexColor, shadeHexColor } from '../src/utils/color';

describe('color utilities', () => {
  it('validates 6-digit hex colors strictly', () => {
    expect(isValidHexColor('#ff2a00')).toBe(true);
    expect(isValidHexColor('#00FF44')).toBe(true);
    expect(isValidHexColor('#fff')).toBe(false);
    expect(isValidHexColor('ff2a00')).toBe(false);
    expect(isValidHexColor('#zzzzzz')).toBe(false);
    expect(isValidHexColor(null)).toBe(false);
    expect(isValidHexColor(undefined)).toBe(false);
  });

  it('converts hex strings into RGB channels', () => {
    expect(hexToRgb('#ff2a00')).toEqual({ r: 255, g: 42, b: 0 });
    expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    expect(hexToRgb('#ffffff')).toEqual({ r: 255, g: 255, b: 255 });
  });

  it('shades hex colors by factor with clamping', () => {
    expect(shadeHexColor('#64c8ff', 0.5)).toBe('rgb(50, 100, 127)');
    expect(shadeHexColor('#ffffff', 0)).toBe('rgb(0, 0, 0)');
    expect(shadeHexColor('#ffffff', 2)).toBe('rgb(255, 255, 255)');
  });

  it('computes subtle unlit LED tint from background and foreground', () => {
    expect(getUnlitLedColor('#000000', '#ff0000')).toBe('rgb(30, 10, 10)');
  });
});
