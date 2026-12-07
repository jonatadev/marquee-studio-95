import './styles/main.css';

import type { AnimationRuntime, DisplayMode, MarqueeState, SoundType } from './types/marquee';
import { LedMatrixRenderer } from './renderers/ledMatrix';
import { createStarfield } from './renderers/starfield';
import { measureClassicTextWidth, renderWin95Classic } from './renderers/win95Classic';
import { RetroAudioService } from './services/audio';
import { exportCanvasToPng } from './services/exportPng';
import { FullscreenController } from './services/fullscreen';
import { clearStoredState, loadStateFromStorage, saveStateToStorage } from './state/storage';
import { createDefaultState } from './state/store';
import { buildShareSearchParams, parseUrlParams } from './state/urlParams';
import { startTrayClock } from './ui/clock';
import { ControlsController } from './ui/controls';
import { WindowManager } from './ui/windowManager';
import { getById } from './utils/dom';

function bootstrap(): void {
  const canvas = getById<HTMLCanvasElement>('marquee-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Could not initialize primary 2D canvas context.');
  }

  const screenContainer = getById<HTMLElement>('screen-container');
  const statusMessage = getById<HTMLElement>('status-message');
  const statusFps = getById<HTMLElement>('status-fps');
  const trayClock = getById<HTMLElement>('tray-clock');

  const ledRenderer = new LedMatrixRenderer();
  const audioService = new RetroAudioService();
  const stars = createStarfield(85);

  let state: MarqueeState = parseUrlParams(
    window.location.search,
    loadStateFromStorage(createDefaultState())
  );

  const runtime: AnimationRuntime = {
    scrollX: 0,
    bounceDirX: -1,
    bounceY: 0.5,
    bounceDirY: 1,
    timeTick: 0,
    textPixelWidth: 0
  };

  let lastFrameTime = performance.now();
  let frameCount = 0;
  let fpsTimer = performance.now();

  const setStatus = (msg: string): void => {
    statusMessage.textContent = msg;
  };

  const playSound = (type: SoundType): void => {
    audioService.play(type, state.soundEnabled);
  };

  const measureCurrentText = (): void => {
    runtime.textPixelWidth =
      state.mode === 'led'
        ? ledRenderer.measureTextWidth(canvas.height, state)
        : measureClassicTextWidth(ctx, canvas.height, state);
  };

  const resetScrollPosition = (): void => {
    measureCurrentText();
    if (state.mode === 'led') {
      const gridW = Math.floor(canvas.width / state.dotPitch);
      runtime.scrollX = state.direction === 'right' ? -runtime.textPixelWidth : gridW;
    } else {
      runtime.scrollX = state.direction === 'right' ? -runtime.textPixelWidth : canvas.width;
    }
  };

  const resizeCanvas = (): void => {
    const rect = screenContainer.getBoundingClientRect();
    canvas.width = Math.max(300, Math.floor(rect.width));
    canvas.height = Math.max(120, Math.floor(rect.height));
    measureCurrentText();
  };

  const copyShareableUrl = (): void => {
    playSound('chime');
    const params = buildShareSearchParams(state);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => setStatus('🔗 Link copiado para a área de transferência!'))
      .catch(() => {
        window.history.replaceState({}, '', `?${params.toString()}`);
        setStatus('🔗 URL atualizada na barra de endereços!');
      });
  };

  const handleExportPng = (): void => {
    playSound('chime');
    exportCanvasToPng(canvas, 'marquee-studio-95.png');
    setStatus('📸 Imagem PNG exportada com sucesso!');
  };

  const fullscreen = new FullscreenController(screenContainer, {
    onResize: resizeCanvas,
    onStatus: setStatus,
    onBeforeEnter: () => {
      playSound('chime');
      windowManager.setMinimized(false);
    }
  });

  const togglePause = (): void => {
    playSound('click');
    state.paused = !state.paused;
    controls.updatePauseUi(state.paused);
    setStatus(state.paused ? 'Animação pausada.' : 'Animação em execução.');
  };

  const resetToDefaults = (): void => {
    playSound('chime');
    state = createDefaultState();
    clearStoredState();
    controls.syncWithState();
    resetScrollPosition();
    setStatus('Configurações originais restauradas.');
  };

  const selectMode = (mode: DisplayMode): void => {
    state.mode = mode;
    controls.syncWithState();
    resetScrollPosition();
    saveStateToStorage(state);
  };

  const windowManager = new WindowManager({
    playSound,
    onResize: resizeCanvas,
    onEnterFullscreen: () => fullscreen.enter(),
    onSelectMode: selectMode,
    onResetDefaults: resetToDefaults,
    onFocusTextInput: () => controls.focusTextInput()
  });

  const controls = new ControlsController({
    getState: () => state,
    playSound,
    persist: () => saveStateToStorage(state),
    measureText: measureCurrentText,
    resetScroll: resetScrollPosition,
    setStatus,
    togglePause,
    enterFullscreen: () => fullscreen.enter(),
    exitFullscreen: () => fullscreen.exit(),
    toggleFullscreen: () => fullscreen.toggle(),
    isPseudoFullscreen: () => fullscreen.isPseudoFullscreen(),
    isAboutModalOpen: () => windowManager.isAboutModalOpen(),
    closeAboutModal: () => windowManager.closeAboutModal(),
    copyShareUrl: copyShareableUrl,
    exportPng: handleExportPng
  });

  const updateScroll = (dt: number): void => {
    const isLed = state.mode === 'led';
    const viewportW = isLed ? Math.floor(canvas.width / state.dotPitch) : canvas.width;
    const step = isLed ? state.speed * 0.32 * dt : state.speed * 2.2 * dt;

    if (state.direction === 'left') {
      runtime.scrollX -= step;
      if (runtime.scrollX < -runtime.textPixelWidth - 20) {
        runtime.scrollX = viewportW + 10;
      }
    } else if (state.direction === 'right') {
      runtime.scrollX += step;
      if (runtime.scrollX > viewportW + 20) {
        runtime.scrollX = -runtime.textPixelWidth - 10;
      }
    } else if (state.direction === 'bounce-x') {
      runtime.scrollX += step * runtime.bounceDirX;
      const minX = Math.min(0, viewportW - runtime.textPixelWidth - 10);
      const maxX = Math.max(10, viewportW - runtime.textPixelWidth);
      if (runtime.scrollX <= minX) {
        runtime.scrollX = minX;
        runtime.bounceDirX = 1;
      } else if (runtime.scrollX >= maxX) {
        runtime.scrollX = maxX;
        runtime.bounceDirX = -1;
      }
    } else {
      runtime.scrollX = (viewportW - runtime.textPixelWidth) / 2;
    }

    if (state.posYMode === 'bounce') {
      runtime.bounceY += 0.0035 * state.speed * runtime.bounceDirY * dt;
      if (runtime.bounceY > 0.82) {
        runtime.bounceY = 0.82;
        runtime.bounceDirY = -1;
      } else if (runtime.bounceY < 0.18) {
        runtime.bounceY = 0.18;
        runtime.bounceDirY = 1;
      }
    }
  };

  const renderLoop = (now: number): void => {
    const dt = Math.min(50, now - lastFrameTime) / 16.667;
    lastFrameTime = now;

    frameCount++;
    if (now - fpsTimer >= 500) {
      const currentFps = Math.round((frameCount * 1000) / (now - fpsTimer));
      statusFps.textContent = `${currentFps} FPS`;
      frameCount = 0;
      fpsTimer = now;
    }

    if (!state.paused) {
      runtime.timeTick += 0.05 * dt;
      updateScroll(dt);
    }

    ctx.save();
    if (state.mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    const isBlinkOff = state.blink && Math.floor(runtime.timeTick * 2.2) % 2 === 1;

    if (state.mode === 'led') {
      ledRenderer.render(
        ctx,
        canvas.width,
        canvas.height,
        state,
        runtime.scrollX,
        runtime.timeTick,
        isBlinkOff
      );
    } else {
      renderWin95Classic(
        ctx,
        canvas.width,
        canvas.height,
        state,
        stars,
        runtime.scrollX,
        runtime.bounceY,
        runtime.timeTick,
        isBlinkOff,
        state.mode === '3d-pipes',
        dt
      );
    }

    ctx.restore();
    requestAnimationFrame(renderLoop);
  };

  window.addEventListener('resize', resizeCanvas);
  controls.syncWithState();
  resizeCanvas();
  resetScrollPosition();
  startTrayClock(trayClock);
  requestAnimationFrame(renderLoop);
}

bootstrap();
