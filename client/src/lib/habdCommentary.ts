import type { HabdEventType } from '@shared/habd/habdTypes';
import type { HabodiExpression } from '@shared/hebodyImages';

interface CommentaryEntry {
  text: string;
  expression: HabodiExpression;
  duration: number;
}

const COMMENTARY_MAP: Record<string, CommentaryEntry[]> = {
  roll: [
    { text: 'يلا نشوف!', expression: 'excited', duration: 2000 },
    { text: 'بسم الله!', expression: 'thinking', duration: 2000 },
  ],
  'roll-6': [
    { text: 'ست! يا سلام!', expression: 'celebrating', duration: 3000 },
    { text: 'ست ست ست!', expression: 'excited', duration: 3000 },
  ],
  'roll-1': [
    { text: 'واحد بس؟', expression: 'sad', duration: 2500 },
    { text: 'ما يخالف...', expression: 'thinking', duration: 2500 },
  ],
  capture: [
    { text: 'أسَر! يا ويله!', expression: 'surprised', duration: 3000 },
    { text: 'راح السجن!', expression: 'laughing', duration: 3000 },
    { text: 'مسكين رجع السجن!', expression: 'excited', duration: 3000 },
  ],
  'piece-finish': [
    { text: 'وصّل! برافو!', expression: 'celebrating', duration: 3000 },
    { text: 'قطعة وصلت البيت!', expression: 'happy', duration: 3000 },
  ],
  'habd-accept': [
    { text: 'حبد! الجرأة!', expression: 'excited', duration: 3000 },
    { text: 'قبل التحدي!', expression: 'surprised', duration: 3000 },
  ],
  'habd-skip': [
    { text: 'لعب على الأمان', expression: 'thinking', duration: 2500 },
  ],
  'extra-roll': [
    { text: 'رمية إضافية!', expression: 'excited', duration: 2500 },
  ],
  'double-six': [
    { text: 'ست مزدوجة! شي خيالي!', expression: 'celebrating', duration: 3500 },
  ],
  win: [
    { text: 'مبروك الفوز!', expression: 'celebrating', duration: 5000 },
    { text: 'بطل! مبروك!', expression: 'happy', duration: 5000 },
  ],
  disconnect: [
    { text: 'انقطع الاتصال...', expression: 'sad', duration: 3000 },
  ],
  reconnect: [
    { text: 'رجع! يلا نكمل!', expression: 'happy', duration: 2500 },
  ],
};

export function getCommentary(
  eventType: HabdEventType,
  diceValue?: number | null
): CommentaryEntry | null {
  let key = eventType as string;

  // Special dice value commentary
  if (eventType === 'roll' && diceValue === 6) key = 'roll-6';
  else if (eventType === 'roll' && diceValue === 1) key = 'roll-1';

  const entries = COMMENTARY_MAP[key];
  if (!entries || entries.length === 0) return null;

  const idx = Math.floor(Math.random() * entries.length);
  return entries[idx];
}
