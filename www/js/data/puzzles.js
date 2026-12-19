export const PUZZLES = [
  {
    id: 'm1-backrank',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    solutionUci: 'd1d8',
    solutionSan: 'Rd8#',
    title: { ar: 'مات الصف الخلفي', en: 'Back Rank Mate' },
    hint: {
      ar: 'البيادق السوداء تحبس ملكها في الصف الثامن. استخدم القلعة!',
      en: 'Black pawns trap their own king on the 8th rank. Use your rook!'
    }
  },
  {
    id: 'm1-queen-support',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solutionUci: 'h5f7',
    solutionSan: 'Qxf7#',
    title: { ar: 'ضربة الباحث (Scholar Mate)', en: 'Scholar’s Mate' },
    hint: {
      ar: 'نقطة f7 ضعيفة ولا يحميها سوى الملك. الوزير والفيل يتعاونان!',
      en: 'The f7 square is only defended by the king. Coordinate Queen and Bishop!'
    }
  },
  {
    id: 'm1-smothered',
    fen: '6rk/5Npp/8/8/8/8/8/6K1 w - - 0 1',
    solutionUci: 'f7h6',
    solutionSan: 'Nh6#',
    title: { ar: 'الكش الخانق بالحصان', en: 'Smothered Knight Mate' },
    hint: {
      ar: 'الملك الأسود محاصر بقطعه. أين يقفز الحصان ليعلن كش مات؟',
      en: 'The Black king is boxed in by its own pieces. Jump with the knight!'
    }
  },
  {
    id: 'm1-arabian',
    fen: '7k/5R2/6N1/8/8/8/8/6K1 w - - 0 1',
    solutionUci: 'f7h7',
    solutionSan: 'Rh7#',
    title: { ar: 'المات العربي الكلاسيكي', en: 'Classic Arabian Mate' },
    hint: {
      ar: 'الحصان يراقب مربع الهروب g8 ويحمي القلعة على h7.',
      en: 'The knight guards g8 and supports the rook on h7.'
    }
  },
  {
    id: 'm1-black-queen',
    fen: 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 3',
    solutionUci: 'h4e1',
    solutionSan: 'Qe1#',
    title: { ar: 'مات المغفل (مثال للأسود)', en: 'Fool’s Mate (Black to win)' },
    hint: {
      ar: 'أضعف الأبيض القطر المؤدي إلى ملكه. الوزير الأسود يحسم فوراً.',
      en: 'White weakened the diagonal to their king. Strike with the Queen!'
    }
  }
];
