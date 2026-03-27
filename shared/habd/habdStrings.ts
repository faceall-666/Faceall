// All Arabic strings for HABD UI

export const HABD_STRINGS = {
  // Phase labels
  phase: {
    rolling: 'ارمِ النرد',
    moving: 'اختر قطعة',
    'habd-offer': 'عرض حبد!',
    'card-reveal': 'كشف البطاقة',
    'card-showing': 'بطاقة!',
    'card-resolve': 'تنفيذ البطاقة',
    finished: 'انتهت اللعبة',
  },

  // Turn labels
  turn: {
    yourTurn: 'دورك!',
    opponentTurn: 'دور {name}',
    waiting: 'انتظر...',
    rollDice: 'ارمِ النرد',
    selectPiece: 'اختر قطعة للتحريك',
    noMoves: 'لا توجد حركات متاحة',
  },

  // Dice
  dice: {
    roll: 'ارمِ',
    rolling: 'يرمي...',
    extraRoll: 'رمية إضافية!',
    doubleSix: 'ست مزدوجة!',
  },

  // HABD offer
  habd: {
    offer: 'حبد؟',
    accept: 'قبول',
    skip: 'تخطي',
    accepted: 'قبل الحبد!',
    skipped: 'تخطى الحبد',
    count: 'حبد',
  },

  // Events
  events: {
    roll: '{name} رمى {value}',
    move: '{name} حرّك قطعته',
    capture: '{name} أسر قطعة {target}!',
    pieceFinish: '{name} وصّل قطعة!',
    extraRoll: '{name} حصل على رمية إضافية!',
    doubleSix: 'ست مزدوجة! رمية ثالثة!',
    win: '{name} فاز!',
    disconnect: '{name} انقطع اتصاله',
    reconnect: '{name} عاد للعبة',
  },

  // Board labels
  board: {
    jail: 'السجن',
    start: 'بداية',
    home: 'البيت',
    safe: 'آمن',
  },

  // UI
  ui: {
    exit: 'خروج',
    mute: 'كتم',
    unmute: 'صوت',
    chat: 'دردشة',
    invite: 'دعوة أصدقاء',
    sending: 'إرسال...',
    emotes: 'ملصقات',
    messages: 'رسائل',
    gifts: 'هدايا',
  },

  // Player status
  player: {
    you: 'أنت',
    bot: 'هبودي',
    disconnected: 'منقطع',
    left: 'غادر',
    pieces: '{n} قطع',
  },
} as const;

export function formatString(template: string, vars: Record<string, string | number>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(`{${key}}`, String(value));
  }
  return result;
}
