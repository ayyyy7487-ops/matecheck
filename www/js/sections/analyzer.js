import { Chess } from '../../vendor/chess.js';
import { t, getLang } from '../i18n.js';
import { store, START_FEN, addHistoryItem, showToast } from '../store.js';
import { fenToBoardArray, boardArrayToPlacement, getPieceSvg } from '../chess/pieces.js';
import { validateAndFixFen } from '../chess/fenValidator.js';
import { sharedEngine } from '../chess/stockfishManager.js';
import { renderChessBoard } from '../components/board.js';

const PALETTE = ['K', 'Q', 'R', 'B', 'N', 'P', 'k', 'q', 'r', 'b', 'n', 'p'];
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function squareToCoords(sq) {
  const c = FILES.indexOf(sq[0]);
  const r = 8 - Number(sq[1]);
  return [r, c];
}

function getEvalPercent(scoreType, scoreValue) {
  if (scoreType === 'mate') {
    return scoreValue > 0 ? 96 : 4;
  }
  // Smooth sigmoid mapping centipawns [-800..800] -> [6..94]
  const clamped = Math.max(-1000, Math.min(1000, scoreValue));
  const pct = 50 + 44 * Math.tanh(clamped / 350);
  return Math.round(pct);
}

function formatScore(scoreType, scoreValue) {
  if (scoreType === 'mate') {
    const absM = Math.abs(scoreValue);
    if (absM === 1) return t('mateIn1');
    return t('mateIn', { n: absM });
  }
  const pawns = (scoreValue / 100).toFixed(1);
  return scoreValue > 0 ? `+${pawns}` : `${pawns}`;
}

function explainMove(fen, uci, san, scoreType, scoreValue) {
  const lang = getLang();
  if (!uci || !san) return '';
  const isMate = scoreType === 'mate';
  const isCapture = san.includes('x');
  const isCheck = san.includes('+') || san.includes('#');
  const isCastle = san === 'O-O' || san === 'O-O-O';
  const isPromo = san.includes('=');

  if (lang === 'ar') {
    if (san.includes('#')) return `النقلة ${san} تنهي المباراة فوراً بكش مات حاسم.`;
    if (isMate) return `النقلة ${san} تفرض كش مات إجباري في ${Math.abs(scoreValue)} نقلات.`;
    if (isCastle) return `النقلة ${san} تؤمّن الملك وتفعّل القلعة في اللعب.`;
    if (isPromo) return `النقلة ${san} ترقّي البيدق إلى قطعة قوية وتقلب الموازين.`;
    if (isCapture && isCheck) return `النقلة ${san} تأسر قطعة مع كش ملك وتكسب إيقاعاً قوياً.`;
    if (isCapture) return `النقلة ${san} تكسب قطعة أو تزيل مدافعاً مهماً عن الخصم.`;
    if (isCheck) return `النقلة ${san} تضغط على ملك الخصم بكش مباشر وتقيّد خياراته.`;
    return `النقلة ${san} تحسّن انتشار القطع وتمنح أفضلية تقييمية (${formatScore(scoreType, scoreValue)}).`;
  } else {
    if (san.includes('#')) return `${san} delivers immediate checkmate.`;
    if (isMate) return `${san} forces checkmate in ${Math.abs(scoreValue)} moves.`;
    if (isCastle) return `${san} safeguards the king and activates the rook.`;
    if (isPromo) return `${san} promotes the pawn for a decisive material gain.`;
    if (isCapture && isCheck) return `${san} wins material with check, keeping the initiative.`;
    if (isCapture) return `${san} captures material or removes a key defender.`;
    if (isCheck) return `${san} pressures the enemy king with check, limiting responses.`;
    return `${san} improves piece activity and secures the best evaluation (${formatScore(scoreType, scoreValue)}).`;
  }
}

