import { describe, expect, it } from 'vitest';
import { createDefaultState } from '../src/state/store';
import { buildShareSearchParams, parseUrlParams } from '../src/state/urlParams';

describe('URL params serialization and parsing', () => {
  it('supports speed=0 without falling back to default speed', () => {
    const base = createDefaultState();
    const parsed = parseUrlParams('?sp=0', base);
    expect(parsed.speed).toBe(0);
  });

  it('clamps numeric values and ignores invalid enum/color parameters', () => {
    const base = createDefaultState();
    const parsed = parseUrlParams(
      '?m=invalid&dir=diagonal&fg=not-a-color&bg=#123&sp=99&sz=5&pt=100',
      base
    );
    expect(parsed.mode).toBe(base.mode);
    expect(parsed.direction).toBe(base.direction);
    expect(parsed.fgColor).toBe(base.fgColor);
    expect(parsed.bgColor).toBe(base.bgColor);
    expect(parsed.speed).toBe(15);
    expect(parsed.sizePercent).toBe(30);
    expect(parsed.dotPitch).toBe(14);
  });

  it('round-trips non-default settings cleanly', () => {
    const custom = {
      ...createDefaultState(),
      text: 'MARQUEE TS 95',
      mode: '3d-pipes' as const,
      dotShape: 'diamond' as const,
      dotPitch: 10,
      fontFamily: "'Courier New', monospace",
      posYMode: 'wave' as const,
      speed: 0,
      sizePercent: 80,
      direction: 'bounce-x' as const,
      glow: false,
      blink: true,
      scanlines: false,
      mirror: true,
      rainbow: true,
      fgColor: '#00ff44',
      bgColor: '#000a02'
    };

    const params = buildShareSearchParams(custom);
    const restored = parseUrlParams(`?${params.toString()}`, createDefaultState());

    expect(restored).toEqual(custom);
  });
});
