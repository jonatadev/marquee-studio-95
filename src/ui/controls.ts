import type { Direction, DisplayMode, DotShape, MarqueeState, PosYMode, SoundType } from '../types/marquee';
import { getById, isTypingTarget } from '../utils/dom';

const RANDOM_PRESETS: readonly string[] = [
  'BEM-VINDO À NOSSA EMPRESA • QUALIDADE E TECNOLOGIA ★',
  'WINDOWS 95 MARQUEE • PROTETOR DE TELA CLÁSSICO',
  'PROMOÇÃO RELÂMPAGO • DESCONTOS DE ATÉ 50% HOJE!',
  'PLANTÃO 24 HORAS • ATENDIMENTO EXCLUSIVO ★'
];

export interface ControlsDeps {
  getState: () => MarqueeState;
  playSound: (type: SoundType) => void;
  persist: () => void;
  measureText: () => void;
  resetScroll: () => void;
  setStatus: (message: string) => void;
  togglePause: () => void;
  enterFullscreen: () => void;
  exitFullscreen: () => void;
  toggleFullscreen: () => void;
  isPseudoFullscreen: () => boolean;
  isAboutModalOpen: () => boolean;
  closeAboutModal: () => void;
  copyShareUrl: () => void;
  exportPng: () => void;
}

export class ControlsController {
  private readonly inputText: HTMLInputElement;
  private readonly modeRadios: NodeListOf<HTMLInputElement>;
  private readonly ledOptions: HTMLElement;
  private readonly win95Options: HTMLElement;
  private readonly selectDotShape: HTMLSelectElement;
  private readonly rangeDotPitch: HTMLInputElement;
  private readonly valDotPitch: HTMLElement;
  private readonly selectFont: HTMLSelectElement;
  private readonly selectPosY: HTMLSelectElement;
  private readonly rangeSpeed: HTMLInputElement;
  private readonly valSpeed: HTMLElement;
  private readonly rangeSize: HTMLInputElement;
  private readonly valSize: HTMLElement;
  private readonly selectDirection: HTMLSelectElement;
  private readonly chkGlow: HTMLInputElement;
  private readonly chkBlink: HTMLInputElement;
  private readonly chkScanlines: HTMLInputElement;
  private readonly chkMirror: HTMLInputElement;
  private readonly chkRainbow: HTMLInputElement;
  private readonly colorText: HTMLInputElement;
  private readonly hexText: HTMLElement;
  private readonly colorBg: HTMLInputElement;
  private readonly hexBg: HTMLElement;
  private readonly scanlinesEl: HTMLElement;
  private readonly statusMode: HTMLElement;
  private readonly btnSound: HTMLButtonElement;
  private readonly pauseIcon: HTMLElement;
  private readonly pauseText: HTMLElement;
  private readonly powerLed: HTMLElement;
  private readonly deps: ControlsDeps;

  constructor(deps: ControlsDeps) {
    this.deps = deps;
    this.inputText = getById<HTMLInputElement>('input-text');
    this.modeRadios = document.querySelectorAll<HTMLInputElement>('input[name="display-mode"]');
    this.ledOptions = getById<HTMLElement>('led-specific-options');
    this.win95Options = getById<HTMLElement>('win95-specific-options');
    this.selectDotShape = getById<HTMLSelectElement>('select-dot-shape');
    this.rangeDotPitch = getById<HTMLInputElement>('range-dot-pitch');
    this.valDotPitch = getById<HTMLElement>('val-dot-pitch');
    this.selectFont = getById<HTMLSelectElement>('select-font');
    this.selectPosY = getById<HTMLSelectElement>('select-pos-y');
    this.rangeSpeed = getById<HTMLInputElement>('range-speed');
    this.valSpeed = getById<HTMLElement>('val-speed');
    this.rangeSize = getById<HTMLInputElement>('range-size');
    this.valSize = getById<HTMLElement>('val-size');
    this.selectDirection = getById<HTMLSelectElement>('select-direction');
    this.chkGlow = getById<HTMLInputElement>('chk-glow');
    this.chkBlink = getById<HTMLInputElement>('chk-blink');
    this.chkScanlines = getById<HTMLInputElement>('chk-scanlines');
    this.chkMirror = getById<HTMLInputElement>('chk-mirror');
    this.chkRainbow = getById<HTMLInputElement>('chk-rainbow');
    this.colorText = getById<HTMLInputElement>('color-text');
    this.hexText = getById<HTMLElement>('hex-text');
    this.colorBg = getById<HTMLInputElement>('color-bg');
    this.hexBg = getById<HTMLElement>('hex-bg');
    this.scanlinesEl = getById<HTMLElement>('crt-scanlines');
    this.statusMode = getById<HTMLElement>('status-mode');
    this.btnSound = getById<HTMLButtonElement>('btn-sound');
    this.pauseIcon = getById<HTMLElement>('pause-icon');
    this.pauseText = getById<HTMLElement>('pause-text');
    this.powerLed = getById<HTMLElement>('power-led');

    this.bindEvents();
  }

  public focusTextInput(): void {
    this.inputText.focus();
  }

