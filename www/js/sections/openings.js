import { t, getLang } from '../i18n.js';
import { store } from '../store.js';
import { OPENINGS } from '../data/openings.js';
import { renderChessBoard } from '../components/board.js';

export function render(container, { onNavigate } = {}) {
  const lang = getLang();

  container.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">${t('openingsTitle')}</h1>
      <p class="section-desc">${t('openingsDesc')}</p>
    </div>
    <div id="openings-grid" class="grid-2"></div>
  `;

  const grid = container.querySelector('#openings-grid');

  for (const op of OPENINGS) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-title">
        <span>${op.name[lang]}</span>
        <span class="badge badge-gold mono">${op.eco}</span>
      </div>
      <div style="display:flex; gap:12px; align-items:flex-start; flex-wrap:wrap;">
        <div class="op-board" style="width:160px; flex-shrink:0;"></div>
        <div style="flex:1; min-width:160px;">
          <p style="margin:0 0 8px; font-size:0.84rem; color:var(--text-secondary);">${op.summary[lang]}</p>
          <div style="font-size:0.8rem; margin-bottom:10px;">
            <strong>${t('keyMoves')}:</strong> <span class="mono">${op.moves}</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm load-op-btn">${t('loadIntoAnalyzer')}</button>
        </div>
      </div>
    `;
    renderChessBoard(card.querySelector('.op-board'), { fen: op.fen, mini: true });
    card.querySelector('.load-op-btn').addEventListener('click', () => {
      store.analyzerFen = op.fen;
      store.analyzerCustomEdited = false;
      if (onNavigate) onNavigate('analyzer');
    });
    grid.appendChild(card);
  }
}
