import { Chess } from '../../vendor/chess.js';
import { t, getLang } from '../i18n.js';
import { store, showToast } from '../store.js';
import { PUZZLES } from '../data/puzzles.js';
import { renderChessBoard } from '../components/board.js';

export function render(container, { onNavigate } = {}) {
  let index = 0;
  let chess = new Chess(PUZZLES[0].fen);
  let selectedSquare = null;
  let legalTargets = [];
  let showHint = false;
  let solvedCurrent = false;

  container.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">${t('puzzlesTitle')}</h1>
      <p class="section-desc">${t('puzzlesDesc')}</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div id="puzzle-board"></div>
        <div class="btn-row" style="margin-top:10px">
          <button type="button" id="puz-prev" class="btn btn-outline btn-sm">${t('prevPuzzle')}</button>
          <button type="button" id="puz-next" class="btn btn-primary btn-sm">${t('nextPuzzle')}</button>
          <button type="button" id="puz-hint" class="btn btn-gold btn-sm">${t('puzzleHint')}</button>
          <button type="button" id="puz-link" class="btn btn-outline btn-sm">${t('copyChallengeLink')}</button>
          <button type="button" id="puz-analyze" class="btn btn-ghost btn-sm">${t('loadIntoAnalyzer')}</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span id="puz-title"></span>
          <span id="puz-acc" class="badge badge-gold"></span>
        </div>
        <p id="puz-turn" style="font-weight:700; margin:6px 0;"></p>
        <p id="puz-feedback" style="margin:8px 0; font-weight:700;"></p>
        <div id="puz-hint-box" class="diag-drawer hidden"></div>
      </div>
    </div>
  `;

  const boardEl = container.querySelector('#puzzle-board');
  const titleEl = container.querySelector('#puz-title');
  const accEl = container.querySelector('#puz-acc');
  const turnEl = container.querySelector('#puz-turn');
  const feedbackEl = container.querySelector('#puz-feedback');
  const hintBox = container.querySelector('#puz-hint-box');

  function loadPuzzle(idx) {
    index = (idx + PUZZLES.length) % PUZZLES.length;
    chess = new Chess(PUZZLES[index].fen);
    selectedSquare = null;
    legalTargets = [];
    showHint = false;
    solvedCurrent = false;
    feedbackEl.textContent = '';
    hintBox.classList.add('hidden');
    updateUI();
  }

  function updateUI() {
    const lang = getLang();
    const puz = PUZZLES[index];
    titleEl.textContent = `${index + 1}/${PUZZLES.length} — ${puz.title[lang]}`;
    const { solved, attempts } = store.puzzleStats;
    const pct = attempts > 0 ? Math.round((solved / attempts) * 100) : 100;
    accEl.textContent = `${t('accuracy')}: ${pct}% (${solved}/${attempts})`;
    turnEl.textContent = chess.turn() === 'w' ? t('whiteToMove') : t('blackToMove');

    if (showHint) {
      hintBox.classList.remove('hidden');
      hintBox.textContent = puz.hint[lang];
    }

    renderChessBoard(boardEl, {
      fen: chess.fen(),
      flipped: puz.fen.split(' ')[1] === 'b',
      selectedSquare,
      legalTargets,
      bestMoveUci: solvedCurrent ? puz.solutionUci : null,
      onSquareClick: handleSquareClick
    });
  }

  function handleSquareClick(sqName) {
    if (solvedCurrent) return;
    const puz = PUZZLES[index];

    if (selectedSquare && legalTargets.includes(sqName)) {
      const uci = `${selectedSquare}${sqName}`;
      store.puzzleStats.attempts++;
      if (uci === puz.solutionUci) {
        chess.move({ from: selectedSquare, to: sqName, promotion: 'q' });
        store.puzzleStats.solved++;
        solvedCurrent = true;
        feedbackEl.style.color = 'var(--accent)';
        feedbackEl.textContent = `${t('solved')} (${puz.solutionSan})`;
      } else {
        feedbackEl.style.color = 'var(--danger)';
        feedbackEl.textContent = t('wrongMove');
      }
      selectedSquare = null;
      legalTargets = [];
      updateUI();
      return;
    }

    const piece = chess.get(sqName);
    if (piece && piece.color === chess.turn()) {
      selectedSquare = sqName;
      legalTargets = chess.moves({ square: sqName, verbose: true }).map((m) => m.to);
    } else {
      selectedSquare = null;
      legalTargets = [];
    }
    updateUI();
  }

  container.querySelector('#puz-prev').addEventListener('click', () => loadPuzzle(index - 1));
  container.querySelector('#puz-next').addEventListener('click', () => loadPuzzle(index + 1));
  container.querySelector('#puz-hint').addEventListener('click', () => {
    showHint = true;
    updateUI();
  });
  container.querySelector('#puz-link').addEventListener('click', async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('fen', PUZZLES[index].fen);
    url.hash = '#analyzer';
    await navigator.clipboard?.writeText(url.toString()).catch(() => {});
    showToast(t('linkCopied'));
  });
  container.querySelector('#puz-analyze').addEventListener('click', () => {
    store.analyzerFen = PUZZLES[index].fen;
    store.analyzerCustomEdited = false;
    if (onNavigate) onNavigate('analyzer');
  });

  loadPuzzle(0);
}
