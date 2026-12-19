export const OPENINGS = [
  {
    id: 'italian',
    eco: 'C50',
    name: { ar: 'الافتتاح الإيطالي', en: 'Italian Game' },
    moves: '1. e4 e5 2. Nf3 Nc6 3. Bc4',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    summary: {
      ar: 'افتتاح كلاسيكي هجومي يستهدف نقطة f7 الحساسة ويهيئ لتبييت سريع والسيطرة على الوسط.',
      en: 'A classic attacking opening targeting f7 while preparing rapid castling and central control.'
    }
  },
  {
    id: 'sicilian',
    eco: 'B20',
    name: { ar: 'الدفاع الصقلي', en: 'Sicilian Defense' },
    moves: '1. e4 c5',
    fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2',
    summary: {
      ar: 'أقوى رد غير متماثل للأسود ضد 1.e4، يمنح صراعاً حاداً وفرصاً هجومية في جناح الوزير.',
      en: 'Black’s sharpest asymmetrical response to 1.e4, creating dynamic queenside counterplay.'
    }
  },
  {
    id: 'french',
    eco: 'C00',
    name: { ar: 'الدفاع الفرنسي', en: 'French Defense' },
    moves: '1. e4 e6 2. d4 d5',
    fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3',
    summary: {
      ar: 'دفاع صلب يبني سلسلة بيادق متينة في الوسط ويتحدى بيدق e4 الأبيض مباشرة بالنقلة d5.',
      en: 'A rock-solid defense building a strong pawn chain and immediately challenging e4 with d5.'
    }
  },
  {
    id: 'queens-gambit',
    eco: 'D06',
    name: { ar: 'غامبيت الوزير', en: 'Queen’s Gambit' },
    moves: '1. d4 d5 2. c4',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2',
    summary: {
      ar: 'يعرض الأبيض بيدق c4 لتشتيت بيدق d5 الأسود والسيطرة الكاملة على مركز الرقعة.',
      en: 'White offers the c4 pawn to deflect Black’s d5 pawn and seize central space.'
    }
  }
];
