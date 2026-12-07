import type { MarqueeState, Star } from '../types/marquee';
import { getDisplayText } from '../state/store';
import { shadeHexColor } from '../utils/color';
import { drawWin95Starfield } from './starfield';

export function measureClassicTextWidth(
  ctx: CanvasRenderingContext2D,
  canvasHeight: number,
  state: MarqueeState
): number {
  const fontSize = Math.max(18, Math.floor(canvasHeight * (state.sizePercent / 100)));
  ctx.font = `bold ${fontSize}px ${state.fontFamily}`;
  return Math.ceil(ctx.measureText(getDisplayText(state.text)).width);
}

export function renderWin95Classic(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  state: MarqueeState,
  stars: Star[],
  scrollX: number,
  bounceY: number,
  timeTick: number,
  isBlinkOff: boolean,
  is3dMode: boolean,
  dt: number
): void {
  ctx.fillStyle = state.bgColor;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  if (is3dMode) {
    drawWin95Starfield(ctx, stars, canvasWidth, canvasHeight, state.speed, state.paused, dt);
  }

  if (isBlinkOff) return;

  const str = getDisplayText(state.text);
  const fontSize = Math.max(20, Math.floor(canvasHeight * (state.sizePercent / 100)));
  ctx.font = `bold ${fontSize}px ${state.fontFamily}`;
  ctx.textBaseline = 'middle';

  let baseY = canvasHeight / 2;
  if (state.posYMode === 'bounce') {
    baseY = canvasHeight * bounceY;
  } else if (state.posYMode === 'wave' && !is3dMode) {
    baseY = canvasHeight / 2 + Math.sin(timeTick * 1.5) * (canvasHeight * 0.22);
  }

  const depth = Math.max(3, Math.floor(fontSize * 0.08));

  if (!is3dMode) {
    // Classic Windows 95 Marquee Screensaver with hard 3D drop shadow
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000000';
    for (let d = depth; d >= 1; d--) {
      ctx.fillText(str, scrollX + d, baseY + d);
    }

    if (state.glow) {
      ctx.shadowBlur = 18;
      ctx.shadowColor = state.rainbow ? '#00ffff' : state.fgColor;
    }

    if (state.rainbow) {
      const grad = ctx.createLinearGradient(0, 0, canvasWidth, 0);
      for (let i = 0; i <= 6; i++) {
        const hue = (i * 60 - timeTick * 50) % 360;
        grad.addColorStop(i / 6, `hsl(${hue}, 100%, 55%)`);
      }
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = state.fgColor;
    }

    ctx.fillText(str, scrollX, baseY);
    ctx.shadowBlur = 0;
    return;
  }

  // Windows 95 3D Text Wave Mode (Character-by-Character 3D Extrusion + Sine Wave)
  let cursorX = scrollX;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === undefined) continue;
    const chWidth = ctx.measureText(ch).width;

    if (cursorX + chWidth > -50 && cursorX < canvasWidth + 50) {
      const waveY = baseY + Math.sin(timeTick * 2 + i * 0.35) * (canvasHeight * 0.16);
      const hue = state.rainbow ? (i * 18 - timeTick * 45) % 360 : 0;

      ctx.shadowBlur = 0;
      ctx.fillStyle = state.rainbow
        ? `hsl(${hue}, 85%, 22%)`
        : shadeHexColor(state.fgColor, 0.35);

      for (let d = depth * 1.4; d >= 1; d -= 1.5) {
        ctx.fillText(ch, cursorX + d, waveY + d);
      }

      const faceColor = state.rainbow ? `hsl(${hue}, 100%, 60%)` : state.fgColor;
      ctx.fillStyle = faceColor;
      if (state.glow) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = faceColor;
      }
      ctx.fillText(ch, cursorX, waveY);
    }
    cursorX += chWidth;
  }
  ctx.shadowBlur = 0;
}
