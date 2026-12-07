import type { Star } from '../types/marquee';

export function createStarfield(count = 85): Star[] {
  return Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 2000,
    y: (Math.random() - 0.5) * 1000,
    z: Math.random() * 1000 + 50
  }));
}

export function drawWin95Starfield(
  ctx: CanvasRenderingContext2D,
  stars: Star[],
  width: number,
  height: number,
  speed: number,
  paused: boolean,
  dt: number
): void {
  const cx = width / 2;
  const cy = height / 2;
  ctx.fillStyle = '#ffffff';

  for (const star of stars) {
    if (!paused) {
      star.z -= (4 + speed * 0.8) * dt;
      if (star.z <= 10) {
        star.z = 1000;
        star.x = (Math.random() - 0.5) * 2000;
        star.y = (Math.random() - 0.5) * 1000;
      }
    }
    const sx = cx + (star.x / star.z) * 400;
    const sy = cy + (star.y / star.z) * 400;
    const size = Math.max(1, (1 - star.z / 1000) * 3.5);
    ctx.fillRect(sx, sy, size, size);
  }
}
