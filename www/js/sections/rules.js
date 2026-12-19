import { t, getLang } from '../i18n.js';
import { store } from '../store.js';
import { RULES_DATA, COMMON_ERRORS } from '../data/rules.js';
import { renderChessBoard } from '../components/board.js';

export function render(container, { onNavigate } = {}) {
  const lang = getLang();

  container.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">${t('rulesTitle')}</h1>
      <p class="section-desc">${t('rulesDesc')}</p>
    </div>
    <div id="rules-list" class="grid-2"></div>

    <div class="card" style="margin-top:16px">
      <h2 class="card-title">${t('commonErrorsTitle')}</h2>
      <div id="errors-list"></div>
    </div>
  `;

  const rulesList = container.querySelector('#rules-list');
  for (const rule of RULES_DATA) {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-title"><span>${rule.title[lang]}</span></div>
      <div style="display:flex; gap:12px; align-items:flex-start; flex-wrap:wrap;">
        <div class="rule-board" style="width:160px; flex-shrink:0;"></div>
        <div style="flex:1; min-width:160px;">
          <p style="margin:0 0 10px; font-size:0.84rem; color:var(--text-secondary);">${rule.summary[lang]}</p>
          <button type="button" class="btn btn-outline btn-sm load-rule-btn">${t('loadIntoAnalyzer')}</button>
        </div>
      </div>
    `;
    renderChessBoard(card.querySelector('.rule-board'), {
      fen: rule.fen,
      mini: true,
      highlightSquares: rule.highlight
    });
    card.querySelector('.load-rule-btn').addEventListener('click', () => {
      store.analyzerFen = rule.fen;
      store.analyzerCustomEdited = false;
      if (onNavigate) onNavigate('analyzer');
    });
    rulesList.appendChild(card);
  }

  const errorsList = container.querySelector('#errors-list');
  for (const err of COMMON_ERRORS) {
    const item = document.createElement('div');
    item.style.padding = '8px 0';
    item.style.borderBottom = '1px solid var(--border-subtle)';
    item.innerHTML = `
      <div style="font-weight:700; font-size:0.88rem; color:var(--gold);">${err.title[lang]}</div>
      <div style="font-size:0.83rem; color:var(--text-secondary);">${err.desc[lang]}</div>
    `;
    errorsList.appendChild(item);
  }
}
