export function startTrayClock(clockElement: HTMLElement): number {
  const update = (): void => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    clockElement.textContent = `${hh}:${mm}`;
  };

  update();
  return window.setInterval(update, 15_000);
}
