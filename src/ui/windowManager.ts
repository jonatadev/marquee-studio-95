import type { DisplayMode, SoundType } from '../types/marquee';
import { getById } from '../utils/dom';

export interface WindowManagerDeps {
  playSound: (type: SoundType) => void;
  onResize: () => void;
  onEnterFullscreen: () => void;
  onSelectMode: (mode: DisplayMode) => void;
  onResetDefaults: () => void;
  onFocusTextInput: () => void;
}

export class WindowManager {
  private readonly mainWindow: HTMLElement;
  private readonly taskbarAppBtn: HTMLButtonElement;
  private readonly startBtn: HTMLButtonElement;
  private readonly startMenu: HTMLElement;
  private readonly aboutModal: HTMLElement;
  private readonly okAboutBtn: HTMLButtonElement;
  private readonly deps: WindowManagerDeps;

  constructor(deps: WindowManagerDeps) {
    this.deps = deps;
    this.mainWindow = getById<HTMLElement>('main-window');
    this.taskbarAppBtn = getById<HTMLButtonElement>('taskbar-app-btn');
    this.startBtn = getById<HTMLButtonElement>('btn-start');
    this.startMenu = getById<HTMLElement>('start-menu');
    this.aboutModal = getById<HTMLElement>('about-modal');
    this.okAboutBtn = getById<HTMLButtonElement>('btn-ok-about');

    this.bindEvents();
  }

  public setMinimized(minimized: boolean): void {
    this.mainWindow.classList.toggle('minimized', minimized);
    this.taskbarAppBtn.classList.toggle('active', !minimized);
    if (!minimized) {
      window.setTimeout(this.deps.onResize, 30);
    }
  }

  public isAboutModalOpen(): boolean {
    return !this.aboutModal.classList.contains('hidden');
  }

  public openAboutModal(): void {
    this.deps.playSound('click');
    this.aboutModal.classList.remove('hidden');
    this.okAboutBtn.focus();
  }

  public closeAboutModal(): void {
    this.deps.playSound('click');
    this.aboutModal.classList.add('hidden');
  }

  public closeStartMenu(): void {
    this.startMenu.classList.add('hidden');
    this.startBtn.classList.remove('active');
  }

  private bindEvents(): void {
    const btnMinimize = getById<HTMLButtonElement>('btn-minimize');
    const btnMaximize = getById<HTMLButtonElement>('btn-maximize');
    const btnReset = getById<HTMLButtonElement>('btn-reset');
    const btnCloseAbout = getById<HTMLButtonElement>('btn-close-about');

    btnMinimize.addEventListener('click', () => {
      this.deps.playSound('click');
      this.setMinimized(true);
    });

    this.taskbarAppBtn.addEventListener('click', () => {
      this.deps.playSound('click');
      const isMinimized = this.mainWindow.classList.contains('minimized');
      this.setMinimized(!isMinimized);
    });

    btnMaximize.addEventListener('click', () => {
      this.deps.playSound('click');
      this.mainWindow.classList.toggle('maximized');
      window.setTimeout(this.deps.onResize, 160);
    });

    btnReset.addEventListener('click', () => this.deps.onResetDefaults());

    getById<HTMLElement>('icon-fullscreen').addEventListener('click', () => {
      this.deps.onEnterFullscreen();
    });

    getById<HTMLElement>('icon-app').addEventListener('click', () => {
      this.setMinimized(false);
      this.deps.onFocusTextInput();
    });

    this.startBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      this.deps.playSound('click');
      this.startMenu.classList.toggle('hidden');
      this.startBtn.classList.toggle('active');
    });

    document.addEventListener('click', () => this.closeStartMenu());

    getById<HTMLButtonElement>('start-fs').addEventListener('click', () => {
      this.closeStartMenu();
      this.deps.onEnterFullscreen();
    });

    getById<HTMLButtonElement>('start-led').addEventListener('click', () => {
      this.deps.playSound('click');
      this.deps.onSelectMode('led');
      this.closeStartMenu();
    });

    getById<HTMLButtonElement>('start-w95').addEventListener('click', () => {
      this.deps.playSound('click');
      this.deps.onSelectMode('win95');
      this.closeStartMenu();
    });

    getById<HTMLButtonElement>('start-reset').addEventListener('click', () => {
      this.deps.onResetDefaults();
      this.closeStartMenu();
    });

    getById<HTMLElement>('menu-about').addEventListener('click', () => {
      this.openAboutModal();
    });

    btnCloseAbout.addEventListener('click', () => this.closeAboutModal());
    this.okAboutBtn.addEventListener('click', () => this.closeAboutModal());
    this.aboutModal.addEventListener('click', (e: MouseEvent) => {
      if (e.target === this.aboutModal) {
        this.closeAboutModal();
      }
    });
  }
}
