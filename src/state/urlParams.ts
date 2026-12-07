import type { Direction, DisplayMode, DotShape, MarqueeState, PosYMode } from '../types/marquee';
import { isValidHexColor } from '../utils/color';
import { DEFAULT_STATE } from './store';

const VALID_MODES: readonly DisplayMode[] = ['led', 'win95', '3d-pipes'];
const VALID_DIRECTIONS: readonly Direction[] = ['left', 'right', 'bounce-x', 'static'];
const VALID_SHAPES: readonly DotShape[] = ['circle', 'square', 'diamond'];
const VALID_POS_Y: readonly PosYMode[] = ['center', 'bounce', 'wave'];

function isOneOf<T extends string>(value: string | null, allowed: readonly T[]): value is T {
  return value !== null && (allowed as readonly string[]).includes(value);
}

export function buildShareSearchParams(state: MarqueeState): URLSearchParams {
  const params = new URLSearchParams();
  params.set('t', state.text);
  params.set('m', state.mode);
  params.set('fg', state.fgColor);
  params.set('bg', state.bgColor);
  params.set('sp', String(state.speed));
  params.set('sz', String(state.sizePercent));
  params.set('dir', state.direction);

  if (state.rainbow) params.set('rb', '1');
  if (state.dotShape !== DEFAULT_STATE.dotShape) params.set('sh', state.dotShape);
  if (state.dotPitch !== DEFAULT_STATE.dotPitch) params.set('pt', String(state.dotPitch));
  if (state.fontFamily !== DEFAULT_STATE.fontFamily) params.set('fn', state.fontFamily);
  if (state.posYMode !== DEFAULT_STATE.posYMode) params.set('py', state.posYMode);
  if (!state.glow) params.set('gl', '0');
  if (state.blink) params.set('bl', '1');
  if (!state.scanlines) params.set('sc', '0');
  if (state.mirror) params.set('mr', '1');

  return params;
}

export function parseUrlParams(search: string, baseState: MarqueeState): MarqueeState {
  const params = new URLSearchParams(search);
  const next: MarqueeState = { ...baseState };

  const text = params.get('t');
  if (text !== null) next.text = text.slice(0, 300);

  const mode = params.get('m');
  if (isOneOf(mode, VALID_MODES)) next.mode = mode;

  const fg = params.get('fg');
  if (isValidHexColor(fg)) next.fgColor = fg;

  const bg = params.get('bg');
  if (isValidHexColor(bg)) next.bgColor = bg;

  const speedRaw = params.get('sp');
  if (speedRaw !== null) {
    const sp = Number.parseFloat(speedRaw);
    if (Number.isFinite(sp)) {
      next.speed = Math.min(15, Math.max(0, sp));
    }
  }

  const sizeRaw = params.get('sz');
  if (sizeRaw !== null) {
    const sz = Number.parseInt(sizeRaw, 10);
    if (Number.isFinite(sz)) {
      next.sizePercent = Math.min(95, Math.max(30, sz));
    }
  }

  const dir = params.get('dir');
  if (isOneOf(dir, VALID_DIRECTIONS)) next.direction = dir;

  if (params.has('rb')) next.rainbow = params.get('rb') === '1';

  const shape = params.get('sh');
  if (isOneOf(shape, VALID_SHAPES)) next.dotShape = shape;

  const pitchRaw = params.get('pt');
  if (pitchRaw !== null) {
    const pt = Number.parseInt(pitchRaw, 10);
    if (Number.isFinite(pt)) {
      next.dotPitch = Math.min(14, Math.max(4, pt));
    }
  }

  const font = params.get('fn');
  if (font !== null && font.trim().length > 0) next.fontFamily = font;

  const posY = params.get('py');
  if (isOneOf(posY, VALID_POS_Y)) next.posYMode = posY;

  if (params.has('gl')) next.glow = params.get('gl') !== '0';
  if (params.has('bl')) next.blink = params.get('bl') === '1';
  if (params.has('sc')) next.scanlines = params.get('sc') !== '0';
  if (params.has('mr')) next.mirror = params.get('mr') === '1';

  return next;
}
