import { Chess } from '../../vendor/chess.js';

const STOCKFISH_URLS = [
  './vendor/stockfish.js',
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js'
];

/**
 * Safe Web Worker lifecycle manager for single-threaded Stockfish.
 * Supports MultiPV (top N lines), configurable depth, auto-termination of stale workers,
 * timeouts, and Stop / Re-analyze.
 */
export class StockfishManager {
  constructor() {
    this.worker = null;
    this.isReady = false;
    this.isBusy = false;
    this._timeoutId = null;
    this._blobUrl = null;
  }

  async init(timeoutMs = 12000) {
    if (this.worker && this.isReady) return true;
    this.terminate();

    for (const url of STOCKFISH_URLS) {
      try {
        const ok = await this._bootWorker(url, timeoutMs);
        if (ok) return true;
      } catch {
        this.terminate();
      }
    }
    return false;
  }

  _bootWorker(workerUrl, timeoutMs) {
    return new Promise((resolve, reject) => {
      try {
        if (workerUrl.startsWith('./') || workerUrl.startsWith('/')) {
          this.worker = new Worker(workerUrl);
        } else {
          const workerCode = `importScripts('${workerUrl}');`;
          const blob = new Blob([workerCode], { type: 'application/javascript' });
          this._blobUrl = URL.createObjectURL(blob);
          this.worker = new Worker(this._blobUrl);
        }
      } catch (err) {
        reject(err);
        return;
      }

      const timer = setTimeout(() => {
        this.terminate();
        reject(new Error('Stockfish init timeout'));
      }, timeoutMs);

      this.worker.onerror = (e) => {
        clearTimeout(timer);
        this.terminate();
        reject(e);
      };

      this.worker.onmessage = (e) => {
        const line = typeof e.data === 'string' ? e.data : '';
        if (line === 'uciok') {
          this.worker.postMessage('isready');
        } else if (line === 'readyok') {
          clearTimeout(timer);
          this.isReady = true;
          resolve(true);
        }
      };

      this.worker.postMessage('uci');
    });
  }

  stop() {
    clearTimeout(this._timeoutId);
    if (this.worker && this.isBusy) {
      try {
        this.worker.postMessage('stop');
      } catch {
        // ignore
      }
    }
    this.isBusy = false;
  }

  terminate() {
    clearTimeout(this._timeoutId);
    if (this.worker) {
      try {
        this.worker.terminate();
      } catch {
        // ignore
      }
      this.worker = null;
    }
    if (this._blobUrl) {
      URL.revokeObjectURL(this._blobUrl);
      this._blobUrl = null;
    }
    this.isReady = false;
    this.isBusy = false;
  }

  async analyze(fen, { depth = 14, skillLevel = 20, movetime = 5500, multiPv = 1, onInfo = null } = {}) {
    const ready = await this.init();
    if (!ready || !this.worker) {
      throw new Error('ENGINE_UNAVAILABLE');
    }

    this.stop();
    this.isBusy = true;

    return new Promise((resolve, reject) => {
      const pvMap = new Map();
      let latestMeta = { depth: 0, nps: 0 };
      const turn = fen.split(' ')[1] === 'b' ? -1 : 1;

      this._timeoutId = setTimeout(() => {
        this.stop();
        reject(new Error('ENGINE_TIMEOUT'));
      }, movetime + 5000);

      this.worker.onmessage = (e) => {
        const line = typeof e.data === 'string' ? e.data : '';
        if (line.startsWith('info ') && line.includes(' score ')) {
          const depthMatch = line.match(/\bdepth (\d+)/);
          const npsMatch = line.match(/\bnps (\d+)/);
          const mpvMatch = line.match(/\bmultipv (\d+)/);
          const cpMatch = line.match(/\bscore cp (-?\d+)/);
          const mateMatch = line.match(/\bscore mate (-?\d+)/);
          const pvMatch = line.match(/\bpv (.+)$/);

          const mpv = mpvMatch ? Number(mpvMatch[1]) : 1;
          const d = depthMatch ? Number(depthMatch[1]) : latestMeta.depth;
          const nps = npsMatch ? Number(npsMatch[1]) : latestMeta.nps;
          latestMeta = { depth: Math.max(latestMeta.depth, d), nps };

          let scoreType = 'cp';
          let scoreValue = 0;
          if (cpMatch) {
            scoreType = 'cp';
            scoreValue = Number(cpMatch[1]) * turn;
          } else if (mateMatch) {
            scoreType = 'mate';
            scoreValue = Number(mateMatch[1]) * turn;
          }

          const pv = pvMatch ? pvMatch[1].trim() : '';
          const firstUci = pv.split(/\s+/)[0] || '';
          const entry = {
            multipv: mpv,
            depth: d,
            nps,
            scoreType,
            scoreValue,
            pv,
            uci: firstUci,
            san: firstUci ? uciToSan(fen, firstUci) : '',
            pvSan: pv ? pvToSanList(fen, pv, 6) : ''
          };
          pvMap.set(mpv, entry);

          const primary = pvMap.get(1) || entry;
          const lines = Array.from(pvMap.values()).sort((a, b) => a.multipv - b.multipv);

          if (onInfo) {
            onInfo({ ...primary, lines });
          }
        } else if (line.startsWith('bestmove ')) {
          clearTimeout(this._timeoutId);
          this.isBusy = false;
          const parts = line.split(/\s+/);
          const uci = parts[1] && parts[1] !== '(none)' ? parts[1] : null;
          const san = uci ? uciToSan(fen, uci) : null;
          const lines = Array.from(pvMap.values()).sort((a, b) => a.multipv - b.multipv);
          const primary = lines[0] || {
            depth: latestMeta.depth,
            nps: latestMeta.nps,
            scoreType: 'cp',
            scoreValue: 0,
            pv: ''
          };
          resolve({
            ...primary,
            uci: uci || primary.uci,
            san: san || primary.san,
            lines
          });
        }
      };

      this.worker.postMessage(`setoption name Skill Level value ${skillLevel}`);
      this.worker.postMessage(`setoption name MultiPV value ${Math.max(1, Math.min(3, multiPv))}`);
      this.worker.postMessage('ucinewgame');
      this.worker.postMessage(`position fen ${fen}`);
      this.worker.postMessage(`go depth ${depth} movetime ${movetime}`);
    });
  }
}

export function uciToSan(fen, uci) {
  if (!uci || uci.length < 4) return uci;
  try {
    const chess = new Chess(fen);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? uci[4] : undefined;
    const move = chess.move({ from, to, promotion });
    return move ? move.san : uci;
  } catch {
    return uci;
  }
}

export function pvToSanList(fen, pv, maxPlies = 6) {
  if (!pv) return '';
  try {
    const chess = new Chess(fen);
    const tokens = pv.trim().split(/\s+/).slice(0, maxPlies);
    const out = [];
    for (const uci of tokens) {
      if (uci.length < 4) break;
      const move = chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length > 4 ? uci[4] : undefined
      });
      if (!move) break;
      out.push(move.san);
    }
    return out.join(' ');
  } catch {
    return pv;
  }
}

export const sharedEngine = new StockfishManager();
