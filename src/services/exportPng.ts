export function exportCanvasToPng(
  canvas: HTMLCanvasElement,
  filename = 'marquee-studio-95.png'
): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
