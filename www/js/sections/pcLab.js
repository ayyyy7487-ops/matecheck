import { t, getLang } from '../i18n.js';
import { store, START_FEN, showToast } from '../store.js';
import { CHESS_TRAPS, IMMORTAL_GAMES } from '../data/pcLabData.js';
import { renderChessBoard } from '../components/board.js';
import { playChessSfx } from '../chess/fx.js';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function randomSquare() {
  return `${FILES[Math.floor(Math.random() * 8)]}${Math.floor(Math.random() * 8) + 1}`;
}

export function render(container, { onNavigate } = {}) {
  const lang = getLang();
  let targetSq = randomSquare();
  let score = 0;
  let bestScore = Number(localStorage.getItem('matecheck_coord_best') || 0);
  let timeLeft = 30;
  let running = false;
  let timerId = null;

  container.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">${t('pcLabTitle')}</h1>
      <p class="section-desc">${t('pcLabDesc')}</p>
    </div>

    <div class="grid-pro">
      <!-- Coordinate Trainer -->
      <div class="card">
        <div class="card-title">
          <span>${t('coordTrainerTitle')}</span>
          <span id="coord-best" class="badge badge-gold">${t('bestScore')}: ${bestScore}</span>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <span style="font-size:1.4rem; font-weight:800; color:var(--accent);" id="coord-target">${running ? targetSq : '--'}</span>
          <span class="mono" id="coord-stats">${t('scoreLabel')}: 0 • ${timeLeft}s</span>
          <button type="button" id="coord-start" class="btn btn-primary btn-sm">${t('startDrill')}</button>
        </div>
        <div id="coord-board"></div>
      </div>

      <!-- Famous Chess Traps -->
      <div class="card">
        <div class="card-title"><span>${t('trapsTitle')}</span></div>
        <div id="traps-list"></div>
      </div>

      <!-- Immortal Games -->
      <div class="card">
        <div class="card-title"><span>${t('immortalsTitle')}</span></div>
        <div id="immortals-list"></div>
      </div>
    </div>
  `;

  const coordBoard = container.querySelector('#coord-board');
  const targetEl = container.querySelector('#coord-target');
  const statsEl = container.querySelector('#coord-stats');
  const bestEl = container.querySelector('#coord-best');
  const startBtn = container.querySelector('#coord-start');

  function updateCoordUI() {
    targetEl.textContent = running ? targetSq : '--';
    statsEl.textContent = `${t('scoreLabel')}: ${score} • ${timeLeft}s`;
    bestEl.textContent = `${t('bestScore')}: ${bestScore}`;
  }

  function renderCoordBoard(highlightSq = null) {
    renderChessBoard(coordBoard, {
      fen: START_FEN,
      highlightSquares: highlightSq ? [highlightSq] : [],
      onSquareClick: (sq) => {
        if (!running) return;
        if (sq === targetSq) {
          score++;
          playChessSfx('move');
          if (score > bestScore) {
            bestScore = score;
            localStorage.setItem('matecheck_coord_best', String(bestScore));
          }
          targetSq = randomSquare();
          updateCoordUI();
          renderCoordBoard(sq);
        } else {
          playChessSfx('capture');
        }
      }
    });
  }

  startBtn.addEventListener('click', () => {
    clearInterval(timerId);
    score = 0;
    timeLeft = 30;
    running = true;
    targetSq = randomSquare();
    updateCoordUI();
    renderCoordBoard();
    timerId = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(timerId);
        running = false;
        showToast(`${t('coordDone')} (${score})`);
      }
      updateCoordUI();
    }, 1000);
  });

  // Traps
  const trapsList = container.querySelector('#traps-list');
  for (const trap of CHESS_TRAPS) {
    const box = document.createElement('div');
    box.style.padding = '10px 0';
    box.style.borderBottom = '1px solid var(--border-subtle)';
    box.innerHTML = `
      <div style="font-weight:700; color:var(--gold);">${trap.name[lang]}</div>
      <div style="font-size:0.8rem; color:var(--text-secondary); margin:4px 0;">${trap.desc[lang]}</div>
      <div class="mono" style="font-size:0.75rem; margin-bottom:6px;">${trap.moves}</div>
      <button type="button" class="btn btn-outline btn-sm load-trap-btn">${t('loadIntoAnalyzer')}</button>
    `;
    box.querySelector('.load-trap-btn').addEventListener('click', () => {
      store.analyzerFen = trap.fen;
      store.analyzerCustomEdited = false;
      if (onNavigate) onNavigate('analyzer');
    });
    trapsList.appendChild(box);
  }

  // Immortal Games
  const immList = container.querySelector('#immortals-list');
  for (const gm of IMMORTAL_GAMES) {
    const box = document.createElement('div');
    box.style.padding = '10px 0';
    box.style.borderBottom = '1px solid var(--border-subtle)';
    box.innerHTML = `
      <div style="font-weight:700; color:var(--accent);">${gm.title[lang]}</div>
      <div style="font-size:0.8rem; color:var(--text-secondary); margin:4px 0 8px;">${gm.desc[lang]}</div>
      <button type="button" class="btn btn-primary btn-sm copy-pgn-btn">${t('copyPgnGoAnalyzer')}</button>
    `;
    box.querySelector('.copy-pgn-btn').addEventListener('click', async () => {
      await navigator.clipboard?.writeText(gm.pgn).catch(() => {});
      showToast(t('pgnCopied'));
      if (onNavigate) onNavigate('analyzer');
    });
    immList.appendChild(box);
  }

  renderCoordBoard();

  return () => {
    clearInterval(timerId);
  };
}
