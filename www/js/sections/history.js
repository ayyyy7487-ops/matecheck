import { t } from '../i18n.js';
import { store, getHistory, clearHistoryItems, showToast } from '../store.js';
import { fenToBoardArray, UNICODE_PIECES } from '../chess/pieces.js';
import { renderChessBoard } from '../components/board.js';

function verdictLabel(verdict) {
  const map = {
    checkmate: 'verdictCheckmate',
    check: 'verdictCheck',
    stalemate: 'verdictStalemate',
    draw: 'verdictDraw',
    playing: 'verdictPlaying'
  };
  return t(map[verdict] || 'verdictPlaying');
}

function generateSharePng(item) {
  const scale = 2; // High-DPI
  const width = 540;
  const height = 700;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#0b1411';
  ctx.fillRect(0, 0, width, height);

  // Header badge
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('MateCheck', 28, 44);
  ctx.fillStyle = '#f5c451';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(verdictLabel(item.verdict), 28, 72);

  // Board snapshot
  const boardSize = 440;
  const ox = 50;
  const oy = 96;
  const sq = boardSize / 8;
  const boardArr = fenToBoardArray(item.fen);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#e8e2d0' : '#4f7a65';
      ctx.fillRect(ox + c * sq, oy + r * sq, sq, sq);
      const p = boardArr[r][c];
      if (p) {
        ctx.fillStyle = p === p.toUpperCase() ? '#ffffff' : '#111827';
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.5;
        ctx.font = `${Math.round(sq * 0.72)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const glyph = UNICODE_PIECES[p] || p;
        if (p === p.toUpperCase()) {
          ctx.strokeText(glyph, ox + c * sq + sq / 2, oy + r * sq + sq / 2 + 2);
        }
        ctx.fillText(glyph, ox + c * sq + sq / 2, oy + r * sq + sq / 2 + 2);
      }
    }
  }

  // Footer info
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f3f7f5';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(`${t('bestMove')}: ${item.bestMoveSan || '-'}  (${item.score || '0.0'})`, 28, 578);

  ctx.fillStyle = '#a8bfb6';
  ctx.font = '14px system-ui, sans-serif';
  const expl = (item.explanation || '').slice(0, 95);
  ctx.fillText(expl, 28, 614);

  ctx.fillStyle = '#728c82';
  ctx.font = '12px monospace';
  ctx.fillText(item.fen.slice(0, 62), 28, 656);

  return canvas;
}

export function render(container, { onNavigate } = {}) {
  let filter = 'all';
  let currentShareCanvas = null;

  container.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">${t('historyTitle')}</h1>
      <p class="section-desc">${t('historyDesc')}</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">
          <div class="btn-row">
            <button type="button" class="btn btn-sm btn-primary filter-btn" data-filter="all">${t('filterAll')}</button>
            <button type="button" class="btn btn-sm btn-outline filter-btn" data-filter="checkmate">${t('verdictCheckmate')}</button>
            <button type="button" class="btn btn-sm btn-outline filter-btn" data-filter="check">${t('verdictCheck')}</button>
            <button type="button" class="btn btn-sm btn-outline filter-btn" data-filter="playing">${t('verdictPlaying')}</button>
          </div>
          <button type="button" id="clear-history-btn" class="btn btn-danger btn-sm">${t('clearHistory')}</button>
        </div>
        <div id="history-list"></div>
      </div>

      <div class="card">
        <div class="card-title"><span>${t('generateShareCard')}</span></div>
        <div class="btn-row" style="margin-bottom:10px">
          <button type="button" id="gen-card-btn" class="btn btn-gold btn-sm">${t('generateShareCard')}</button>
          <button type="button" id="share-card-btn" class="btn btn-primary btn-sm hidden">${t('shareCardBtn')}</button>
          <button type="button" id="download-card-btn" class="btn btn-outline btn-sm hidden">${t('downloadCardBtn')}</button>
        </div>
        <img id="share-card-img" class="share-preview hidden" alt="MateCheck Share Card" />
      </div>
    </div>
  `;

  const listEl = container.querySelector('#history-list');
  const shareImg = container.querySelector('#share-card-img');
  const shareBtn = container.querySelector('#share-card-btn');
  const downloadBtn = container.querySelector('#download-card-btn');

  function renderList() {
    const items = getHistory().filter((it) => filter === 'all' || it.verdict === filter);
    listEl.innerHTML = '';

    if (items.length === 0) {
      listEl.innerHTML = `<p style="color:var(--text-secondary); font-size:0.86rem;">${t('noHistory')}</p>`;
      return;
    }

    for (const item of items) {
      const row = document.createElement('div');
      row.style.padding = '10px 0';
      row.style.borderBottom = '1px solid var(--border-subtle)';
      row.style.display = 'flex';
      row.style.gap = '10px';
      row.style.alignItems = 'center';

      const miniWrap = document.createElement('div');
      miniWrap.style.width = '78px';
      miniWrap.style.flexShrink = '0';
      renderChessBoard(miniWrap, { fen: item.fen, mini: true });

      const info = document.createElement('div');
      info.style.flex = '1';
      info.style.minWidth = '0';
      info.innerHTML = `
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:4px;">
          <span class="badge badge-info">${verdictLabel(item.verdict)}</span>
          <span class="mono" style="font-size:0.78rem; color:var(--gold);">${item.bestMoveSan || ''} (${item.score || ''})</span>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-outline btn-sm reload-btn">${t('reloadAnalyzer')}</button>
          <a href="https://lichess.org/analysis/${encodeURIComponent(item.fen).replaceAll('%2F', '/')}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">${t('openLichess')}</a>
          <button type="button" class="btn btn-ghost btn-sm copy-link-btn">${t('copyChallengeLink')}</button>
        </div>
      `;

      info.querySelector('.reload-btn').addEventListener('click', () => {
        store.analyzerFen = item.fen;
        store.analyzerCustomEdited = false;
        if (onNavigate) onNavigate('analyzer');
      });

      info.querySelector('.copy-link-btn').addEventListener('click', async () => {
        const url = new URL(window.location.href);
        url.searchParams.set('fen', item.fen);
        url.hash = '#analyzer';
        await navigator.clipboard?.writeText(url.toString()).catch(() => {});
        showToast(t('linkCopied'));
      });

      row.appendChild(miniWrap);
      row.appendChild(info);
      listEl.appendChild(row);
    }
  }

  function buildShareCard() {
    const item = store.lastAnalysis || getHistory()[0];
    if (!item) {
      showToast(t('noHistory'));
      return;
    }
    currentShareCanvas = generateSharePng(item);
    shareImg.src = currentShareCanvas.toDataURL('image/png');
    shareImg.classList.remove('hidden');
    shareBtn.classList.remove('hidden');
    downloadBtn.classList.remove('hidden');
    showToast(t('shareCardGenerated'));
  }

  container.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      filter = btn.dataset.filter;
      container.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.toggle('btn-primary', b.dataset.filter === filter);
        b.classList.toggle('btn-outline', b.dataset.filter !== filter);
      });
      renderList();
    });
  });

  container.querySelector('#clear-history-btn').addEventListener('click', () => {
    clearHistoryItems();
    renderList();
  });

  container.querySelector('#gen-card-btn').addEventListener('click', buildShareCard);

  downloadBtn.addEventListener('click', () => {
    if (!currentShareCanvas) return;
    const a = document.createElement('a');
    a.href = currentShareCanvas.toDataURL('image/png');
    a.download = `matecheck-${Date.now()}.png`;
    a.click();
  });

  shareBtn.addEventListener('click', async () => {
    if (!currentShareCanvas) return;
    currentShareCanvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'matecheck-analysis.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            title: 'MateCheck',
            text: 'MateCheck Chess Analysis',
            files: [file]
          });
          return;
        } catch {
          // fallback to download
        }
      }
      downloadBtn.click();
    }, 'image/png');
  });

  renderList();
}