  public syncWithState(): void {
    const state = this.deps.getState();
    this.inputText.value = state.text;

    this.modeRadios.forEach((radio) => {
      radio.checked = radio.value === state.mode;
    });
    this.updateModeSubpanels(state.mode);

    this.selectDotShape.value = state.dotShape;
    this.rangeDotPitch.value = String(state.dotPitch);
    this.valDotPitch.textContent = `${state.dotPitch}px`;

    this.selectFont.value = state.fontFamily;
    this.selectPosY.value = state.posYMode;

    this.rangeSpeed.value = String(state.speed);
    this.valSpeed.textContent = `${state.speed.toFixed(1)}x`;

    this.rangeSize.value = String(state.sizePercent);
    this.valSize.textContent = `${state.sizePercent}%`;

    this.selectDirection.value = state.direction;

    this.chkGlow.checked = state.glow;
    this.chkBlink.checked = state.blink;
    this.chkScanlines.checked = state.scanlines;
    this.chkMirror.checked = state.mirror;
    this.chkRainbow.checked = state.rainbow;

    this.colorText.value = state.fgColor;
    this.hexText.textContent = state.fgColor.toUpperCase();
    this.colorBg.value = state.bgColor;
    this.hexBg.textContent = state.bgColor.toUpperCase();

    this.scanlinesEl.classList.toggle('off', !state.scanlines);
    this.updateSoundButton(state.soundEnabled);
    this.updatePauseUi(state.paused);
  }

  public updatePauseUi(paused: boolean): void {
    this.pauseIcon.textContent = paused ? '▶' : '⏸';
    this.pauseText.textContent = paused ? 'Continuar' : 'Pausar';
    this.powerLed.className = paused ? 'power-led paused' : 'power-led on';
  }

  private updateSoundButton(enabled: boolean): void {
    this.btnSound.textContent = enabled ? '🔊' : '🔇';
    this.btnSound.title = enabled ? 'Efeitos sonoros: Ligado' : 'Efeitos sonoros: Desligado';
  }

  private updateModeSubpanels(mode: DisplayMode): void {
    if (mode === 'led') {
      this.ledOptions.classList.remove('hidden');
      this.win95Options.classList.add('hidden');
      this.statusMode.textContent = 'Modo: Matriz de LED';
    } else if (mode === 'win95') {
      this.ledOptions.classList.add('hidden');
      this.win95Options.classList.remove('hidden');
      this.statusMode.textContent = 'Modo: Clássico Win95';
    } else {
      this.ledOptions.classList.add('hidden');
      this.win95Options.classList.remove('hidden');
      this.statusMode.textContent = 'Modo: Win95 3D + Estrelas';
    }
  }

