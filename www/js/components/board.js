import { fenToBoardArray, getPieceSvg } from '../chess/pieces.js';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

/**
 * Renders an interactive 8x8 chessboard into `container`.
 */
export function renderChessBoard(container, options = {}) {
  const {
    fen,
    flipped = false,
    mini = false,
    selectedSquare = null,
    legalTargets = [],
    highlightSquares = [],
    bestMoveUci = null,
    checkSquare = null,
    draggable = false,
    onSquareClick = null,
    onPieceDrop = null
  } = options;

  const boardArr = fenToBoardArray(fen);
  const bestFrom = bestMoveUci && bestMoveUci.length >= 4 ? bestMoveUci.slice(0, 2) : null;
  const bestTo = bestMoveUci && bestMoveUci.length >= 4 ? bestMoveUci.slice(2, 4) : null;
  const legalSet = new Set(legalTargets);
  const highlightSet = new Set(highlightSquares);

  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = `chess-board${mini ? ' mini' : ''}`;

  let dragFromSquare = null;

  for (let visualRow = 0; visualRow < 8; visualRow++) {
    for (let visualCol = 0; visualCol < 8; visualCol++) {
      const r = flipped ? 7 - visualRow : visualRow;
      const c = flipped ? 7 - visualCol : visualCol;
      const sqName = `${FILES[c]}${8 - r}`;
      const isLight = (r + c) % 2 === 0;
      const piece = boardArr[r][c];

      const sqEl = document.createElement('div');
      sqEl.className = `square ${isLight ? 'light' : 'dark'}`;
      sqEl.dataset.square = sqName;

      if (selectedSquare === sqName) sqEl.classList.add('selected');
      if (highlightSet.has(sqName)) sqEl.classList.add('highlight');
      if (bestFrom === sqName) sqEl.classList.add('best-from');
      if (bestTo === sqName) sqEl.classList.add('best-to');
      if (checkSquare === sqName) sqEl.classList.add('in-check');

      if (!mini) {
        if (visualCol === 0) {
          const rankLabel = document.createElement('span');
          rankLabel.className = 'coord-rank';
          rankLabel.textContent = String(8 - r);
          sqEl.appendChild(rankLabel);
        }
        if (visualRow === 7) {
          const fileLabel = document.createElement('span');
          fileLabel.className = 'coord-file';
          fileLabel.textContent = FILES[c];
          sqEl.appendChild(fileLabel);
        }
      }

      if (legalSet.has(sqName)) {
        const dot = document.createElement('span');
        dot.className = 'legal-dot';
        sqEl.appendChild(dot);
      }

      if (piece) {
        const wrap = document.createElement('div');
        wrap.style.width = '100%';
        wrap.style.height = '100%';
        wrap.style.display = 'flex';
        wrap.style.alignItems = 'center';
        wrap.style.justifyContent = 'center';
        wrap.innerHTML = getPieceSvg(piece);
        if (draggable) {
          wrap.draggable = true;
          wrap.addEventListener('dragstart', (e) => {
            dragFromSquare = sqName;
            if (e.dataTransfer) {
              e.dataTransfer.setData('text/plain', sqName);
              e.dataTransfer.effectAllowed = 'move';
            }
          });
        }
        sqEl.appendChild(wrap);
      }

      if (draggable) {
        sqEl.addEventListener('dragover', (e) => {
          e.preventDefault();
        });
        sqEl.addEventListener('drop', (e) => {
          e.preventDefault();
          const from = dragFromSquare || (e.dataTransfer ? e.dataTransfer.getData('text/plain') : '');
          dragFromSquare = null;
          if (from && from !== sqName && onPieceDrop) {
            onPieceDrop(from, sqName);
          }
        });
      }

      if (onSquareClick) {
        sqEl.addEventListener('click', () => onSquareClick(sqName, piece));
      }

      grid.appendChild(sqEl);
    }
  }

  container.appendChild(grid);
}
