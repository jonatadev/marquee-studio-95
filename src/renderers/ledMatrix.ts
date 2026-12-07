import type { DotShape, MarqueeState } from '../types/marquee';
import { getDisplayText } from '../state/store';
import { getUnlitLedColor } from '../utils/color';

function drawDotPath(
  context: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  shape: DotShape
): void {
  if (shape === 'square') {
    context.rect(cx - radius, cy - radius, radius * 2, radius * 2);
  } else if (shape === 'diamond') {
    context.moveTo(cx, cy - radius * 1.15);
    context.lineTo(cx + radius * 1.15, cy);
    context.lineTo(cx, cy + radius * 1.15);
    context.lineTo(cx - radius * 1.15, cy);
    context.closePath();
  } else {
    context.moveTo(cx + radius, cy);
    context.arc(cx, cy, radius, 0, Math.PI * 2);
  }
}

export class LedMatrixRenderer {
  private readonly offCanvas: HTMLCanvasElement;
  private readonly offCtx: CanvasRenderingContext2D;

  constructor() {
    this.offCanvas = document.createElement('canvas');
    const context = this.offCanvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
      throw new Error('Could not initialize offscreen 2D canvas context.');
    }
    this.offCtx = context;
  }

  public measureTextWidth(canvasHeight: number, state: MarqueeState): number {
    const gridH = Math.max(12, Math.floor(canvasHeight / state.dotPitch));
    const fontSize = Math.max(10, Math.floor(gridH * (state.sizePercent / 100)));
    this.offCtx.font = `900 ${fontSize}px ${state.fontFamily}`;
    return Math.ceil(this.offCtx.measureText(getDisplayText(state.text)).width);
  }

  public render(
    ctx: CanvasRenderingContext2D,
    canvasWidth: number,
    canvasHeight: number,
    state: MarqueeState,
    scrollX: number,
    timeTick: number,
    isBlinkOff: boolean
  ): void {
    const pitch = state.dotPitch;
    const cols = Math.max(10, Math.floor(canvasWidth / pitch));
    const rows = Math.max(8, Math.floor(canvasHeight / pitch));

    if (this.offCanvas.width !== cols || this.offCanvas.height !== rows) {
      this.offCanvas.width = cols;
      this.offCanvas.height = rows;
    }

    // 1. Render sharp text onto small offscreen grid
    this.offCtx.fillStyle = '#000000';
    this.offCtx.fillRect(0, 0, cols, rows);

    if (!isBlinkOff) {
      const fontSize = Math.max(8, Math.floor(rows * (state.sizePercent / 100)));
      this.offCtx.font = `900 ${fontSize}px ${state.fontFamily}`;
      this.offCtx.fillStyle = '#ffffff';
      this.offCtx.textBaseline = 'middle';
      const yCenter = Math.floor(rows / 2) + 1;
      this.offCtx.fillText(getDisplayText(state.text), Math.round(scrollX), yCenter);
    }

    const imgData = this.offCtx.getImageData(0, 0, cols, rows).data;

    // 2. Clear main screen with background color
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const offsetX = (canvasWidth - cols * pitch) / 2;
    const offsetY = (canvasHeight - rows * pitch) / 2;
    const radius = pitch * 0.41;

    // 3. Draw unlit matrix LEDs in a single fast path
    ctx.fillStyle = getUnlitLedColor(state.bgColor, state.fgColor);
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      const cy = offsetY + r * pitch + pitch / 2;
      for (let c = 0; c < cols; c++) {
        const red = imgData[(r * cols + c) * 4] ?? 0;
        if (red <= 90) {
          const cx = offsetX + c * pitch + pitch / 2;
          drawDotPath(ctx, cx, cy, radius, state.dotShape);
        }
      }
    }
    ctx.fill();

    // 4. Draw illuminated LEDs
    if (state.glow) {
      ctx.shadowBlur = pitch * 1.3;
      ctx.shadowColor = state.rainbow ? '#00ffcc' : state.fgColor;
    } else {
      ctx.shadowBlur = 0;
    }

    if (!state.rainbow) {
      ctx.fillStyle = state.fgColor;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        const cy = offsetY + r * pitch + pitch / 2;
        for (let c = 0; c < cols; c++) {
          const red = imgData[(r * cols + c) * 4] ?? 0;
          if (red > 90) {
            const cx = offsetX + c * pitch + pitch / 2;
            drawDotPath(ctx, cx, cy, radius * 1.05, state.dotShape);
          }
        }
      }
      ctx.fill();

      // Specular bright core on larger LEDs
      if (pitch >= 7 && state.glow) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const cy = offsetY + r * pitch + pitch / 2;
          for (let c = 0; c < cols; c++) {
            const red = imgData[(r * cols + c) * 4] ?? 0;
            if (red > 90) {
              const cx = offsetX + c * pitch + pitch / 2;
              ctx.moveTo(cx, cy);
              ctx.arc(cx, cy, radius * 0.4, 0, Math.PI * 2);
            }
          }
        }
        ctx.fill();
      }
    } else {
      // Dynamic Rainbow column-by-column
      for (let c = 0; c < cols; c++) {
        const hue = (c * 5 - timeTick * 40) % 360;
        const colColor = `hsl(${hue}, 100%, 55%)`;
        ctx.fillStyle = colColor;
        if (state.glow) ctx.shadowColor = colColor;
        ctx.beginPath();
        const cx = offsetX + c * pitch + pitch / 2;
        for (let r = 0; r < rows; r++) {
          const red = imgData[(r * cols + c) * 4] ?? 0;
          if (red > 90) {
            const cy = offsetY + r * pitch + pitch / 2;
            drawDotPath(ctx, cx, cy, radius * 1.05, state.dotShape);
          }
        }
        ctx.fill();
      }
    }

    ctx.shadowBlur = 0;
  }
}