export function render(container) {
  let flipped = false;
  let editMode = 'move'; // 'move' | 'place' | 'erase'
  let activePiece = 'Q';
  let selectedSquare = null;
  let showDiagnostics = false;
  let explicitCastling = null; // null => auto '-' on custom edit
  let photoUrl = null;
  let engineResult = null;
  let engineStatus = t('engineReady');
  let engineError = null;
  let isAnalyzing = false;

  container.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">${t('analyzerTitle')}</h1>
      <p class="section-desc">${t('analyzerDesc')}</p>
    </div>

    <div class="grid-2">
      <!-- Left: Board + Eval Bar + Editor Controls -->
      <div class="card">
        <div class="board-stage">
          <div class="eval-bar-wrap" aria-label="${t('evaluation')}">
            <div id="eval-black" class="eval-bar-black" style="height:50%"></div>
            <div class="eval-bar-white"></div>
            <span id="eval-label-top" class="eval-bar-label top">0.0</span>
            <span id="eval-label-bottom" class="eval-bar-label bottom"></span>
          </div>
          <div id="analyzer-board" style="flex:1"></div>
        </div>

        <div class="btn-row" style="margin-top:10px">
          <button type="button" class="btn btn-sm ${editMode === 'move' ? 'btn-primary' : 'btn-outline'}" data-mode="move">${t('editModeMove')}</button>
          <button type="button" class="btn btn-sm ${editMode === 'place' ? 'btn-primary' : 'btn-outline'}" data-mode="place">${t('editModePlace')}</button>
          <button type="button" class="btn btn-sm ${editMode === 'erase' ? 'btn-primary' : 'btn-outline'}" data-mode="erase">${t('editModeErase')}</button>
          <button type="button" id="flip-btn" class="btn btn-sm btn-ghost">${t('flipBoard')}</button>
          <button type="button" id="clear-btn" class="btn btn-sm btn-ghost">${t('clearBoard')}</button>
          <button type="button" id="reset-btn" class="btn btn-sm btn-ghost">${t('resetBoard')}</button>
        </div>

        <div id="piece-palette" class="piece-palette"></div>

        <div class="btn-row" style="margin-top:10px; align-items:center;">
          <label class="form-label" style="margin:0">${t('turn')}:</label>
          <button type="button" id="turn-w" class="btn btn-sm">${t('white')}</button>
          <button type="button" id="turn-b" class="btn btn-sm">${t('black')}</button>
        </div>

        <div class="btn-row" style="margin-top:8px; align-items:center;">
          <span class="form-label" style="margin:0">${t('castlingRights')}:</span>
          <label><input type="checkbox" class="castle-chk" value="K" /> K</label>
          <label><input type="checkbox" class="castle-chk" value="Q" /> Q</label>
          <label><input type="checkbox" class="castle-chk" value="k" /> k</label>
          <label><input type="checkbox" class="castle-chk" value="q" /> q</label>
        </div>

        <!-- Photo Upload Reference -->
        <div class="form-row" style="margin-top:12px">
          <label class="form-label" for="photo-upload">${t('uploadPhoto')}</label>
          <input id="photo-upload" type="file" accept="image/*" class="input" />
          <small style="color:var(--text-muted); font-size:0.75rem">${t('photoHint')}</small>
          <img id="photo-preview" class="photo-preview hidden" alt="Board Photo" />
        </div>
      </div>

      <!-- Right: Verdict, Stockfish Engine, Diagnostics, External Links -->
      <div>
        <div class="card">
          <div class="card-title">
            <span id="verdict-badge" class="badge badge-info">${t('verdictPlaying')}</span>
            <span id="engine-meta" class="mono" style="font-size:0.78rem; color:var(--text-secondary)"></span>
          </div>

          <div class="btn-row" style="margin-bottom:12px">
            <button type="button" id="analyze-btn" class="btn btn-primary">${t('analyzeNow')}</button>
            <button type="button" id="stop-btn" class="btn btn-danger hidden">${t('stopAnalysis')}</button>
            <button type="button" id="diag-toggle-btn" class="btn btn-outline btn-sm">${t('toggleDiagnostics')}</button>
          </div>

          <div id="engine-status-text" style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:10px">${engineStatus}</div>
          <div id="engine-error-box" class="diag-drawer invalid hidden"></div>

          <div id="analysis-result" class="hidden" style="padding:10px; background:var(--bg-secondary); border-radius:var(--radius-md); border:1px solid var(--border-subtle);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span><strong>${t('bestMove')}:</strong> <span id="best-move-text" class="mono" style="color:var(--gold); font-weight:800;"></span></span>
              <span><strong>${t('evaluation')}:</strong> <span id="score-text" class="mono" style="color:var(--accent); font-weight:800;"></span></span>
            </div>
            <p id="why-move-text" style="margin:0; font-size:0.84rem; color:var(--text-secondary);"></p>
          </div>

          <div id="diagnostics-drawer" class="diag-drawer hidden"></div>

          <div class="btn-row" style="margin-top:12px">
            <button type="button" id="copy-fen-btn" class="btn btn-outline btn-sm">${t('copyFen')}</button>
            <a id="lichess-link" href="#" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">${t('analyzeLichess')}</a>
            <button type="button" id="chesscom-btn" class="btn btn-outline btn-sm">${t('analyzeChessCom')}</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const boardEl = container.querySelector('#analyzer-board');
  const paletteEl = container.querySelector('#piece-palette');
  const verdictBadge = container.querySelector('#verdict-badge');
  const diagDrawer = container.querySelector('#diagnostics-drawer');
  const analyzeBtn = container.querySelector('#analyze-btn');
  const stopBtn = container.querySelector('#stop-btn');
  const statusText = container.querySelector('#engine-status-text');
  const errorBox = container.querySelector('#engine-error-box');
  const resultBox = container.querySelector('#analysis-result');
  const engineMeta = container.querySelector('#engine-meta');

  function renderPalette() {
    paletteEl.innerHTML = '';
    for (const p of PALETTE) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `palette-btn${editMode === 'place' && activePiece === p ? ' active' : ''}`;
      btn.innerHTML = getPieceSvg(p);
      btn.addEventListener('click', () => {
        activePiece = p;
        editMode = 'place';
        updateModeButtons();
        renderPalette();
      });
      paletteEl.appendChild(btn);
    }
    const eraseBtn = document.createElement('button');
    eraseBtn.type = 'button';
    eraseBtn.className = `palette-btn${editMode === 'erase' ? ' active' : ''}`;
    eraseBtn.textContent = '✕';
    eraseBtn.style.fontWeight = '800';
    eraseBtn.style.color = 'var(--danger)';
    eraseBtn.addEventListener('click', () => {
      editMode = 'erase';
      updateModeButtons();
      renderPalette();
    });
    paletteEl.appendChild(eraseBtn);
  }

  function updateModeButtons() {
    container.querySelectorAll('[data-mode]').forEach((b) => {
      b.classList.toggle('btn-primary', b.dataset.mode === editMode);
      b.classList.toggle('btn-outline', b.dataset.mode !== editMode);
    });
  }

  function updateExternalLinks(fen) {
    const lichess = container.querySelector('#lichess-link');
    lichess.href = `https://lichess.org/analysis/${encodeURIComponent(fen).replaceAll('%2F', '/')}`;
  }

  function syncCastlingCheckboxes(fen) {
    const castlingPart = (fen.split(' ')[2] || '-');
    container.querySelectorAll('.castle-chk').forEach((chk) => {
      chk.checked = castlingPart.includes(chk.value);
    });
  }

  function refreshValidationAndBoard() {
    const validation = validateAndFixFen(store.analyzerFen, {
      isCustomEdit: store.analyzerCustomEdited,
      explicitCastling
    });

    if (validation.valid) {
      store.analyzerFen = validation.fen;
    }

    // Update turn buttons
    const currentTurn = validation.detectedTurn || 'w';
    container.querySelector('#turn-w').className = `btn btn-sm ${currentTurn === 'w' ? 'btn-primary' : 'btn-outline'}`;
    container.querySelector('#turn-b').className = `btn btn-sm ${currentTurn === 'b' ? 'btn-primary' : 'btn-outline'}`;
    syncCastlingCheckboxes(store.analyzerFen);
    updateExternalLinks(store.analyzerFen);

    // Verdict badge
    verdictBadge.className = 'badge ';
    if (!validation.valid) {
      verdictBadge.classList.add('badge-danger');
      verdictBadge.textContent = t('verdictInvalid');
    } else if (validation.verdict === 'checkmate') {
      verdictBadge.classList.add('badge-danger');
      verdictBadge.textContent = t('verdictCheckmate');
    } else if (validation.verdict === 'check') {
      verdictBadge.classList.add('badge-warning');
      verdictBadge.textContent = t('verdictCheck');
    } else if (validation.verdict === 'stalemate') {
      verdictBadge.classList.add('badge-gold');
      verdictBadge.textContent = t('verdictStalemate');
    } else if (validation.verdict === 'draw') {
      verdictBadge.classList.add('badge-gold');
      verdictBadge.textContent = t('verdictDraw');
    } else {
      verdictBadge.classList.add('badge-success');
      verdictBadge.textContent = t('verdictPlaying');
    }

    // Diagnostics drawer (only visible when invalid or toggled)
    const shouldShowDiag = !validation.valid || showDiagnostics;
    diagDrawer.classList.toggle('hidden', !shouldShowDiag);
    diagDrawer.classList.toggle('invalid', !validation.valid);
    diagDrawer.innerHTML = `
      <div><strong>${t('rawFen')}:</strong> <span class="mono">${validation.rawFen}</span></div>
      <div><strong>${t('detectedTurn')}:</strong> ${currentTurn === 'w' ? t('white') : t('black')}</div>
      <div><strong>${t('reason')}:</strong> ${validation.reason}</div>
    `;

    // Find king in check for highlight
    let checkSquare = null;
    if (validation.valid && validation.inCheck) {
      const boardArr = fenToBoardArray(store.analyzerFen);
      const targetKing = currentTurn === 'w' ? 'K' : 'k';
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (boardArr[r][c] === targetKing) {
            checkSquare = `${FILES[c]}${8 - r}`;
          }
        }
      }
    }

    renderChessBoard(boardEl, {
      fen: store.analyzerFen,
      flipped,
      selectedSquare,
      bestMoveUci: engineResult?.uci || null,
      checkSquare,
      draggable: true,
      onSquareClick: handleSquareClick,
      onPieceDrop: handlePieceDrop
    });

    return validation;
  }

  function applyBoardMutation(mutator) {
    const arr = fenToBoardArray(store.analyzerFen);
    mutator(arr);
    const placement = boardArrayToPlacement(arr);
    const parts = store.analyzerFen.split(' ');
    const turn = parts[1] === 'b' ? 'b' : 'w';
    const castling = explicitCastling !== null ? (explicitCastling || '-') : '-';
    store.analyzerCustomEdited = true;
    store.analyzerFen = `${placement} ${turn} ${castling} - 0 1`;
    engineResult = null;
    resultBox.classList.add('hidden');
    refreshValidationAndBoard();
  }

  function handlePieceDrop(fromSq, toSq) {
    const [fr, fc] = squareToCoords(fromSq);
    const [tr, tc] = squareToCoords(toSq);
    applyBoardMutation((arr) => {
      const p = arr[fr][fc];
      if (!p) return;
      arr[tr][tc] = p;
      arr[fr][fc] = null;
    });
    selectedSquare = null;
  }

  function handleSquareClick(sqName, piece) {
    const [r, c] = squareToCoords(sqName);
    if (editMode === 'erase') {
      applyBoardMutation((arr) => { arr[r][c] = null; });
      return;
    }
    if (editMode === 'place') {
      applyBoardMutation((arr) => { arr[r][c] = activePiece; });
      return;
    }
    // Move mode
    if (!selectedSquare) {
      if (piece) {
        selectedSquare = sqName;
        refreshValidationAndBoard();
      }
    } else if (selectedSquare === sqName) {
      selectedSquare = null;
      refreshValidationAndBoard();
    } else {
      const from = selectedSquare;
      selectedSquare = null;
      handlePieceDrop(from, sqName);
    }
  }

  async function runEngineAnalysis() {
    const validation = refreshValidationAndBoard();
    if (!validation.valid) {
      showToast(validation.reason);
      return;
    }
    if (validation.isCheckmate || validation.isStalemate) {
      const scoreType = validation.isCheckmate ? 'mate' : 'cp';
      const scoreValue = validation.isCheckmate ? (validation.detectedTurn === 'w' ? -1 : 1) : 0;
      const pct = getEvalPercent(scoreType, scoreValue);
      container.querySelector('#eval-black').style.height = `${100 - pct}%`;
      container.querySelector('#eval-label-top').textContent = validation.isCheckmate ? 'M0' : '0.0';
      return;
    }

    isAnalyzing = true;
    errorBox.classList.add('hidden');
    analyzeBtn.disabled = true;
    stopBtn.classList.remove('hidden');
    statusText.textContent = t('engineThinking');

    try {
      const res = await sharedEngine.analyze(validation.fen, {
        depth: 13,
        movetime: 4500,
        onInfo: (info) => {
          engineMeta.textContent = `${t('depth')} ${info.depth} • ${info.nps} ${t('nps')}`;
          const pct = getEvalPercent(info.scoreType, info.scoreValue);
          container.querySelector('#eval-black').style.height = `${100 - pct}%`;
          container.querySelector('#eval-label-top').textContent = formatScore(info.scoreType, info.scoreValue);
        }
      });

      engineResult = res;
      const scoreFormatted = formatScore(res.scoreType, res.scoreValue);
      const explanation = explainMove(validation.fen, res.uci, res.san, res.scoreType, res.scoreValue);

      container.querySelector('#best-move-text').textContent = res.san ? `${res.san} (${res.uci})` : '-';
      container.querySelector('#score-text').textContent = scoreFormatted;
      container.querySelector('#why-move-text').textContent = explanation;
      resultBox.classList.remove('hidden');
      statusText.textContent = t('engineReady');
      analyzeBtn.textContent = t('reanalyze');

      store.lastAnalysis = {
        fen: validation.fen,
        verdict: validation.verdict,
        bestMoveSan: res.san,
        bestMoveUci: res.uci,
        score: scoreFormatted,
        explanation
      };
      addHistoryItem(store.lastAnalysis);
      refreshValidationAndBoard();
    } catch (err) {
      errorBox.classList.remove('hidden');
      errorBox.textContent = err?.message === 'ENGINE_TIMEOUT' ? t('engineTimeout') : t('engineFallback');
      statusText.textContent = '';
    } finally {
      isAnalyzing = false;
      analyzeBtn.disabled = false;
      stopBtn.classList.add('hidden');
    }
  }

  // Event listeners
  container.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editMode = btn.dataset.mode;
      selectedSquare = null;
      updateModeButtons();
      renderPalette();
    });
  });

  container.querySelector('#flip-btn').addEventListener('click', () => {
    flipped = !flipped;
    refreshValidationAndBoard();
  });

  container.querySelector('#clear-btn').addEventListener('click', () => {
    explicitCastling = '-';
    store.analyzerCustomEdited = true;
    store.analyzerFen = '8/8/8/8/8/8/8/8 w - - 0 1';
    engineResult = null;
    resultBox.classList.add('hidden');
    refreshValidationAndBoard();
  });

  container.querySelector('#reset-btn').addEventListener('click', () => {
    explicitCastling = null;
    store.analyzerCustomEdited = false;
    store.analyzerFen = START_FEN;
    engineResult = null;
    resultBox.classList.add('hidden');
    refreshValidationAndBoard();
  });

  container.querySelector('#turn-w').addEventListener('click', () => {
    const parts = store.analyzerFen.split(' ');
    parts[1] = 'w';
    store.analyzerFen = parts.join(' ');
    refreshValidationAndBoard();
  });

  container.querySelector('#turn-b').addEventListener('click', () => {
    const parts = store.analyzerFen.split(' ');
    parts[1] = 'b';
    store.analyzerFen = parts.join(' ');
    refreshValidationAndBoard();
  });

  container.querySelectorAll('.castle-chk').forEach((chk) => {
    chk.addEventListener('change', () => {
      const checked = Array.from(container.querySelectorAll('.castle-chk'))
        .filter((c) => c.checked)
        .map((c) => c.value)
        .join('');
      explicitCastling = checked || '-';
      const parts = store.analyzerFen.split(' ');
      parts[2] = explicitCastling;
      store.analyzerFen = parts.join(' ');
      refreshValidationAndBoard();
    });
  });

  container.querySelector('#photo-upload').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    const img = container.querySelector('#photo-preview');
    img.src = photoUrl;
    img.classList.remove('hidden');
    // Default castling rights to '-' on photo workflow
    explicitCastling = '-';
    store.analyzerCustomEdited = true;
    const parts = store.analyzerFen.split(' ');
    parts[2] = '-';
    store.analyzerFen = parts.join(' ');
    refreshValidationAndBoard();
  });

  analyzeBtn.addEventListener('click', runEngineAnalysis);
  stopBtn.addEventListener('click', () => {
    sharedEngine.stop();
    isAnalyzing = false;
    analyzeBtn.disabled = false;
    stopBtn.classList.add('hidden');
    statusText.textContent = t('engineReady');
  });

  container.querySelector('#diag-toggle-btn').addEventListener('click', () => {
    showDiagnostics = !showDiagnostics;
    refreshValidationAndBoard();
  });

  container.querySelector('#copy-fen-btn').addEventListener('click', async () => {
    await navigator.clipboard?.writeText(store.analyzerFen).catch(() => {});
    showToast(t('fenCopied'));
  });

  container.querySelector('#chesscom-btn').addEventListener('click', async () => {
    await navigator.clipboard?.writeText(store.analyzerFen).catch(() => {});
    showToast(t('chessComCopied'));
    window.open('https://www.chess.com/analysis', '_blank', 'noopener,noreferrer');
  });

  renderPalette();
  refreshValidationAndBoard();
}
