import { getLang, setLang, t } from './i18n.js';
import { store } from './store.js';
import { BOARD_THEMES, applyBoardTheme, getSavedBoardTheme, isSfxEnabled, setSfxEnabled } from './chess/fx.js';

function isPcMode() {
  const params = new URLSearchParams(window.location.search);
  return params.get('pc') === '1' || navigator.userAgent.includes('Electron') || window.innerWidth >= 1024;
}

function getSections() {
  const base = [
    { id: 'analyzer', icon: '♟️', labelKey: 'navAnalyzer', loader: () => import('./sections/analyzer.js') },
    { id: 'play', icon: '🤖', labelKey: 'navPlay', loader: () => import('./sections/play.js') },
    { id: 'puzzles', icon: '🧩', labelKey: 'navPuzzles', loader: () => import('./sections/puzzles.js') },
    { id: 'openings', icon: '📖', labelKey: 'navOpenings', loader: () => import('./sections/openings.js') },
    { id: 'rules', icon: '⚖️', labelKey: 'navRules', loader: () => import('./sections/rules.js') }
  ];

  // On PC/Desktop: remove Clock and replace with PC Lab (Coordinate Trainer, Traps, Immortal Games)
  if (isPcMode()) {
    base.push({ id: 'pclab', icon: '🖥️', labelKey: 'navPcLab', loader: () => import('./sections/pcLab.js') });
  } else {
    base.push({ id: 'clock', icon: '⏱️', labelKey: 'navClock', loader: () => import('./sections/clock.js') });
  }

  base.push({ id: 'history', icon: '🏆', labelKey: 'navHistory', loader: () => import('./sections/history.js') });
  return base;
}

let cleanupActiveSection = null;
let deferredInstallPrompt = null;

function renderNav() {
  const sections = getSections();
  const desktopNav = document.getElementById('desktop-nav');
  const mobileNav = document.getElementById('mobile-nav');
  desktopNav.innerHTML = '';
  mobileNav.innerHTML = '';

  for (const sec of sections) {
    for (const target of [desktopNav, mobileNav]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nav-item${store.activeSection === sec.id ? ' active' : ''}`;
      btn.dataset.section = sec.id;
      btn.innerHTML = `<span class="nav-icon">${sec.icon}</span><span class="nav-label">${t(sec.labelKey)}</span>`;
      btn.addEventListener('click', () => navigate(sec.id));
      target.appendChild(btn);
    }
  }
}

function updateStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  const langBtnLabel = document.getElementById('lang-toggle-label');
  if (langBtnLabel) {
    langBtnLabel.textContent = getLang() === 'ar' ? 'EN' : 'عربي';
  }
  const themeSel = document.getElementById('board-theme-select');
  if (themeSel) {
    const lang = getLang();
    Array.from(themeSel.options).forEach((opt) => {
      const info = BOARD_THEMES[opt.value];
      if (info) opt.textContent = lang === 'ar' ? info.labelAr : info.labelEn;
    });
  }
}

async function navigate(sectionId) {
  const sections = getSections();
  const sec = sections.find((s) => s.id === sectionId) || sections[0];
  store.activeSection = sec.id;
  if (window.location.hash !== `#${sec.id}`) {
    window.history.replaceState(null, '', `#${sec.id}`);
  }
  renderNav();

  const main = document.getElementById('main-content');
  if (typeof cleanupActiveSection === 'function') {
    cleanupActiveSection();
    cleanupActiveSection = null;
  }

  main.innerHTML = `<div class="loading-state">${t('loading')}</div>`;
  try {
    const mod = await sec.loader();
    main.innerHTML = '';
    const maybeCleanup = mod.render(main, { onNavigate: navigate });
    if (typeof maybeCleanup === 'function') {
      cleanupActiveSection = maybeCleanup;
    }
  } catch (err) {
    main.innerHTML = `<div class="card"><p style="color:var(--danger)">Error loading section: ${err?.message || err}</p></div>`;
  }
}

function initUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const fenParam = params.get('fen');
  if (fenParam) {
    store.analyzerFen = fenParam;
    store.analyzerCustomEdited = false;
  }
  const hashId = (window.location.hash || '').replace('#', '');
  const sections = getSections();
  if (sections.some((s) => s.id === hashId)) {
    store.activeSection = hashId;
  }
}

function initPwa() {
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  const installBtn = document.getElementById('install-pwa-btn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn?.classList.remove('hidden');
  });
  installBtn?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.classList.add('hidden');
  });
}

function initThemeAndSfx() {
  const savedTheme = getSavedBoardTheme();
  applyBoardTheme(savedTheme);
  const themeSel = document.getElementById('board-theme-select');
  if (themeSel) {
    themeSel.value = savedTheme;
    themeSel.addEventListener('change', (e) => {
      applyBoardTheme(e.target.value);
    });
  }

  const sfxBtn = document.getElementById('sfx-toggle-btn');
  if (sfxBtn) {
    sfxBtn.textContent = isSfxEnabled() ? '🔊' : '🔇';
    sfxBtn.addEventListener('click', () => {
      const next = !isSfxEnabled();
      setSfxEnabled(next);
      sfxBtn.textContent = next ? '🔊' : '🔇';
    });
  }
}

function boot() {
  setLang(getLang());
  initUrlParams();
  initThemeAndSfx();
  updateStaticI18n();
  initPwa();

  document.getElementById('lang-toggle-btn').addEventListener('click', () => {
    setLang(getLang() === 'ar' ? 'en' : 'ar');
    updateStaticI18n();
    navigate(store.activeSection);
  });

  window.addEventListener('hashchange', () => {
    const hashId = (window.location.hash || '').replace('#', '');
    const sections = getSections();
    if (sections.some((s) => s.id === hashId) && hashId !== store.activeSection) {
      navigate(hashId);
    }
  });

  navigate(store.activeSection);
}

boot();
