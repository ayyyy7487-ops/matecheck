export const translations = {
  ar: {
    appSubtitle: 'حكم ومحلل الشطرنج',
    installApp: 'تثبيت التطبيق',
    loading: 'جاري التحميل...',
    navAnalyzer: 'المحلل',
    navPlay: 'ضد المحرك',
    navPuzzles: 'الألغاز',
    navOpenings: 'الافتتاحيات',
    navRules: 'القوانين',
    navClock: 'الساعة',
    navHistory: 'السجل',

    // Common
    white: 'الأبيض',
    black: 'الأسود',
    turn: 'الدور',
    whiteToMove: 'دور الأبيض',
    blackToMove: 'دور الأسود',
    flipBoard: 'اقلب الرقعة',
    clearBoard: 'مسح الرقعة',
    resetBoard: 'الوضع الابتدائي',
    copyFen: 'نسخ FEN',
    fenCopied: 'تم نسخ رمز FEN!',
    linkCopied: 'تم نسخ رابط التحدي!',
    loadIntoAnalyzer: 'فتح في المحلل',
    diagnostics: 'التشخيص',
    toggleDiagnostics: 'عرض/إخفاء التشخيص',
    validPosition: 'وضعية قانونية',
    invalidPosition: 'وضعية غير قانونية',
    rawFen: 'رمز FEN الخام',
    detectedTurn: 'الدور المكتشف',
    reason: 'السبب',

    // Analyzer
    analyzerTitle: 'المحلل والحكم الذكي',
    analyzerDesc: 'ارفع صورة للرقعة أو رتّب القطع يدوياً لتحصل على حكم فوري وتحليل Stockfish الدقيق.',
    uploadPhoto: 'رفع صورة رقعة (مرجع)',
    photoHint: 'ملاحظة: يتم عرض الصورة بجانب الرقعة التفاعلية لتسهيل نقل القطع بسرعة ودقة.',
    editModeMove: 'تحريك/سحب',
    editModePlace: 'وضع قطعة',
    editModeErase: 'حذف قطعة',
    castlingRights: 'حقوق التبييت',
    analyzeNow: 'تحليل بالمحرك',
    stopAnalysis: 'إيقاف',
    reanalyze: 'إعادة التحليل',
    engineReady: 'محرك Stockfish جاهز',
    engineThinking: 'جاري التحليل...',
    engineFallback: 'تعذر تحميل محرك Stockfish عبر الشبكة. يمكنك استخدام التحليل الفوري للقوانين أو روابط Lichess و Chess.com.',
    engineTimeout: 'انتهت مهلة استجابة المحرك. حاول إعادة التحليل أو استخدم Lichess.',
    depth: 'العمق',
    nps: 'عقدة/ث',
    bestMove: 'أفضل نقلة',
    evaluation: 'التقييم',
    whyMoveWorks: 'لماذا هذه النقلة؟',
    analyzeLichess: 'تحليل على Lichess',
    analyzeChessCom: 'نسخ FEN وفتح Chess.com',
    chessComCopied: 'تم نسخ FEN! الصقه في صفحة تحليل Chess.com.',

    // Verdicts
    verdictCheckmate: 'كش مات!',
    verdictCheck: 'كش ملك',
    verdictStalemate: 'تعادل (خنق الملك)',
    verdictDraw: 'تعادل',
    verdictPlaying: 'اللعب مستمر',
    verdictInvalid: 'وضعية غير صالحة',
    mateIn: 'كش مات في {n} نقلات',
    mateIn1: 'كش مات في نقلة واحدة',

    // Validation errors
    errWhiteKingCount: 'يجب وجود ملك أبيض واحد بالضبط (الموجود: {n}).',
    errBlackKingCount: 'يجب وجود ملك أسود واحد بالضبط (الموجود: {n}).',
    errPawnRank18: 'لا يُسمح بوجود بيادق في الصف الأول أو الثامن.',
    errBothInCheck: 'وضعية مستحيلة: كلا الملكين في حالة كش، أو الملك الخصم مهدد بالأسر.',
    errAutoTurnSwitched: 'تم تبديل الدور تلقائياً إلى {turn} لأن الطرف الآخر كان في حالة كش/مات.',

    // Play vs Engine
    playTitle: 'العب ضد المحرك',
    playDesc: 'اختبر مهارتك ضد محرك Stockfish من الوضع الابتدائي أو من وضعية المحلل.',
    chooseSide: 'اختر لونك',
    difficulty: 'المستوى',
    diffCasual: 'مبتدئ (Casual)',
    diffClub: 'نادي (Club)',
    diffStrong: 'قوي (Strong)',
    loadAnalyzerFen: 'جلب وضعية المحلل',
    undoMove: 'تراجع',
    newGame: 'مباراة جديدة',
    resign: 'استسلام',
    resignedMsg: 'تم إعلان الاستسلام.',
    yourTurn: 'دورك للعب',
    engineTurn: 'دور المحرك...',
    moveHistory: 'سجل النقلات',

    // Puzzles
    puzzlesTitle: 'الألغاز والتحديات',
    puzzlesDesc: 'ألغاز كش مات في نقلة وتكتيكات منتقاة لرفع مستواك.',
    puzzleHint: 'تلميح',
    nextPuzzle: 'اللغز التالي',
    prevPuzzle: 'السابق',
    copyChallengeLink: 'نسخ رابط التحدي',
    accuracy: 'الدقة',
    solved: 'أحسنت! حل صحيح.',
    wrongMove: 'ليست النقلة الصحيحة، حاول مجدداً.',

    // Openings
    openingsTitle: 'موسوعة الافتتاحيات',
    openingsDesc: 'أشهر الافتتاحيات العالمية مع رمز ECO والنقلات الأساسية.',
    keyMoves: 'النقلات الأساسية',

    // Rules
    rulesTitle: 'القوانين والأخطاء الشائعة',
    rulesDesc: 'دليل شامل لقوانين الشطرنج مع رقعة تفاعلية مصغرة وتفسير الأخطاء.',
    commonErrorsTitle: 'الأخطاء الشائعة في الوضعيات',

    // Clock
    clockTitle: 'ساعة الشطرنج الدقيقة',
    clockDesc: 'ساعة معوضة للانجراف الزمني تحافظ على الدقة حتى عند تبديل التبويبات.',
    presetCustom: 'مخصص (دقائق + زيادة)',
    minutes: 'الدقائق',
    increment: 'الزيادة (ث)',
    applyPreset: 'تطبيق',
    pause: 'إيقاف مؤقت',
    resume: 'استئناف',
    resetClock: 'إعادة ضبط',
    soundOn: 'الصوت: مفعل',
    soundOff: 'الصوت: صامت',
    movesCount: 'النقلات',
    timeUp: 'انتهى الوقت!',

    // History & Share
    historyTitle: 'السجل واستوديو المشاركة',
    historyDesc: 'آخر 15 وضعية تم تحليلها مع بطاقة مشاركة عالية الدقة PNG.',
    filterAll: 'الكل',
    clearHistory: 'مسح السجل',
    noHistory: 'لا توجد وضعيات محفوظة بعد. قم بتحليل وضعية في المحلل أولاً.',
    generateShareCard: 'توليد بطاقة المشاركة PNG',
    shareCardBtn: 'مشاركة البطاقة',
    downloadCardBtn: 'تحميل PNG',
    shareCardGenerated: 'تم تجهيز بطاقة المشاركة!',
    reloadAnalyzer: 'إعادة فتح في المحلل',
    openLichess: 'فتح في Lichess'
  },
  en: {
    appSubtitle: 'Chess Referee & Analyzer',
    installApp: 'Install App',
    loading: 'Loading...',
    navAnalyzer: 'Analyzer',
    navPlay: 'Play',
    navPuzzles: 'Puzzles',
    navOpenings: 'Openings',
    navRules: 'Rules',
    navClock: 'Clock',
    navHistory: 'History',

    white: 'White',
    black: 'Black',
    turn: 'Turn',
    whiteToMove: 'White to move',
    blackToMove: 'Black to move',
    flipBoard: 'Flip Board',
    clearBoard: 'Clear Board',
    resetBoard: 'Starting Position',
    copyFen: 'Copy FEN',
    fenCopied: 'FEN copied to clipboard!',
    linkCopied: 'Challenge link copied!',
    loadIntoAnalyzer: 'Load into Analyzer',
    diagnostics: 'Diagnostics',
    toggleDiagnostics: 'Toggle Diagnostics',
    validPosition: 'Legal Position',
    invalidPosition: 'Illegal Position',
    rawFen: 'Raw FEN',
    detectedTurn: 'Detected Turn',
    reason: 'Reason',

    analyzerTitle: 'Analyzer & Smart Referee',
    analyzerDesc: 'Upload a board photo or set up pieces interactively for instant referee verdicts and Stockfish analysis.',
    uploadPhoto: 'Upload Board Photo (Reference)',
    photoHint: 'Tip: Your uploaded photo stays visible beside the 8x8 editor for fast, accurate transcription.',
    editModeMove: 'Move/Drag',
    editModePlace: 'Place Piece',
    editModeErase: 'Erase',
    castlingRights: 'Castling Rights',
    analyzeNow: 'Analyze with Engine',
    stopAnalysis: 'Stop',
    reanalyze: 'Re-analyze',
    engineReady: 'Stockfish Ready',
    engineThinking: 'Analyzing...',
    engineFallback: 'Could not load Stockfish from CDN. You can still use instant legal checks or Lichess / Chess.com links.',
    engineTimeout: 'Engine timed out. Try re-analyzing or open in Lichess.',
    depth: 'Depth',
    nps: 'nps',
    bestMove: 'Best Move',
    evaluation: 'Evaluation',
    whyMoveWorks: 'Why this move works',
    analyzeLichess: 'Analyze on Lichess',
    analyzeChessCom: 'Copy FEN & Open Chess.com',
    chessComCopied: 'FEN copied! Paste it into Chess.com Analysis.',

    verdictCheckmate: 'Checkmate!',
    verdictCheck: 'Check',
    verdictStalemate: 'Stalemate (Draw)',
    verdictDraw: 'Draw',
    verdictPlaying: 'Game in Progress',
    verdictInvalid: 'Invalid Position',
    mateIn: 'Mate in {n}',
    mateIn1: 'Mate in 1',

    errWhiteKingCount: 'Must have exactly 1 White King (found {n}).',
    errBlackKingCount: 'Must have exactly 1 Black King (found {n}).',
    errPawnRank18: 'Pawns cannot be placed on rank 1 or rank 8.',
    errBothInCheck: 'Impossible position: opponent king can be captured immediately.',
    errAutoTurnSwitched: 'Turn auto-switched to {turn} because the other side was already in check/mate.',

    playTitle: 'Play vs Engine',
    playDesc: 'Challenge Stockfish from the starting board or from your current Analyzer position.',
    chooseSide: 'Your Side',
    difficulty: 'Difficulty',
    diffCasual: 'Casual',
    diffClub: 'Club',
    diffStrong: 'Strong',
    loadAnalyzerFen: 'Load from Analyzer',
    undoMove: 'Undo',
    newGame: 'New Game',
    resign: 'Resign',
    resignedMsg: 'Game resigned.',
    yourTurn: 'Your turn',
    engineTurn: 'Engine thinking...',
    moveHistory: 'Move History',

    puzzlesTitle: 'Puzzles & Challenges',
    puzzlesDesc: 'Curated mate-in-1 and tactical challenges to sharpen your vision.',
    puzzleHint: 'Hint',
    nextPuzzle: 'Next Puzzle',
    prevPuzzle: 'Previous',
    copyChallengeLink: 'Copy Challenge Link',
    accuracy: 'Accuracy',
    solved: 'Brilliant! Correct move.',
    wrongMove: 'Not the best move, try again.',

    openingsTitle: 'Openings Explorer',
    openingsDesc: 'Essential chess openings with ECO codes, summaries, and one-tap analysis.',
    keyMoves: 'Key Moves',

    rulesTitle: 'Rules & Common Errors',
    rulesDesc: 'Complete A-to-Z chess rules with interactive mini boards and illegal-position diagnostics.',
    commonErrorsTitle: 'Common Position Errors',

    clockTitle: 'Precision Chess Clock',
    clockDesc: 'Drift-compensated chess timer using high-resolution timestamps across tab switches.',
    presetCustom: 'Custom (min + inc)',
    minutes: 'Minutes',
    increment: 'Increment (s)',
    applyPreset: 'Apply',
    pause: 'Pause',
    resume: 'Resume',
    resetClock: 'Reset',
    soundOn: 'Sound: On',
    soundOff: 'Sound: Off',
    movesCount: 'Moves',
    timeUp: 'Time Out!',

    historyTitle: 'History & Share Studio',
    historyDesc: 'Last 15 analyzed positions with filters and high-DPI PNG Share Card generator.',
    filterAll: 'All',
    clearHistory: 'Clear History',
    noHistory: 'No saved positions yet. Analyze a position in the Analyzer first.',
    generateShareCard: 'Generate PNG Share Card',
    shareCardBtn: 'Share Card',
    downloadCardBtn: 'Download PNG',
    shareCardGenerated: 'Share card ready!',
    reloadAnalyzer: 'Reload in Analyzer',
    openLichess: 'Open in Lichess'
  }
};

let currentLang = localStorage.getItem('matecheck_lang') || 'ar';

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'ar';
  localStorage.setItem('matecheck_lang', currentLang);
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
}

export function t(key, vars = {}) {
  const dict = translations[currentLang] || translations.ar;
  let str = dict[key] ?? translations.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}
