export const RULES_DATA = [
  {
    id: 'castling',
    title: { ar: 'التبييت (Castling)', en: 'Castling' },
    fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1',
    highlight: ['e1', 'g1', 'h1', 'f1'],
    summary: {
      ar: 'نقلة خاصة تحرك الملك خطوتين نحو القلعة وتقفز القلعة فوقه. يُشترط عدم تحرك الملك أو القلعة سابقاً، وخلو المربعات بينهما، وألا يكون الملك في كش أو يمر بمربع مهدد.',
      en: 'A special move where the king moves two squares toward a rook and the rook jumps over. Neither piece may have moved, squares between must be empty, and the king cannot castle out of, through, or into check.'
    }
  },
  {
    id: 'en-passant',
    title: { ar: 'الأخذ بالتجاوز (En Passant)', en: 'En Passant' },
    fen: 'rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3',
    highlight: ['e5', 'd6', 'd5'],
    summary: {
      ar: 'إذا تقدم بيدق الخصم خطوتين من صفه الابتدائي ووقف بجانب بيدقك مباشرة، يمكنك أسره في النقلة التالية فوراً كما لو تحرك خطوة واحدة فقط.',
      en: 'When an opponent’s pawn advances two squares from its start and lands beside your pawn, you may capture it on the very next turn as if it had moved one square.'
    }
  },
  {
    id: 'promotion',
    title: { ar: 'ترقية البيدق (Promotion)', en: 'Pawn Promotion' },
    fen: '8/4P1k1/8/8/8/8/8/4K3 w - - 0 1',
    highlight: ['e7', 'e8'],
    summary: {
      ar: 'عند وصول البيدق إلى الصف الأخير (الثامن للأبيض أو الأول للأسود)، يجب ترقيته فوراً إلى وزير أو قلعة أو فيل أو حصان من نفس اللون.',
      en: 'When a pawn reaches the farthest rank (8th for White, 1st for Black), it must immediately promote into a Queen, Rook, Bishop, or Knight of the same color.'
    }
  },
  {
    id: 'stalemate',
    title: { ar: 'خنق الملك / التعادل (Stalemate)', en: 'Stalemate (Draw)' },
    fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
    highlight: ['h8', 'f7', 'g6'],
    summary: {
      ar: 'إذا لم يكن الملك في حالة كش، ولكن اللاعب الذي عليه الدور لا يملك أي نقلة قانونية، تنتهي المباراة بالتعادل فوراً (Stalemate) وليس بالفوز!',
      en: 'If the side to move is NOT in check but has zero legal moves available, the game ends immediately in a Draw (Stalemate), not a win.'
    }
  }
];

export const COMMON_ERRORS = [
  {
    title: { ar: 'نسيان أحد الملكين أو تكرارهما', en: 'Missing or Duplicate Kings' },
    desc: {
      ar: 'كل وضعية شطرنج قانونية يجب أن تحتوي على ملك أبيض واحد وملك أسود واحد فقط.',
      en: 'Every legal chess position must contain exactly one White King and one Black King.'
    }
  },
  {
    title: { ar: 'وجود بيادق على الصف 1 أو 8', en: 'Pawns on Rank 1 or 8' },
    desc: {
      ar: 'البيادق لا تبدأ في الصف الأول ولا تبقى في الصف الثامن بدون ترقية.',
      en: 'Pawns can never exist on the 1st or 8th rank; they must promote upon reaching the end.'
    }
  },
  {
    title: { ar: 'الدور الخاطئ عند الكش', en: 'Wrong Side to Move Under Check' },
    desc: {
      ar: 'إذا كان الملك الأبيض مهدداً بالكش، فيجب أن يكون الدور للأبيض ليدافع. محرك MateCheck يكتشف هذا الخطأ ويبدّل الدور تلقائياً!',
      en: 'If White’s king is in check, it must be White’s turn. MateCheck’s smart validator auto-tests both turns and fixes this.'
    }
  },
  {
    title: { ar: 'التعادل بسبب نقص القطع', en: 'Insufficient Material Draw' },
    desc: {
      ar: 'ملك ضد ملك، أو ملك وفيل/حصان ضد ملك، هي تعادل تلقائي لعدم إمكانية تنفيذ كش مات.',
      en: 'King vs King, or King + Bishop/Knight vs King, is an automatic draw because checkmate is impossible.'
    }
  }
];