  private bindEvents(): void {
    const screenContainer = getById<HTMLElement>('screen-container');

    this.inputText.addEventListener('input', () => {
      const state = this.deps.getState();
      state.text = this.inputText.value;
      this.deps.measureText();
      this.deps.persist();
      this.deps.setStatus('Texto atualizado em tempo real.');
    });

    getById<HTMLButtonElement>('btn-clear-text').addEventListener('click', () => {
      this.deps.playSound('click');
      const state = this.deps.getState();
      state.text = '';
      this.inputText.value = '';
      this.inputText.focus();
      this.deps.measureText();
      this.deps.persist();
      this.deps.setStatus('Campo de texto limpo.');
    });

    document.querySelectorAll<HTMLButtonElement>('.chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.deps.playSound('click');
        const text = btn.getAttribute('data-text') ?? '';
        const state = this.deps.getState();
        state.text = text;
        this.inputText.value = text;
        this.deps.resetScroll();
        this.deps.persist();
        this.deps.setStatus(`Exemplo carregado: "${text}"`);
      });
    });

    this.modeRadios.forEach((radio) => {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        this.deps.playSound('click');
        const state = this.deps.getState();
        state.mode = radio.value as DisplayMode;
        this.updateModeSubpanels(state.mode);
        this.deps.resetScroll();
        this.deps.persist();
        this.deps.setStatus(`Modo alterado para ${this.statusMode.textContent ?? ''}.`);
      });
    });

    this.selectDotShape.addEventListener('change', () => {
      this.deps.playSound('click');
      this.deps.getState().dotShape = this.selectDotShape.value as DotShape;
      this.deps.persist();
    });

    this.rangeDotPitch.addEventListener('input', () => {
      const state = this.deps.getState();
      state.dotPitch = Number.parseInt(this.rangeDotPitch.value, 10);
      this.valDotPitch.textContent = `${state.dotPitch}px`;
      this.deps.measureText();
      this.deps.persist();
    });

    this.selectFont.addEventListener('change', () => {
      this.deps.playSound('click');
      this.deps.getState().fontFamily = this.selectFont.value;
      this.deps.measureText();
      this.deps.persist();
    });

    this.selectPosY.addEventListener('change', () => {
      this.deps.playSound('click');
      this.deps.getState().posYMode = this.selectPosY.value as PosYMode;
      this.deps.persist();
    });

    this.rangeSpeed.addEventListener('input', () => {
      const state = this.deps.getState();
      state.speed = Number.parseFloat(this.rangeSpeed.value);
      this.valSpeed.textContent = `${state.speed.toFixed(1)}x`;
      this.deps.persist();
    });

    this.rangeSize.addEventListener('input', () => {
      const state = this.deps.getState();
      state.sizePercent = Number.parseInt(this.rangeSize.value, 10);
      this.valSize.textContent = `${state.sizePercent}%`;
      this.deps.measureText();
      this.deps.persist();
    });

    this.selectDirection.addEventListener('change', () => {
      this.deps.playSound('click');
      this.deps.getState().direction = this.selectDirection.value as Direction;
      this.deps.resetScroll();
      this.deps.persist();
    });

    this.chkGlow.addEventListener('change', () => {
      this.deps.playSound('click');
      this.deps.getState().glow = this.chkGlow.checked;
      this.deps.persist();
    });
    this.chkBlink.addEventListener('change', () => {
      this.deps.playSound('click');
      this.deps.getState().blink = this.chkBlink.checked;
      this.deps.persist();
    });
    this.chkMirror.addEventListener('change', () => {
      this.deps.playSound('click');
      this.deps.getState().mirror = this.chkMirror.checked;
      this.deps.persist();
    });
    this.chkRainbow.addEventListener('change', () => {
      this.deps.playSound('click');
      this.deps.getState().rainbow = this.chkRainbow.checked;
      this.deps.persist();
    });
    this.chkScanlines.addEventListener('change', () => {
      this.deps.playSound('click');
      const state = this.deps.getState();
      state.scanlines = this.chkScanlines.checked;
      this.scanlinesEl.classList.toggle('off', !state.scanlines);
      this.deps.persist();
    });

    this.colorText.addEventListener('input', () => {
      const state = this.deps.getState();
      state.fgColor = this.colorText.value;
      this.hexText.textContent = state.fgColor.toUpperCase();
      state.rainbow = false;
      this.chkRainbow.checked = false;
      this.deps.persist();
    });

    this.colorBg.addEventListener('input', () => {
      const state = this.deps.getState();
      state.bgColor = this.colorBg.value;
      this.hexBg.textContent = state.bgColor.toUpperCase();
      this.deps.persist();
    });

    document.querySelectorAll<HTMLButtonElement>('.theme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.deps.playSound('click');
        const state = this.deps.getState();
        state.fgColor = btn.getAttribute('data-fg') ?? state.fgColor;
        state.bgColor = btn.getAttribute('data-bg') ?? state.bgColor;
        state.rainbow = btn.getAttribute('data-rainbow') === 'true';
        this.syncWithState();
        this.deps.persist();
        this.deps.setStatus('Tema de cores aplicado.');
      });
    });

    getById<HTMLButtonElement>('btn-pause').addEventListener('click', () => this.deps.togglePause());
    getById<HTMLButtonElement>('btn-preview-fs').addEventListener('click', () => this.deps.enterFullscreen());
    screenContainer.addEventListener('dblclick', () => this.deps.toggleFullscreen());
    getById<HTMLButtonElement>('btn-exit-fullscreen').addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      this.deps.exitFullscreen();
    });

    getById<HTMLButtonElement>('btn-copy-link').addEventListener('click', () => this.deps.copyShareUrl());
    getById<HTMLButtonElement>('btn-export-png').addEventListener('click', () => this.deps.exportPng());
    getById<HTMLElement>('menu-share').addEventListener('click', () => this.deps.copyShareUrl());
    getById<HTMLElement>('menu-fullscreen').addEventListener('click', () => this.deps.enterFullscreen());

    this.btnSound.addEventListener('click', () => {
      const state = this.deps.getState();
      state.soundEnabled = !state.soundEnabled;
      this.updateSoundButton(state.soundEnabled);
      this.deps.persist();
      if (state.soundEnabled) this.deps.playSound('chime');
      this.deps.setStatus(state.soundEnabled ? 'Efeitos sonoros ativados.' : 'Efeitos sonoros desativados.');
    });

    getById<HTMLElement>('menu-presets').addEventListener('click', () => {
      this.deps.playSound('click');
      const idx = Math.floor(Math.random() * RANDOM_PRESETS.length);
      const sample = RANDOM_PRESETS[idx] ?? RANDOM_PRESETS[0]!;
      const state = this.deps.getState();
      state.text = sample;
      this.inputText.value = sample;
      this.deps.resetScroll();
      this.deps.persist();
      this.deps.setStatus('Preset aleatório carregado!');
    });

    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (this.deps.isAboutModalOpen()) {
          this.deps.closeAboutModal();
          return;
        }
        if (this.deps.isPseudoFullscreen()) {
          this.deps.exitFullscreen();
        }
      } else if (e.key === 'F11') {
        e.preventDefault();
        this.deps.toggleFullscreen();
      } else if (
        e.code === 'Space' &&
        !isTypingTarget(document.activeElement) &&
        !this.deps.isAboutModalOpen()
      ) {
        e.preventDefault();
        this.deps.togglePause();
      }
    });
  }
}
