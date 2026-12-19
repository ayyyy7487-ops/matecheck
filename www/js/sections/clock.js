import { t } from '../i18n.js';

function formatClock(ms) {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playBeep(enabled) {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {
    // ignore audio restrictions
  }
}

export function render(container) {
  let baseMs = 5 * 60 * 1000;
  let incMs = 0;
  let whiteMs = baseMs;
  let blackMs = baseMs;
  let activeSide = null; // 'w' | 'b' | null
  let paused = false;
  let moves = 0;
  let soundOn = true;
  let lastTick = null;
  let rafId = null;

  container.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">${t('clockTitle')}</h1>
      <p class="section-desc">${t('clockDesc')}</p>
    </div>

    <div class="card">
      <div class="btn-row" style="margin-bottom:12px">
        <button type="button" class="btn btn-outline btn-sm preset-btn" data-min="3" data-inc="0">3+0</button>
        <button type="button" class="btn btn-primary btn-sm preset-btn" data-min="5" data-inc="0">5+0</button>
        <button type="button" class="btn btn-outline btn-sm preset-btn" data-min="10" data-inc="0">10+0</button>
        <button type="button" id="clk-pause" class="btn btn-ghost btn-sm">${t('pause')}</button>
        <button type="button" id="clk-reset" class="btn btn-ghost btn-sm">${t('resetClock')}</button>
        <button type="button" id="clk-sound" class="btn btn-ghost btn-sm">${t('soundOn')}</button>
        <span id="clk-moves" class="badge badge-info">${t('movesCount')}: 0</span>
      </div>

      <div class="clock-grid">
        <div id="clk-white" class="clock-face">
          <div class="clock-side">${t('white')}</div>
          <div id="clk-white-time" class="clock-time">05:00</div>
        </div>
        <div id="clk-black" class="clock-face">
          <div class="clock-side">${t('black')}</div>
          <div id="clk-black-time" class="clock-time">05:00</div>
        </div>
      </div>

      <div class="btn-row" style="margin-top:14px; align-items:flex-end;">
        <div style="flex:1; min-width:110px;">
          <label class="form-label" for="clk-custom-min">${t('minutes')}</label>
          <input id="clk-custom-min" type="number" min="1" max="180" value="5" class="input" />
        </div>
        <div style="flex:1; min-width:110px;">
          <label class="form-label" for="clk-custom-inc">${t('increment')}</label>
          <input id="clk-custom-inc" type="number" min="0" max="60" value="2" class="input" />
        </div>
        <button type="button" id="clk-apply" class="btn btn-outline btn-sm">${t('applyPreset')}</button>
      </div>
    </div>
  `;

  const whiteFace = container.querySelector('#clk-white');
  const blackFace = container.querySelector('#clk-black');
  const whiteTimeEl = container.querySelector('#clk-white-time');
  const blackTimeEl = container.querySelector('#clk-black-time');
  const movesEl = container.querySelector('#clk-moves');
  const pauseBtn = container.querySelector('#clk-pause');
  const soundBtn = container.querySelector('#clk-sound');

  function updateDisplay() {
    whiteTimeEl.textContent = whiteMs <= 0 ? t('timeUp') : formatClock(whiteMs);
    blackTimeEl.textContent = blackMs <= 0 ? t('timeUp') : formatClock(blackMs);
    whiteFace.classList.toggle('active', activeSide === 'w' && !paused && whiteMs > 0);
    blackFace.classList.toggle('active', activeSide === 'b' && !paused && blackMs > 0);
    whiteFace.classList.toggle('flagged', whiteMs <= 0);
    blackFace.classList.toggle('flagged', blackMs <= 0);
    movesEl.textContent = `${t('movesCount')}: ${moves}`;
    pauseBtn.textContent = paused ? t('resume') : t('pause');
  }

  function tick() {
    if (activeSide && !paused) {
      const now = performance.now();
      if (lastTick !== null) {
        const delta = now - lastTick;
        if (activeSide === 'w') {
          whiteMs = Math.max(0, whiteMs - delta);
          if (whiteMs === 0) activeSide = null;
        } else {
          blackMs = Math.max(0, blackMs - delta);
          if (blackMs === 0) activeSide = null;
        }
      }
      lastTick = now;
      updateDisplay();
    }
    rafId = requestAnimationFrame(tick);
  }

  function pressSide(side) {
    if (whiteMs <= 0 || blackMs <= 0) return;
    if (!activeSide) {
      activeSide = side === 'w' ? 'b' : 'w';
      paused = false;
      lastTick = performance.now();
      playBeep(soundOn);
      updateDisplay();
      return;
    }
    if (paused || activeSide !== side) return;
    if (side === 'w') {
      whiteMs += incMs;
      activeSide = 'b';
    } else {
      blackMs += incMs;
      activeSide = 'w';
      moves++;
    }
    lastTick = performance.now();
    playBeep(soundOn);
    updateDisplay();
  }

  function applyTime(min, inc) {
    baseMs = Math.max(1, min) * 60 * 1000;
    incMs = Math.max(0, inc) * 1000;
    whiteMs = baseMs;
    blackMs = baseMs;
    activeSide = null;
    paused = false;
    moves = 0;
    lastTick = null;
    updateDisplay();
  }

  whiteFace.addEventListener('click', () => pressSide('w'));
  blackFace.addEventListener('click', () => pressSide('b'));

  container.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.preset-btn').forEach((b) => {
        b.classList.remove('btn-primary');
        b.classList.add('btn-outline');
      });
      btn.classList.remove('btn-outline');
      btn.classList.add('btn-primary');
      applyTime(Number(btn.dataset.min), Number(btn.dataset.inc));
    });
  });

  container.querySelector('#clk-apply').addEventListener('click', () => {
    const min = Number(container.querySelector('#clk-custom-min').value) || 5;
    const inc = Number(container.querySelector('#clk-custom-inc').value) || 0;
    applyTime(min, inc);
  });

  pauseBtn.addEventListener('click', () => {
    if (!activeSide) return;
    paused = !paused;
    lastTick = paused ? null : performance.now();
    updateDisplay();
  });

  container.querySelector('#clk-reset').addEventListener('click', () => {
    applyTime(baseMs / 60000, incMs / 1000);
  });

  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? t('soundOn') : t('soundOff');
  });

  updateDisplay();
  rafId = requestAnimationFrame(tick);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
  };
}
