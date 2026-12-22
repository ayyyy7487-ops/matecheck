import { Chess } from '../../vendor/chess.js';

async function fetchJson(url, headers = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(id);
  }
}

export async function fetchLichessDailyPuzzle() {
  const data = await fetchJson('https://lichess.org/api/puzzle/daily');
  const pgn = data?.game?.pgn || '';
  const initialPly = data?.puzzle?.initialPly ?? 0;
  const chess = new Chess();
  if (pgn) {
    chess.loadPgn(pgn);
    const history = chess.history({ verbose: true });
    const replay = new Chess();
    for (let i = 0; i <= initialPly && i < history.length; i++) {
      replay.move(history[i]);
    }
    return {
      source: 'Lichess',
      fen: replay.fen(),
      rating: data?.puzzle?.rating || '',
      solution: (data?.puzzle?.solution || []).join(' '),
      url: data?.puzzle?.id ? `https://lichess.org/training/${data.puzzle.id}` : 'https://lichess.org/training/daily'
    };
  }
  throw new Error('No puzzle PGN');
}

export async function fetchChessComDailyPuzzle() {
  const data = await fetchJson('https://api.chess.com/pub/puzzle');
  if (!data?.fen) throw new Error('No Chess.com puzzle FEN');
  return {
    source: 'Chess.com',
    title: data.title || 'Daily Puzzle',
    fen: data.fen,
    pgn: data.pgn || '',
    url: data.url || 'https://www.chess.com/daily-chess-puzzle'
  };
}

export async function fetchLichessMasters(fen) {
  const url = `https://explorer.lichess.ovh/masters?fen=${encodeURIComponent(fen)}&topGames=0&moves=5`;
  const data = await fetchJson(url);
  return {
    opening: data?.opening?.name ? `${data.opening.eco || ''} ${data.opening.name}`.trim() : '',
    moves: (data?.moves || []).map((m) => {
      const total = (m.white || 0) + (m.draws || 0) + (m.black || 0);
      return {
        san: m.san,
        total,
        whitePct: total ? Math.round((m.white / total) * 100) : 0,
        drawPct: total ? Math.round((m.draws / total) * 100) : 0,
        blackPct: total ? Math.round((m.black / total) * 100) : 0
      };
    })
  };
}

export async function fetchPlayerRecentGames(platform, username) {
  const cleanUser = (username || '').trim();
  if (!cleanUser) throw new Error('EMPTY_USER');

  if (platform === 'lichess') {
    const url = `https://lichess.org/api/games/user/${encodeURIComponent(cleanUser)}?max=5&pgnInJson=true&opening=true`;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 9000);
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/x-ndjson' },
        signal: controller.signal
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      return text
        .trim()
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line))
        .map((g) => ({
          id: g.id,
          white: g.players?.white?.user?.name || 'White',
          black: g.players?.black?.user?.name || 'Black',
          speed: g.speed || '',
          pgn: g.pgn || ''
        }))
        .filter((g) => g.pgn);
    } finally {
      clearTimeout(id);
    }
  }

  // Chess.com PubAPI
  const archives = await fetchJson(`https://api.chess.com/pub/player/${encodeURIComponent(cleanUser.toLowerCase())}/games/archives`);
  const list = archives?.archives || [];
  if (list.length === 0) return [];
  const latestUrl = list[list.length - 1];
  const gamesData = await fetchJson(latestUrl);
  const games = (gamesData?.games || []).slice(-5).reverse();
  return games
    .map((g) => ({
      id: g.url,
      white: g.white?.username || 'White',
      black: g.black?.username || 'Black',
      speed: g.time_class || '',
      pgn: g.pgn || ''
    }))
    .filter((g) => g.pgn);
}
