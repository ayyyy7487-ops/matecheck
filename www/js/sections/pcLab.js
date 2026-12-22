import { t, getLang } from '../i18n.js';
import { store, START_FEN, showToast } from '../store.js';
import { CHESS_TRAPS, IMMORTAL_GAMES } from '../data/pcLabData.js';
import { renderChessBoard } from '../components/board.js';
import { playChessSfx } from '../chess/fx.js';
import {
  fetchLichessDailyPuzzle,
  fetchChessComDailyPuzzle,
  fetchPlayerRecentGames
} from '../chess/onlineApi.js';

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

      <!-- Lichess & Chess.com Live Hub -->
      <div class="card">
        <div class="card-title"><span>${t('onlineHubTitle')}</span></div>
        <div class="btn-row" style="margin-bottom:12px;">
          <button type="button" id="daily-lichess-btn" class="btn btn-primary btn-sm">${t('dailyLichessBtn')}</button>
          <button type="button" id="daily-chesscom-btn" class="btn btn-gold btn-sm">${t('dailyChessComBtn')}</button>
        </div>
        <div id="daily-status" class="diag-drawer hidden" style="margin-bottom:12px;"></div>

        <div class="form-row">
          <label class="form-label" for="online-username">${t('fetchGamesTitle')}</label>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <select id="online-platform" class="select" style="width:auto;">
              <option value="lichess">Lichess</option>
              <option value="chesscom">Chess.com</option>
            </select>
            <input id="online-username" type="text" class="input" style="flex:1; min-width:140px;" placeholder="${t('usernamePlaceholder')}" />
            <button type="button" id="fetch-games-btn" class="btn btn-outline btn-sm">${t('fetchGamesBtn')}</button>
          </div>
        </div>
        <div id="online-games-list"></div>
      </div>

      <!-- Famous Chess Traps & Immortal Games -->
      <div class="card">
        <div class="card-title"><span>${t('trapsTitle')}</span></div>
        <div id="traps-list"></div>

        <div class="card-title" style="margin-top:14px;"><span>${t('immortalsTitle')}</span></div>
        <div id="immortals-list"></div>
      </div>
    </div>
  `;

  const coordBoard = container.querySelector('#coord-board');
  const targetEl = container.querySelector('#coord-target');
  const statsEl = container.querySelector('#coord-stats');
  const bestEl = container.querySelector('#coord-best');
  const startBtn = container.querySelector('#coord-start');
  const dailyStatus = container.querySelector('#daily-status');
  const gamesList = container.querySelector('#online-games-list');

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

  // Lichess Daily Puzzle
  container.querySelector('#daily-lichess-btn').addEventListener('click', async () => {
    dailyStatus.classList.remove('hidden');
    dailyStatus.textContent = t('loadingOnline');
    try {
      const puz = await fetchLichessDailyPuzzle();
      store.analyzerFen = puz.fen;
      store.analyzerCustomEdited = false;
      if (onNavigate) onNavigate('analyzer');
    } catch {
      dailyStatus.textContent = t('onlineErr');
    }
  });

  // Chess.com Daily Puzzle
  container.querySelector('#daily-chesscom-btn').addEventListener('click', async () => {
    dailyStatus.classList.remove('hidden');
    dailyStatus.textContent = t('loadingOnline');
    try {
      const puz = await fetchChessComDailyPuzzle();
      store.analyzerFen = puz.fen;
      store.analyzerCustomEdited = false;
      if (onNavigate) onNavigate('analyzer');
    } catch {
      dailyStatus.textContent = t('onlineErr');
    }
  });

  // Player Recent Games Importer
  container.querySelector('#fetch-games-btn').addEventListener('click', async () => {
    const platform = container.querySelector('#online-platform').value;
    const username = container.querySelector('#online-username').value.trim();
    if (!username) return;
    gamesList.innerHTML = `<div style="font-size:0.82rem; color:var(--text-secondary);">${t('loadingOnline')}</div>`;
    try {
      const games = await fetchPlayerRecentGames(platform, username);
      if (!games.length) {
        gamesList.innerHTML = `<div style="font-size:0.82rem; color:var(--danger);">${t('onlineErr')}</div>`;
        return;
      }
      gamesList.innerHTML = '';
      for (const g of games) {
        const row = document.createElement('div');
        row.style.padding = '8px 0';
        row.style.borderBottom = '1px solid var(--border-subtle)';
        row.style.display = 'flex';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.style.gap = '8px';
        row.innerHTML = `
          <div style="font-size:0.8rem; min-width:0;">
            <div style="font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${g.white} vs ${g.black}</div>
            <div style="color:var(--text-muted); font-size:0.74rem;">${g.speed}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm analyze-g-btn">${t('analyzeGameBtn')}</button>
        `;
        row.querySelector('.analyze-g-btn').addEventListener('click', () => {
          store.pendingPgn = g.pgn;
          if (onNavigate) onNavigate('analyzer');
        });
        gamesList.appendChild(row);
      }
    } catch {
      gamesList.innerHTML = `<div style="font-size:0.82rem; color:var(--danger);">${t('onlineErr')}</div>`;
    }
  });

  // Traps
  const trapsList = container.querySelector('#traps-list');
  for (const trap of CHESS_TRAPS) {
    const box = document.createElement('div');
    box.style.padding = '8px 0';
    box.style.borderBottom = '1px solid var(--border-subtle)';
    box.innerHTML = `
      <div style="font-weight:700; color:var(--gold);">${trap.name[lang]}</div>
      <div style="font-size:0.78rem; color:var(--text-secondary); margin:3px 0;">${trap.desc[lang]}</div>
      <div class="mono" style="font-size:0.73rem; margin-bottom:6px;">${trap.moves}</div>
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
    box.style.padding = '8px 0';
    box.style.borderBottom = '1px solid var(--border-subtle)';
    box.innerHTML = `
      <div style="font-weight:700; color:var(--accent);">${gm.title[lang]}</div>
      <div style="font-size:0.78rem; color:var(--text-secondary); margin:3px 0 6px;">${gm.desc[lang]}</div>
      <button type="button" class="btn btn-primary btn-sm copy-pgn-btn">${t('analyzeGameBtn')}</button>
    `;
    box.querySelector('.copy-pgn-btn').addEventListener('click', () => {
      store.pendingPgn = gm.pgn;
      if (onNavigate) onNavigate('analyzer');
    });
    immList.appendChild(box);
  }

  renderCoordBoard();

  return () => {
    clearInterval(timerId);
  };
}
