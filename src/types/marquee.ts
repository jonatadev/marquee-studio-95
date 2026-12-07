export type DisplayMode = 'led' | 'win95' | '3d-pipes';

export type DotShape = 'circle' | 'square' | 'diamond';

export type Direction = 'left' | 'right' | 'bounce-x' | 'static';

export type PosYMode = 'center' | 'bounce' | 'wave';

export type SoundType = 'click' | 'chime';

export interface RgbColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface Star {
  x: number;
  y: number;
  z: number;
}

export interface MarqueeState {
  text: string;
  mode: DisplayMode;
  dotShape: DotShape;
  dotPitch: number;
  fontFamily: string;
  posYMode: PosYMode;
  speed: number;
  sizePercent: number;
  direction: Direction;
  glow: boolean;
  blink: boolean;
  scanlines: boolean;
  mirror: boolean;
  rainbow: boolean;
  fgColor: string;
  bgColor: string;
  paused: boolean;
  soundEnabled: boolean;
}

export type PersistableState = Omit<MarqueeState, 'paused'>;

export interface AnimationRuntime {
  scrollX: number;
  bounceDirX: 1 | -1;
  bounceY: number;
  bounceDirY: 1 | -1;
  timeTick: number;
  textPixelWidth: number;
}
