// Habodi character expressions and image URLs

export type HabodiExpression =
  | 'neutral'
  | 'happy'
  | 'excited'
  | 'surprised'
  | 'sad'
  | 'angry'
  | 'thinking'
  | 'celebrating'
  | 'laughing'
  | 'winking';

export const HABODI_IMAGES: Record<HabodiExpression, string> = {
  neutral: '/habodi/neutral.webp',
  happy: '/habodi/happy.webp',
  excited: '/habodi/excited.webp',
  surprised: '/habodi/surprised.webp',
  sad: '/habodi/sad.webp',
  angry: '/habodi/angry.webp',
  thinking: '/habodi/thinking.webp',
  celebrating: '/habodi/celebrating.webp',
  laughing: '/habodi/laughing.webp',
  winking: '/habodi/winking.webp',
};

export const HABODI_FALLBACK = '🐪';
