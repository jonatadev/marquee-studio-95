/**
 * Marquee Studio 95 - LED Matrix & Windows 95 Classic Screensaver Engine
 */

(function () {
  // --- DOM Elements ---
  const canvas = document.getElementById('marquee-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const screenContainer = document.getElementById('screen-container');
  const scanlinesEl = document.getElementById('crt-scanlines');
  const mainWindow = document.getElementById('main-window');

  // Inputs
  const inputText = document.getElementById('input-text');
  const btnClearText = document.getElementById('btn-clear-text');
  const modeRadios = document.querySelectorAll('input[name="display-mode"]');
  const ledOptions = document.getElementById('led-specific-options');
  const win95Options = document.getElementById('win95-specific-options');

  const selectDotShape = document.getElementById('select-dot-shape');
  const rangeDotPitch = document.getElementById('range-dot-pitch');
  const valDotPitch = document.getElementById('val-dot-pitch');

  const selectFont = document.getElementById('select-font');
  const selectPosY = document.getElementById('select-pos-y');

  const rangeSpeed = document.getElementById('range-speed');
  const valSpeed = document.getElementById('val-speed');
  const rangeSize = document.getElementById('range-size');
  const valSize = document.getElementById('val-size');
  const selectDirection = document.getElementById('select-direction');

  const chkGlow = document.getElementById('chk-glow');
  const chkBlink = document.getElementById('chk-blink');
  const chkScanlines = document.getElementById('chk-scanlines');
  const chkMirror = document.getElementById('chk-mirror');
  const chkRainbow = document.getElementById('chk-rainbow');

  const colorText = document.getElementById('color-text');
  const hexText = document.getElementById('hex-text');
  const colorBg = document.getElementById('color-bg');
  const hexBg = document.getElementById('hex-bg');

  // Buttons & Status
  const btnPreviewFs = document.getElementById('btn-preview-fs');
  const btnExitFs = document.getElementById('btn-exit-fullscreen');
  const btnPause = document.getElementById('btn-pause');
  const pauseIcon = document.getElementById('pause-icon');
  const pauseText = document.getElementById('pause-text');
  const powerLed = document.getElementById('power-led');
  const btnCopyLink = document.getElementById('btn-copy-link');
  const btnExportPng = document.getElementById('btn-export-png');
  const btnMinimize = document.getElementById('btn-minimize');
  const taskbarAppBtn = document.getElementById('taskbar-app-btn');
  const btnSound = document.getElementById('btn-sound');
  const aboutModal = document.getElementById('about-modal');
  const btnCloseAbout = document.getElementById('btn-close-about');
  const btnOkAbout = document.getElementById('btn-ok-about');

  const statusMessage = document.getElementById('status-message');
  const statusMode = document.getElementById('status-mode');
  const statusFps = document.getElementById('status-fps');
  const trayClock = document.getElementById('tray-clock');

  // Offscreen canvas for sampling text into LED matrix dots
  const offCanvas = document.createElement('canvas');
  const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });

  // --- Application State ---
  const STORAGE_KEY = 'marqueeStudio95.state';

  const defaultState = {
    text: 'MICROSOFT WINDOWS 95 • SUA EMPRESA AQUI ★ BEM-VINDO AO FUTURO!',
    mode: 'led', // 'led' | 'win95' | '3d-pipes'
    dotShape: 'circle',
    dotPitch: 7,
    fontFamily: "'Arial Black', Impact, sans-serif",
    posYMode: 'center',
    speed: 4,
    sizePercent: 65,
    direction: 'left',
    glow: true,
    blink: false,
    scanlines: true,
    mirror: false,
    rainbow: false,
    fgColor: '#ff2a00',
    bgColor: '#080200',
    paused: false,
    soundEnabled: true
  };

  let state = { ...defaultState };
  let audioCtx = null;

  // Animation runtime variables
  let scrollX = 0;
  let bounceDirX = -1;
  let bounceY = 0.5;
  let bounceDirY = 1;
  let timeTick = 0;
  let textPixelWidth = 0;
  let lastFrameTime = performance.now();
  let frameCount = 0;
  let fpsTimer = performance.now();

  // Starfield for Windows 95 3D mode
  const stars = Array.from({ length: 85 }, () => ({
    x: (Math.random() - 0.5) * 2000,
    y: (Math.random() - 0.5) * 1000,
    z: Math.random() * 1000 + 50
  }));

  // --- Initialization ---
  function init() {
    loadFromStorage();
    loadFromUrlParams();
    syncControlsWithState();
    resizeCanvas();
    resetScrollPosition();
    bindEvents();
    updateClock();
    setInterval(updateClock, 15000);
    requestAnimationFrame(renderLoop);
  }

  // --- Retro Sound Effects (Web Audio API) ---
  function playRetroSound(type) {
    if (!state.soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'chime') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(783.99, now + 0.06);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.025);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        osc.start(now);
        osc.stop(now + 0.03);
      }
    } catch (_) {
      // Ignore audio errors when blocked by browser autoplay policy
    }
  }

  function resizeCanvas() {
    const rect = screenContainer.getBoundingClientRect();
    canvas.width = Math.max(300, Math.floor(rect.width));
    canvas.height = Math.max(120, Math.floor(rect.height));
    measureCurrentText();
  }

  function measureCurrentText() {
    const displayStr = getDisplayText();
    if (state.mode === 'led') {
      const gridH = Math.max(12, Math.floor(canvas.height / state.dotPitch));
      const fontSize = Math.max(10, Math.floor(gridH * (state.sizePercent / 100)));
      offCtx.font = `900 ${fontSize}px ${state.fontFamily}`;
      textPixelWidth = Math.ceil(offCtx.measureText(displayStr).width);
    } else {
      const fontSize = Math.max(18, Math.floor(canvas.height * (state.sizePercent / 100)));
      ctx.font = `bold ${fontSize}px ${state.fontFamily}`;
      textPixelWidth = Math.ceil(ctx.measureText(displayStr).width);
    }
  }

  function resetScrollPosition() {
    measureCurrentText();
    if (state.mode === 'led') {
      const gridW = Math.floor(canvas.width / state.dotPitch);
      scrollX = state.direction === 'right' ? -textPixelWidth : gridW;
    } else {
      scrollX = state.direction === 'right' ? -textPixelWidth : canvas.width;
    }
  }

  function getDisplayText() {
    const trimmed = state.text.trim();
    return trimmed.length > 0 ? state.text : 'DIGITE SUA FRASE ACIMA...';
  }

  // --- Color Utilities ---
  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function getUnlitLedColor(bgHex, fgHex) {
    const bg = hexToRgb(bgHex);
    const fg = hexToRgb(fgHex);
    // Subtle physical unlit LED matrix dot tint
    const r = Math.min(255, Math.floor(bg.r * 0.85 + fg.r * 0.08 + 10));
    const g = Math.min(255, Math.floor(bg.g * 0.85 + fg.g * 0.08 + 10));
    const b = Math.min(255, Math.floor(bg.b * 0.85 + fg.b * 0.08 + 10));
    return `rgb(${r}, ${g}, ${b})`;
  }

  // --- Main Render Loop ---
  function renderLoop(now) {
    const dt = Math.min(50, now - lastFrameTime) / 16.667; // Normalized to 60fps
    lastFrameTime = now;

    // FPS Counter
    frameCount++;
    if (now - fpsTimer >= 500) {
      const currentFps = Math.round((frameCount * 1000) / (now - fpsTimer));
      statusFps.textContent = `${currentFps} FPS`;
      frameCount = 0;
      fpsTimer = now;
    }

    if (!state.paused) {
      timeTick += 0.05 * dt;
      updateScroll(dt);
    }

    // Mirror support
    ctx.save();
    if (state.mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    // Blink effect check
    const isBlinkOff = state.blink && Math.floor(timeTick * 2.2) % 2 === 1;

    if (state.mode === 'led') {
      renderLedMatrix(isBlinkOff);
    } else if (state.mode === 'win95') {
      renderWin95Classic(isBlinkOff, false, dt);
    } else if (state.mode === '3d-pipes') {
      renderWin95Classic(isBlinkOff, true, dt);
    }

    ctx.restore();
    requestAnimationFrame(renderLoop);
  }

  function updateScroll(dt) {
    const isLed = state.mode === 'led';
    const viewportW = isLed ? Math.floor(canvas.width / state.dotPitch) : canvas.width;
    // Scale speed appropriately for LED grid coordinates vs canvas pixel coordinates
    const step = isLed
      ? (state.speed * 0.32) * dt
      : (state.speed * 2.2) * dt;

    if (state.direction === 'left') {
      scrollX -= step;
      if (scrollX < -textPixelWidth - 20) {
        scrollX = viewportW + 10;
      }
    } else if (state.direction === 'right') {
      scrollX += step;
      if (scrollX > viewportW + 20) {
        scrollX = -textPixelWidth - 10;
      }
    } else if (state.direction === 'bounce-x') {
      scrollX += step * bounceDirX;
      const minX = Math.min(0, viewportW - textPixelWidth - 10);
      const maxX = Math.max(10, viewportW - textPixelWidth);
      if (scrollX <= minX) {
        scrollX = minX;
        bounceDirX = 1;
      } else if (scrollX >= maxX) {
        scrollX = maxX;
        bounceDirX = -1;
      }
    } else if (state.direction === 'static') {
      scrollX = (viewportW - textPixelWidth) / 2;
    }

    // Vertical bounce for Win95 mode
    if (state.posYMode === 'bounce') {
      bounceY += 0.0035 * state.speed * bounceDirY * dt;
      if (bounceY > 0.82) {
        bounceY = 0.82;
        bounceDirY = -1;
      } else if (bounceY < 0.18) {
        bounceY = 0.18;
        bounceDirY = 1;
      }
    }
  }

  // --- Renderer 1: LED Scroller Matrix (ledscroller.com style) ---
  function renderLedMatrix(isBlinkOff) {
    const pitch = state.dotPitch;
    const cols = Math.max(10, Math.floor(canvas.width / pitch));
    const rows = Math.max(8, Math.floor(canvas.height / pitch));

    if (offCanvas.width !== cols || offCanvas.height !== rows) {
      offCanvas.width = cols;
      offCanvas.height = rows;
    }

    // 1. Render sharp text onto small offscreen grid
    offCtx.fillStyle = '#000000';
    offCtx.fillRect(0, 0, cols, rows);

    if (!isBlinkOff) {
      const fontSize = Math.max(8, Math.floor(rows * (state.sizePercent / 100)));
      offCtx.font = `900 ${fontSize}px ${state.fontFamily}`;
      offCtx.fillStyle = '#ffffff';
      offCtx.textBaseline = 'middle';
      const yCenter = Math.floor(rows / 2) + 1;
      offCtx.fillText(getDisplayText(), Math.round(scrollX), yCenter);
    }

    const imgData = offCtx.getImageData(0, 0, cols, rows).data;

    // 2. Clear main screen with background color
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Offset to center matrix nicely inside canvas
    const offsetX = (canvas.width - cols * pitch) / 2;
    const offsetY = (canvas.height - rows * pitch) / 2;
    const radius = (pitch * 0.41);

    // 3. Draw unlit matrix LEDs in a single fast path
    ctx.fillStyle = getUnlitLedColor(state.bgColor, state.fgColor);
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      const cy = offsetY + r * pitch + pitch / 2;
      for (let c = 0; c < cols; c++) {
        const idx = (r * cols + c) * 4;
        if (imgData[idx] <= 90) {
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
          const idx = (r * cols + c) * 4;
          if (imgData[idx] > 90) {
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
            const idx = (r * cols + c) * 4;
            if (imgData[idx] > 90) {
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
          const idx = (r * cols + c) * 4;
          if (imgData[idx] > 90) {
            const cy = offsetY + r * pitch + pitch / 2;
            drawDotPath(ctx, cx, cy, radius * 1.05, state.dotShape);
          }
        }
        ctx.fill();
      }
    }

    ctx.shadowBlur = 0;
  }

  function drawDotPath(context, cx, cy, r, shape) {
    if (shape === 'square') {
      context.rect(cx - r, cy - r, r * 2, r * 2);
    } else if (shape === 'diamond') {
      context.moveTo(cx, cy - r * 1.15);
      context.lineTo(cx + r * 1.15, cy);
      context.lineTo(cx, cy + r * 1.15);
      context.lineTo(cx - r * 1.15, cy);
      context.closePath();
    } else {
      context.moveTo(cx + r, cy);
      context.arc(cx, cy, r, 0, Math.PI * 2);
    }
  }

  // --- Renderer 2: Windows 95 Classic Marquee & 3D Starfield Wave ---
  function renderWin95Classic(isBlinkOff, is3dMode, dt) {
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw classic Windows 95 Flying Stars background in 3D mode
    if (is3dMode) {
      drawWin95Starfield(dt);
    }

    if (isBlinkOff) return;

    const str = getDisplayText();
    const fontSize = Math.max(20, Math.floor(canvas.height * (state.sizePercent / 100)));
    ctx.font = `bold ${fontSize}px ${state.fontFamily}`;
    ctx.textBaseline = 'middle';

    let baseY = canvas.height / 2;
    if (state.posYMode === 'bounce') {
      baseY = canvas.height * bounceY;
    } else if (state.posYMode === 'wave' && !is3dMode) {
      baseY = canvas.height / 2 + Math.sin(timeTick * 1.5) * (canvas.height * 0.22);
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
        const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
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
    } else {
      // Windows 95 3D Text Wave Mode (Character by Character 3D Extrusion + Sine Wave)
      let cursorX = scrollX;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        const chWidth = ctx.measureText(ch).width;

        if (cursorX + chWidth > -50 && cursorX < canvas.width + 50) {
          const waveY = baseY + Math.sin(timeTick * 2 + i * 0.35) * (canvas.height * 0.16);
          const hue = state.rainbow ? (i * 18 - timeTick * 45) % 360 : 0;

          // 3D Extrusion layers
          ctx.shadowBlur = 0;
          ctx.fillStyle = state.rainbow
            ? `hsl(${hue}, 85%, 22%)`
            : shadeHexColor(state.fgColor, 0.35);

          for (let d = depth * 1.4; d >= 1; d -= 1.5) {
            ctx.fillText(ch, cursorX + d, waveY + d);
          }

          // Front face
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
  }

  function drawWin95Starfield(dt) {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.fillStyle = '#ffffff';

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!state.paused) {
        s.z -= (4 + state.speed * 0.8) * dt;
        if (s.z <= 10) {
          s.z = 1000;
          s.x = (Math.random() - 0.5) * 2000;
          s.y = (Math.random() - 0.5) * 1000;
        }
      }
      const sx = cx + (s.x / s.z) * 400;
      const sy = cy + (s.y / s.z) * 400;
      const size = Math.max(1, (1 - s.z / 1000) * 3.5);
      ctx.fillRect(sx, sy, size, size);
    }
  }

  function shadeHexColor(hex, factor) {
    const { r, g, b } = hexToRgb(hex);
    return `rgb(${Math.floor(r * factor)}, ${Math.floor(g * factor)}, ${Math.floor(b * factor)})`;
  }

  // --- UI Synchronization & Events ---
  function syncControlsWithState() {
    inputText.value = state.text;

    modeRadios.forEach(r => {
      r.checked = r.value === state.mode;
    });
    updateModeSubpanels();

    selectDotShape.value = state.dotShape;
    rangeDotPitch.value = state.dotPitch;
    valDotPitch.textContent = `${state.dotPitch}px`;

    selectFont.value = state.fontFamily;
    selectPosY.value = state.posYMode;

    rangeSpeed.value = state.speed;
    valSpeed.textContent = `${Number(state.speed).toFixed(1)}x`;

    rangeSize.value = state.sizePercent;
    valSize.textContent = `${state.sizePercent}%`;

    selectDirection.value = state.direction;

    chkGlow.checked = state.glow;
    chkBlink.checked = state.blink;
    chkScanlines.checked = state.scanlines;
    chkMirror.checked = state.mirror;
    chkRainbow.checked = state.rainbow;

    colorText.value = state.fgColor;
    hexText.textContent = state.fgColor.toUpperCase();
    colorBg.value = state.bgColor;
    hexBg.textContent = state.bgColor.toUpperCase();

    scanlinesEl.classList.toggle('off', !state.scanlines);
    updateSoundButton();
  }

  function updateSoundButton() {
    btnSound.textContent = state.soundEnabled ? '🔊' : '🔇';
    btnSound.title = state.soundEnabled ? 'Efeitos sonoros: Ligado' : 'Efeitos sonoros: Desligado';
  }

  function updateModeSubpanels() {
    if (state.mode === 'led') {
      ledOptions.classList.remove('hidden');
      win95Options.classList.add('hidden');
      statusMode.textContent = 'Modo: Matriz de LED';
    } else if (state.mode === 'win95') {
      ledOptions.classList.add('hidden');
      win95Options.classList.remove('hidden');
      statusMode.textContent = 'Modo: Clássico Win95';
    } else {
      ledOptions.classList.add('hidden');
      win95Options.classList.remove('hidden');
      statusMode.textContent = 'Modo: Win95 3D + Estrelas';
    }
  }

  function bindEvents() {
    window.addEventListener('resize', resizeCanvas);
    document.addEventListener('fullscreenchange', () => {
      setTimeout(resizeCanvas, 50);
    });

    // Live Text Input
    inputText.addEventListener('input', () => {
      state.text = inputText.value;
      measureCurrentText();
      saveToStorage();
      setStatus('Texto atualizado em tempo real.');
    });

    btnClearText.addEventListener('click', () => {
      playRetroSound('click');
      state.text = '';
      inputText.value = '';
      inputText.focus();
      measureCurrentText();
      saveToStorage();
      setStatus('Campo de texto limpo.');
    });

    // Preset Phrase Chips
    document.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        playRetroSound('click');
        state.text = btn.getAttribute('data-text');
        inputText.value = state.text;
        resetScrollPosition();
        saveToStorage();
        setStatus(`Exemplo carregado: "${state.text}"`);
      });
    });

    // Display Mode Radios
    modeRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        if (radio.checked) {
          playRetroSound('click');
          state.mode = radio.value;
          updateModeSubpanels();
          resetScrollPosition();
          saveToStorage();
          setStatus(`Modo alterado para ${statusMode.textContent}.`);
        }
      });
    });

    // LED Controls
    selectDotShape.addEventListener('change', () => {
      playRetroSound('click');
      state.dotShape = selectDotShape.value;
      saveToStorage();
    });

    rangeDotPitch.addEventListener('input', () => {
      state.dotPitch = parseInt(rangeDotPitch.value, 10);
      valDotPitch.textContent = `${state.dotPitch}px`;
      measureCurrentText();
      saveToStorage();
    });

    // Win95 Font & Position Controls
    selectFont.addEventListener('change', () => {
      playRetroSound('click');
      state.fontFamily = selectFont.value;
      measureCurrentText();
      saveToStorage();
    });

    selectPosY.addEventListener('change', () => {
      playRetroSound('click');
      state.posYMode = selectPosY.value;
      saveToStorage();
    });

    // Speed, Size & Direction
    rangeSpeed.addEventListener('input', () => {
      state.speed = parseFloat(rangeSpeed.value);
      valSpeed.textContent = `${state.speed.toFixed(1)}x`;
      saveToStorage();
    });

    rangeSize.addEventListener('input', () => {
      state.sizePercent = parseInt(rangeSize.value, 10);
      valSize.textContent = `${state.sizePercent}%`;
      measureCurrentText();
      saveToStorage();
    });

    selectDirection.addEventListener('change', () => {
      playRetroSound('click');
      state.direction = selectDirection.value;
      resetScrollPosition();
      saveToStorage();
    });

    // Checkboxes
    chkGlow.addEventListener('change', () => { playRetroSound('click'); state.glow = chkGlow.checked; saveToStorage(); });
    chkBlink.addEventListener('change', () => { playRetroSound('click'); state.blink = chkBlink.checked; saveToStorage(); });
    chkMirror.addEventListener('change', () => { playRetroSound('click'); state.mirror = chkMirror.checked; saveToStorage(); });
    chkRainbow.addEventListener('change', () => { playRetroSound('click'); state.rainbow = chkRainbow.checked; saveToStorage(); });
    chkScanlines.addEventListener('change', () => {
      playRetroSound('click');
      state.scanlines = chkScanlines.checked;
      scanlinesEl.classList.toggle('off', !state.scanlines);
      saveToStorage();
    });

    // Colors
    colorText.addEventListener('input', () => {
      state.fgColor = colorText.value;
      hexText.textContent = state.fgColor.toUpperCase();
      state.rainbow = false;
      chkRainbow.checked = false;
      saveToStorage();
    });

    colorBg.addEventListener('input', () => {
      state.bgColor = colorBg.value;
      hexBg.textContent = state.bgColor.toUpperCase();
      saveToStorage();
    });

    // Theme Swatches
    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        playRetroSound('click');
        state.fgColor = btn.getAttribute('data-fg');
        state.bgColor = btn.getAttribute('data-bg');
        state.rainbow = btn.getAttribute('data-rainbow') === 'true';
        syncControlsWithState();
        saveToStorage();
        setStatus('Tema de cores aplicado.');
      });
    });

    // Pause / Resume
    btnPause.addEventListener('click', togglePause);

    // Fullscreen Screensaver Mode
    btnPreviewFs.addEventListener('click', enterFullscreen);
    screenContainer.addEventListener('dblclick', toggleFullscreen);
    btnExitFs.addEventListener('click', (e) => {
      e.stopPropagation();
      exitFullscreen();
    });

    // Keyboard shortcuts (ESC to exit pseudo-fullscreen/modal, F11 fullscreen, Space to pause when not typing)
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      const isInteractive = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON';

      if (e.key === 'Escape') {
        if (!aboutModal.classList.contains('hidden')) {
          closeAboutModal();
          return;
        }
        if (screenContainer.classList.contains('pseudo-fullscreen')) {
          exitFullscreen();
        }
      } else if (e.key === 'F11') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.code === 'Space' && !isInteractive && aboutModal.classList.contains('hidden')) {
        e.preventDefault();
        togglePause();
      }
    });

    // Share Link & Export PNG
    btnCopyLink.addEventListener('click', copyShareableUrl);
    btnExportPng.addEventListener('click', exportCanvasPng);
    document.getElementById('menu-share').addEventListener('click', copyShareableUrl);
    document.getElementById('menu-fullscreen').addEventListener('click', enterFullscreen);

    // Sound Toggle
    btnSound.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      updateSoundButton();
      saveToStorage();
      if (state.soundEnabled) playRetroSound('chime');
      setStatus(state.soundEnabled ? 'Efeitos sonoros ativados.' : 'Efeitos sonoros desativados.');
    });

    // Menu & Window Buttons
    btnMinimize.addEventListener('click', () => {
      playRetroSound('click');
      setWindowMinimized(true);
    });

    taskbarAppBtn.addEventListener('click', () => {
      playRetroSound('click');
      const isMinimized = mainWindow.classList.contains('minimized');
      setWindowMinimized(!isMinimized);
    });

    document.getElementById('btn-maximize').addEventListener('click', () => {
      playRetroSound('click');
      mainWindow.classList.toggle('maximized');
      setTimeout(resizeCanvas, 160);
    });

    document.getElementById('btn-reset').addEventListener('click', resetToDefaults);
    document.getElementById('start-reset').addEventListener('click', () => {
      resetToDefaults();
      closeStartMenu();
    });

    // Desktop & Start Menu interactions
    document.getElementById('icon-fullscreen').addEventListener('click', enterFullscreen);
    document.getElementById('icon-app').addEventListener('click', () => {
      setWindowMinimized(false);
      inputText.focus();
    });

    const btnStart = document.getElementById('btn-start');
    const startMenu = document.getElementById('start-menu');
    btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      playRetroSound('click');
      startMenu.classList.toggle('hidden');
      btnStart.classList.toggle('active');
    });

    document.addEventListener('click', () => closeStartMenu());

    document.getElementById('start-fs').addEventListener('click', () => {
      closeStartMenu();
      enterFullscreen();
    });
    document.getElementById('start-led').addEventListener('click', () => {
      playRetroSound('click');
      state.mode = 'led';
      syncControlsWithState();
      resetScrollPosition();
      saveToStorage();
      closeStartMenu();
    });
    document.getElementById('start-w95').addEventListener('click', () => {
      playRetroSound('click');
      state.mode = 'win95';
      syncControlsWithState();
      resetScrollPosition();
      saveToStorage();
      closeStartMenu();
    });

    document.getElementById('menu-presets').addEventListener('click', () => {
      playRetroSound('click');
      const samples = [
        'BEM-VINDO À NOSSA EMPRESA • QUALIDADE E TECNOLOGIA ★',
        'WINDOWS 95 MARQUEE • PROTETOR DE TELA CLÁSSICO',
        'PROMOÇÃO RELÂMPAGO • DESCONTOS DE ATÉ 50% HOJE!',
        'PLANTÃO 24 HORAS • ATENDIMENTO EXCLUSIVO ★'
      ];
      state.text = samples[Math.floor(Math.random() * samples.length)];
      inputText.value = state.text;
      resetScrollPosition();
      saveToStorage();
      setStatus('Preset aleatório carregado!');
    });

    document.getElementById('menu-about').addEventListener('click', openAboutModal);
    btnCloseAbout.addEventListener('click', closeAboutModal);
    btnOkAbout.addEventListener('click', closeAboutModal);
    aboutModal.addEventListener('click', (e) => {
      if (e.target === aboutModal) closeAboutModal();
    });
  }

  function closeStartMenu() {
    document.getElementById('start-menu').classList.add('hidden');
    document.getElementById('btn-start').classList.remove('active');
  }

  function setWindowMinimized(minimized) {
    mainWindow.classList.toggle('minimized', minimized);
    taskbarAppBtn.classList.toggle('active', !minimized);
    if (!minimized) {
      setTimeout(resizeCanvas, 30);
    }
  }

  function openAboutModal() {
    playRetroSound('click');
    aboutModal.classList.remove('hidden');
    btnOkAbout.focus();
  }

  function closeAboutModal() {
    playRetroSound('click');
    aboutModal.classList.add('hidden');
  }

  function exportCanvasPng() {
    playRetroSound('chime');
    const link = document.createElement('a');
    link.download = 'marquee-studio-95.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    setStatus('📸 Imagem PNG exportada com sucesso!');
  }

  function togglePause() {
    playRetroSound('click');
    state.paused = !state.paused;
    pauseIcon.textContent = state.paused ? '▶' : '⏸';
    pauseText.textContent = state.paused ? 'Continuar' : 'Pausar';
    powerLed.className = state.paused ? 'power-led paused' : 'power-led on';
    setStatus(state.paused ? 'Animação pausada.' : 'Animação em execução.');
  }

  function enterFullscreen() {
    playRetroSound('chime');
    setWindowMinimized(false);
    if (screenContainer.requestFullscreen) {
      screenContainer.requestFullscreen().catch(() => {
        screenContainer.classList.add('pseudo-fullscreen');
        resizeCanvas();
      });
    } else {
      screenContainer.classList.add('pseudo-fullscreen');
      resizeCanvas();
    }
    setStatus('Modo Protetor de Tela em Tela Cheia ativado.');
  }

  function exitFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    screenContainer.classList.remove('pseudo-fullscreen');
    setTimeout(resizeCanvas, 50);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement || screenContainer.classList.contains('pseudo-fullscreen')) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }

  function resetToDefaults() {
    playRetroSound('chime');
    state = { ...defaultState };
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    syncControlsWithState();
    resetScrollPosition();
    setStatus('Configurações originais restauradas.');
  }

  function saveToStorage() {
    try {
      const { paused, ...persistable } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch (_) {
      // Ignore storage quota or private mode errors
    }
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        state = { ...defaultState, ...saved, paused: false };
      }
    } catch (_) {
      // Ignore malformed storage data
    }
  }

  function setStatus(msg) {
    statusMessage.textContent = msg;
  }

  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    trayClock.textContent = `${hh}:${mm}`;
  }

  // --- URL State Sharing ---
  function copyShareableUrl() {
    playRetroSound('chime');
    const params = new URLSearchParams();
    params.set('t', state.text);
    params.set('m', state.mode);
    params.set('fg', state.fgColor);
    params.set('bg', state.bgColor);
    params.set('sp', state.speed);
    params.set('sz', state.sizePercent);
    params.set('dir', state.direction);
    if (state.rainbow) params.set('rb', '1');
    if (state.dotShape !== defaultState.dotShape) params.set('sh', state.dotShape);
    if (state.dotPitch !== defaultState.dotPitch) params.set('pt', state.dotPitch);
    if (state.fontFamily !== defaultState.fontFamily) params.set('fn', state.fontFamily);
    if (state.posYMode !== defaultState.posYMode) params.set('py', state.posYMode);
    if (!state.glow) params.set('gl', '0');
    if (state.blink) params.set('bl', '1');
    if (!state.scanlines) params.set('sc', '0');
    if (state.mirror) params.set('mr', '1');

    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setStatus('🔗 Link copiado para a área de transferência!');
    }).catch(() => {
      window.history.replaceState({}, '', `?${params.toString()}`);
      setStatus('🔗 URL atualizada na barra de endereços!');
    });
  }

  function isValidHexColor(val) {
    return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
  }

  function loadFromUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const validModes = ['led', 'win95', '3d-pipes'];
    const validDirs = ['left', 'right', 'bounce-x', 'static'];
    const validShapes = ['circle', 'square', 'diamond'];
    const validPosY = ['center', 'bounce', 'wave'];

    if (params.has('t')) state.text = params.get('t').slice(0, 300);
    if (params.has('m') && validModes.includes(params.get('m'))) {
      state.mode = params.get('m');
    }
    if (params.has('fg') && isValidHexColor(params.get('fg'))) {
      state.fgColor = params.get('fg');
    }
    if (params.has('bg') && isValidHexColor(params.get('bg'))) {
      state.bgColor = params.get('bg');
    }
    if (params.has('sp')) {
      const sp = parseFloat(params.get('sp'));
      if (Number.isFinite(sp)) {
        state.speed = Math.min(15, Math.max(0, sp));
      }
    }
    if (params.has('sz')) {
      const sz = parseInt(params.get('sz'), 10);
      if (Number.isFinite(sz)) {
        state.sizePercent = Math.min(95, Math.max(30, sz));
      }
    }
    if (params.has('dir') && validDirs.includes(params.get('dir'))) {
      state.direction = params.get('dir');
    }
    if (params.has('rb')) state.rainbow = params.get('rb') === '1';
    if (params.has('sh') && validShapes.includes(params.get('sh'))) {
      state.dotShape = params.get('sh');
    }
    if (params.has('pt')) {
      const pt = parseInt(params.get('pt'), 10);
      if (Number.isFinite(pt)) {
        state.dotPitch = Math.min(14, Math.max(4, pt));
      }
    }
    if (params.has('fn')) state.fontFamily = params.get('fn');
    if (params.has('py') && validPosY.includes(params.get('py'))) {
      state.posYMode = params.get('py');
    }
    if (params.has('gl')) state.glow = params.get('gl') !== '0';
    if (params.has('bl')) state.blink = params.get('bl') === '1';
    if (params.has('sc')) state.scanlines = params.get('sc') !== '0';
    if (params.has('mr')) state.mirror = params.get('mr') === '1';
  }

  // Start app
  init();
})();
