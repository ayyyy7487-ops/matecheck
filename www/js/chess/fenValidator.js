import { Chess } from '../../vendor/chess.js';
import { t } from '../i18n.js';

/**
 * Validates a FEN string and applies smart auto-fixes:
 * - Verifies exactly 1 White King and 1 Black King
 * - Verifies no pawns on rank 1 or rank 8
 * - Defaults castling rights to '-' on custom/photo edits unless explicitly kept
 * - Automatically tests both turns ('w' and 'b') when check/checkmate fails initial turn detection
 */
export function validateAndFixFen(rawFen, { isCustomEdit = false, explicitCastling = null } = {}) {
  const parts = (rawFen || '').trim().split(/\s+/);
  const placement = parts[0] || '8/8/8/8/8/8/8/8';
  let turn = parts[1] === 'b' ? 'b' : 'w';
  let castling = explicitCastling !== null ? (explicitCastling || '-') : (isCustomEdit ? '-' : (parts[2] || '-'));
  const enPassant = parts[3] || '-';
  const halfmove = parts[4] || '0';
  const fullmove = parts[5] || '1';

  const rows = placement.split('/');
  if (rows.length !== 8) {
    return {
      valid: false,
      fen: rawFen,
      rawFen,
      detectedTurn: turn,
      autoSwitched: false,
      reason: 'FEN must have 8 ranks.',
      verdict: 'invalid'
    };
  }

  let whiteKings = 0;
  let blackKings = 0;
  let pawnOnEdge = false;

  for (let r = 0; r < 8; r++) {
    for (const ch of rows[r]) {
      if (ch === 'K') whiteKings++;
      if (ch === 'k') blackKings++;
      if ((r === 0 || r === 7) && (ch === 'P' || ch === 'p')) {
        pawnOnEdge = true;
      }
    }
  }

  if (whiteKings !== 1) {
    return {
      valid: false,
      fen: `${placement} ${turn} ${castling} ${enPassant} ${halfmove} ${fullmove}`,
      rawFen,
      detectedTurn: turn,
      autoSwitched: false,
      reason: t('errWhiteKingCount', { n: whiteKings }),
      verdict: 'invalid'
    };
  }

  if (blackKings !== 1) {
    return {
      valid: false,
      fen: `${placement} ${turn} ${castling} ${enPassant} ${fullmove}`,
      rawFen,
      detectedTurn: turn,
      autoSwitched: false,
      reason: t('errBlackKingCount', { n: blackKings }),
      verdict: 'invalid'
    };
  }

  if (pawnOnEdge) {
    return {
      valid: false,
      fen: `${placement} ${turn} ${castling} ${enPassant} ${halfmove} ${fullmove}`,
      rawFen,
      detectedTurn: turn,
      autoSwitched: false,
      reason: t('errPawnRank18'),
      verdict: 'invalid'
    };
  }

  const buildFen = (side) => `${placement} ${side} ${castling} ${enPassant} ${halfmove} ${fullmove}`;

  const tryLoad = (fenStr) => {
    try {
      const chess = new Chess(fenStr);
      return { ok: true, chess, fen: chess.fen() };
    } catch (err) {
      return { ok: false, error: err?.message || 'Invalid FEN' };
    }
  };

  let primary = tryLoad(buildFen(turn));
  let autoSwitched = false;
  let reason = '';

  // Smart turn auto-fix: if initial turn fails validation (e.g., opponent king is in check),
  // automatically test the opposite turn.
  if (!primary.ok) {
    const otherTurn = turn === 'w' ? 'b' : 'w';
    const alt = tryLoad(buildFen(otherTurn));
    if (alt.ok) {
      primary = alt;
      turn = otherTurn;
      autoSwitched = true;
      reason = t('errAutoTurnSwitched', { turn: turn === 'w' ? t('white') : t('black') });
    } else {
      return {
        valid: false,
        fen: buildFen(turn),
        rawFen,
        detectedTurn: turn,
        autoSwitched: false,
        reason: t('errBothInCheck'),
        verdict: 'invalid'
      };
    }
  } else {
    // Even if primary loaded, check if primary has no check/mate while the opposite side IS in check/mate
    // (only when user hasn't explicitly locked turn or when both are legal, keep primary unless primary is normal and alt is checkmate? No, don't override a normal legal position unless primary failed).
  }

  const chess = primary.chess;
  let verdict = 'playing';
  if (chess.isCheckmate()) verdict = 'checkmate';
  else if (chess.isStalemate()) verdict = 'stalemate';
  else if (chess.isDraw()) verdict = 'draw';
  else if (chess.inCheck()) verdict = 'check';

  return {
    valid: true,
    fen: chess.fen(),
    rawFen,
    detectedTurn: chess.turn(),
    autoSwitched,
    reason: reason || t('validPosition'),
    verdict,
    inCheck: chess.inCheck(),
    isCheckmate: chess.isCheckmate(),
    isStalemate: chess.isStalemate(),
    isDraw: chess.isDraw()
  };
}
