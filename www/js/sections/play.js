import { Chess } from '../../vendor/chess.js';
import { t } from '../i18n.js';
import { store, START_FEN, showToast } from '../store.js';
import { sharedEngine } from '../chess/stockfishManager.js';
import { renderChessBoard } from '../components/board.js';

const DIFFICULTIES = {
  casual: { depth: 4, skill: 3, movetime: 900 },
  club: { depth: 9, skill: 11, movetime: 1800 },
  strong: { depth: 14, skill: 20, movetime: 3200 }
};

export function render(container) {
  let chess = new Chess(START_FEN);
  let playerSide = 'w';
  let difficulty = 'club';
  let selectedSquare = null;
  let legalTargets = [];
  let engineBusy = false;
  let resigned = false;

  container.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">${t('playTitle')}</h1>
      <p class="section-desc">${t('playDesc')}</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div id="play-board"></div>
        <div class="btn-row" style="margin-top:10px">
          <button type="button" id="play-undo" class="btn btn-outline btn-sm">${t('undoMove')}</button>
          <button type="button" id="play-resign" class="btn btn-danger btn-sm">${t('resign')}</button>
          <button type="button" id="play-new" class="btn btn-primary btn-sm">${t('newGame')}</button>
          <button type="button" id="play-load-analyzer" class="btn btn-ghost btn-sm">${t('loadAnalyzerFen')}</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span id="play-status-badge" class="badge badge-success">${t('yourTurn')}</span>
        </div>

        <div class="form-row">
          <label class="form-label" for="play-side">${t('chooseSide')}</label>
          <select id="play-side" class="select">
            <option value="w">${t('white')}</option>
            <option value="b">${t('black')}</option>
          </select>
        </div>

        <div class="form-row">
          <label class="form-label" for="play-diff">${t('difficulty')}</label>
          <select id="play-diff" class="select">
            <option value="casual">${t('diffCasual')}</option>
            <option value="club" selected>${t('diffClub')}</option>
            <option value="strong">${t('diffStrong')}</option>
          </select>
        </div>

        <div class="form-row">
          <span class="form-label">${t('moveHistory')}</span>
          <div id="play-history" class="move-list"></div>
        </div>
      </div>
    </div>
  `;

  const boardEl = container.querySelector('#play-board');
  const statusBadge = container.querySelector('#play-status-badge');
  const historyEl = container.querySelector('#play-history');

  function updateUI() {
    // Status badge
    statusBadge.className = 'badge ';
    if (resigned) {
      statusBadge.classList.add('badge-danger');
      statusBadge.textContent = t('resignedMsg');
    } else if (chess.isCheckmate()) {
      statusBadge.classList.add('badge-danger');
      statusBadge.textContent = t('verdictCheckmate');
    } else if (chess.isStalemate()) {
      statusBadge.classList.add('badge-gold');
      statusBadge.textContent = t('verdictStalemate');
    } else if (chess.isDraw()) {
      statusBadge.classList.add('badge-gold');
      statusBadge.textContent = t('verdictDraw');
    } else if (engineBusy) {
      statusBadge.classList.add('badge-warning');
      statusBadge.textContent = t('engineTurn');
    } else {
      statusBadge.classList.add('badge-success');
      statusBadge.textContent = chess.turn() === playerSide ? t('yourTurn') : t('engineTurn');
    }

    // Move history
    const moves = chess.history();
    historyEl.innerHTML = '';
    for (let i = 0; i < moves.length; i += 2) {
      const chip = document.createElement('span');
      chip.className = 'move-chip';
      chip.textContent = `${Math.floor(i / 2) + 1}. ${moves[i]}${moves[i + 1] ? ' ' + moves[i + 1] : ''}`;
      historyEl.appendChild(chip);
    }

    renderChessBoard(boardEl, {
      fen: chess.fen(),
      flipped: playerSide === 'b',
      selectedSquare,
      legalTargets,
      onSquareClick: handleSquareClick
    });
  }

  async function maybeEngineMove() {
    if (resigned || chess.isGameOver() || chess.turn() === playerSide) return;
    engineBusy = true;
    updateUI();
    try {
      const cfg = DIFFICULTIES[difficulty] || DIFFICULTIES.club;
      const res = await sharedEngine.analyze(chess.fen(), {
        depth: cfg.depth,
        skillLevel: cfg.skill,
        movetime: cfg.movetime
      });
      if (res.uci && !resigned) {
        const from = res.uci.slice(0, 2);
        const to = res.uci.slice(2, 4);
        const promotion = res.uci.length > 4 ? res.uci[4] : 'q';
        chess.move({ from, to, promotion });
      }
    } catch {
      // Fallback: pick a legal random move if offline
      const moves = chess.moves();
      if (moves.length > 0 && !resigned) {
        chess.move(moves[Math.floor(Math.random() * moves.length)]);
      }
    } finally {
      engineBusy = false;
      updateUI();
    }
  }

  function handleSquareClick(sqName) {
    if (resigned || engineBusy || chess.isGameOver() || chess.turn() !== playerSide) return;

    if (selectedSquare && legalTargets.includes(sqName)) {
      chess.move({ from: selectedSquare, to: sqName, promotion: 'q' });
      selectedSquare = null;
      legalTargets = [];
      updateUI();
      maybeEngineMove();
      return;
    }

    const piece = chess.get(sqName);
    if (piece && piece.color === playerSide) {
      selectedSquare = sqName;
      legalTargets = chess.moves({ square: sqName, verbose: true }).map((m) => m.to);
    } else {
      selectedSquare = null;
      legalTargets = [];
    }
    updateUI();
  }

  container.querySelector('#play-side').addEventListener('change', (e) => {
    playerSide = e.target.value;
    selectedSquare = null;
    legalTargets = [];
    updateUI();
    maybeEngineMove();
  });

  container.querySelector('#play-diff').addEventListener('change', (e) => {
    difficulty = e.target.value;
  });

  container.querySelector('#play-undo').addEventListener('click', () => {
    if (engineBusy) return;
    chess.undo();
    chess.undo();
    resigned = false;
    selectedSquare = null;
    legalTargets = [];
    updateUI();
  });

  container.querySelector('#play-resign').addEventListener('click', () => {
    sharedEngine.stop();
    resigned = true;
    engineBusy = false;
    updateUI();
  });

  container.querySelector('#play-new').addEventListener('click', () => {
    sharedEngine.stop();
    chess = new Chess(START_FEN);
    resigned = false;
    engineBusy = false;
    selectedSquare = null;
    legalTargets = [];
    updateUI();
    maybeEngineMove();
  });

  container.querySelector('#play-load-analyzer').addEventListener('click', () => {
    try {
      chess = new Chess(store.analyzerFen);
      resigned = false;
      engineBusy = false;
      selectedSquare = null;
      legalTargets = [];
      updateUI();
      maybeEngineMove();
    } catch {
      showToast(t('invalidPosition'));
    }
  });

  updateUI();
}
