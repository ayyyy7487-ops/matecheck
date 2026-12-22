// Board Themes & WebAudio Chess Sound Effects

export const BOARD_THEMES = {
  emerald: { light: '#e8e2d0', dark: '#4f7a65', labelAr: 'زمردي', labelEn: 'Emerald' },
  wood: { light: '#f0d9b5', dark: '#b58863', labelAr: 'خشبي', labelEn: 'Wood' },
  ice: { light: '#dee3e6', dark: '#5d8aa8', labelAr: 'أزرق', labelEn: 'Ice' },
  slate: { light: '#cbd5e1', dark: '#475569', labelAr: 'داكن', labelEn: 'Slate' }
};

let soundEnabled = localStorage.getItem('matecheck_sfx') !== '0';

export function isSfxEnabled() {
  return soundEnabled;
}

export function setSfxEnabled(val) {
  soundEnabled = Boolean(val);
  localStorage.setItem('matecheck_sfx', soundEnabled ? '1' : '0');
}

export function applyBoardTheme(themeKey) {
  const theme = BOARD_THEMES[themeKey] || BOARD_THEMES.emerald;
  localStorage.setItem('matecheck_board_theme', themeKey);
  document.documentElement.style.setProperty('--sq-light', theme.light);
  document.documentElement.style.setProperty('--sq-dark', theme.dark);
}

export function getSavedBoardTheme() {
  return localStorage.getItem('matecheck_board_theme') || 'emerald';
}

export function playChessSfx(type = 'move') {
  if (!soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'capture') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'check') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    }
  } catch {
    // ignore WebAudio restrictions
  }
}
