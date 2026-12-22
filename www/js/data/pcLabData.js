export const CHESS_TRAPS = [
  {
    id: 'legals-trap',
    name: { ar: 'فخ ليغال (Legal’s Trap)', en: 'Legal’s Trap' },
    fen: 'r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 2 5',
    moves: '5. Nxe5! Bxd1 6. Bxf7+ Ke7 7. Nd5#',
    desc: {
      ar: 'تضحية شهيرة بالوزير تنتهي بكش مات مذهل بالحصانين والفيل.',
      en: 'A famous queen sacrifice leading to a stunning checkmate with two knights and a bishop.'
    }
  },
  {
    id: 'blackburne-shilling',
    name: { ar: 'فخ بلاكبيرن (Blackburne Shilling)', en: 'Blackburne Shilling Trap' },
    fen: 'r1bqk1nr/pppp1ppp/8/2b1p3/2B1P3/2n2N2/PPPP1PPP/RNBQK2R w KQkq - 0 5',
    moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4?! 4.Nxe5 Qg5!',
    desc: {
      ar: 'طُعم ذكي بالبيدق e5 يوقع الأبيض في هجوم مزدوج على g2 و e5.',
      en: 'A sneaky bait on e5 that lures White into a deadly double attack on g2 and e5.'
    }
  },
  {
    id: 'noahs-ark',
    name: { ar: 'فخ سفينة نوح (Noah’s Ark Trap)', en: 'Noah’s Ark Trap' },
    fen: 'r1b1kbnr/1pp2ppp/p1p5/4q3/4P3/1B6/PPPP1PPP/RNBQK2R w KQkq - 0 7',
    moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 d6 5.d4 b5 6.Bb3 Nxd4 7.Nxd4 exd4 8.Qxd4 c5!',
    desc: {
      ar: 'في الافتتاح الإسباني، تُحاصر البيادق السوداء فيل الأبيض وتكسبه.',
      en: 'In the Ruy Lopez, Black’s pawns march forward to trap White’s light-squared bishop.'
    }
  }
];

export const IMMORTAL_GAMES = [
  {
    id: 'opera-game',
    title: { ar: 'مباراة الأوبرا — بول مورفي (1858)', en: 'The Opera Game — Paul Morphy (1858)' },
    pgn: '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#',
    desc: {
      ar: 'أشهر درس في التاريخ حول سرعة الانتشار والتضحية بالوزير لإنهاء المباراة.',
      en: 'The most famous lesson in rapid development and a queen sacrifice for back-rank mate.'
    }
  },
  {
    id: 'immortal-1851',
    title: { ar: 'المباراة الخالدة — أدولف أندرسن (1851)', en: 'The Immortal Game — Adolf Anderssen (1851)' },
    pgn: '1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7#',
    desc: {
      ar: 'تضحية بقلعتين وفيل ووزير لتحقيق كش مات خالدة بـ 3 قطع خفيفة.',
      en: 'Sacrificing two rooks, a bishop, and a queen to deliver mate with three minor pieces.'
    }
  }
];
