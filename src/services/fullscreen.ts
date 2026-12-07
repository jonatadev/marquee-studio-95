export interface FullscreenCallbacks {
  onResize: () => void;
  onStatus: (message: string) => void;
  onBeforeEnter: () => void;
}

export class FullscreenController {
  private readonly container: HTMLElement;
  private readonly callbacks: FullscreenCallbacks;

  constructor(container: HTMLElement, callbacks: FullscreenCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    document.addEventListener('fullscreenchange', () => {
      window.setTimeout(this.callbacks.onResize, 50);
    });
  }

  public isActive(): boolean {
    return (
      Boolean(document.fullscreenElement) ||
      this.container.classList.contains('pseudo-fullscreen')
    );
  }

  public isPseudoFullscreen(): boolean {
    return this.container.classList.contains('pseudo-fullscreen');
  }

  public enter(): void {
    this.callbacks.onBeforeEnter();
    if (typeof this.container.requestFullscreen === 'function') {
      this.container.requestFullscreen().catch(() => {
        this.container.classList.add('pseudo-fullscreen');
        this.callbacks.onResize();
      });
    } else {
      this.container.classList.add('pseudo-fullscreen');
      this.callbacks.onResize();
    }
    this.callbacks.onStatus('Modo Protetor de Tela em Tela Cheia ativado.');
  }

  public exit(): void {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {
        // Ignore fullscreen exit rejections
      });
    }
    this.container.classList.remove('pseudo-fullscreen');
    window.setTimeout(this.callbacks.onResize, 50);
  }

  public toggle(): void {
    if (this.isActive()) {
      this.exit();
    } else {
      this.enter();
    }
  }
}
