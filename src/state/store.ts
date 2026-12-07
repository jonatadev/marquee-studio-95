import type { MarqueeState } from '../types/marquee';

export const STORAGE_KEY = 'marqueeStudio95.state';

export const DEFAULT_STATE: Readonly<MarqueeState> = {
  text: 'MICROSOFT WINDOWS 95 • SUA EMPRESA AQUI ★ BEM-VINDO AO FUTURO!',
  mode: 'led',
  dotShape: 'circle',
  dotPitch: 7,
  fontFamily: "'Arial Black', Impact, sans-serif",
  posYMode: 'center',
  speed: 4,
  sizePercent: 65,
  direction: 'left',
  glow: true,
  blink: false,
  scanlines: true,
  mirror: false,
  rainbow: false,
  fgColor: '#ff2a00',
  bgColor: '#080200',
  paused: false,
  soundEnabled: true
};

export function createDefaultState(): MarqueeState {
  return { ...DEFAULT_STATE };
}

export function getDisplayText(text: string): string {
  return text.trim().length > 0 ? text : 'DIGITE SUA FRASE ACIMA...';
}
