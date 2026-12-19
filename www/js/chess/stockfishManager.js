import { Chess } from '../../vendor/chess.js';

const STOCKFISH_URLS = [
  './vendor/stockfish.js',
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js'
];

/**
 * Safe Web Worker lifecycle manager for single-threaded Stockfish.
 * Auto-terminates stale workers, handles load timeouts, and exposes Stop / Re-analyze.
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

  async analyze(fen, { depth = 13, skillLevel = 20, movetime = 4500, onInfo = null } = {}) {
    const ready = await this.init();
    if (!ready || !this.worker) {
      throw new Error('ENGINE_UNAVAILABLE');
    }

    // Auto-terminate/stop any previous search
    this.stop();
    this.isBusy = true;

    return new Promise((resolve, reject) => {
      let latestInfo = {
        depth: 0,
        nps: 0,
        scoreType: 'cp',
        scoreValue: 0,
        pv: ''
      };

      const turn = (fen.split(' ')[1] === 'b') ? -1 : 1;

      this._timeoutId = setTimeout(() => {
        this.stop();
        reject(new Error('ENGINE_TIMEOUT'));
      }, movetime + 4000);

      this.worker.onmessage = (e) => {
        const line = typeof e.data === 'string' ? e.data : '';
        if (line.startsWith('info ') && line.includes(' score ')) {
          const depthMatch = line.match(/\bdepth (\d+)/);
          const npsMatch = line.match(/\bnps (\d+)/);
          const cpMatch = line.match(/\bscore cp (-?\d+)/);
          const mateMatch = line.match(/\bscore mate (-?\d+)/);
          const pvMatch = line.match(/\bpv (.+)$/);

          if (depthMatch) latestInfo.depth = Number(depthMatch[1]);
          if (npsMatch) latestInfo.nps = Number(npsMatch[1]);
          if (cpMatch) {
            latestInfo.scoreType = 'cp';
            // Normalize score from White's perspective
            latestInfo.scoreValue = Number(cpMatch[1]) * turn;
          } else if (mateMatch) {
            latestInfo.scoreType = 'mate';
            latestInfo.scoreValue = Number(mateMatch[1]) * turn;
          }
          if (pvMatch) latestInfo.pv = pvMatch[1].trim();

          if (onInfo) {
            onInfo({ ...latestInfo });
          }
        } else if (line.startsWith('bestmove ')) {
          clearTimeout(this._timeoutId);
          this.isBusy = false;
          const parts = line.split(/\s+/);
          const uci = parts[1] && parts[1] !== '(none)' ? parts[1] : null;
          const san = uci ? uciToSan(fen, uci) : null;
          resolve({
            ...latestInfo,
            uci,
            san
          });
        }
      };

      this.worker.postMessage(`setoption name Skill Level value ${skillLevel}`);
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

export const sharedEngine = new StockfishManager();
