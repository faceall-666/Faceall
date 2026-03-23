// Emote stickers, instant messages, and gift types

export interface EmoteSticker {
  id: string;
  url: string;
  label: string;
}

export interface InstantMessage {
  id: string;
  textAr: string;
  textEn: string;
}

export interface GiftType {
  id: string;
  nameAr: string;
  emoji: string;
  cost: number;
}

export const EMOTE_STICKERS: EmoteSticker[] = [
  { id: 'laugh', url: '/emotes/laugh.webp', label: '😂' },
  { id: 'cry', url: '/emotes/cry.webp', label: '😢' },
  { id: 'angry', url: '/emotes/angry.webp', label: '😡' },
  { id: 'love', url: '/emotes/love.webp', label: '❤️' },
  { id: 'wow', url: '/emotes/wow.webp', label: '😮' },
  { id: 'cool', url: '/emotes/cool.webp', label: '😎' },
  { id: 'think', url: '/emotes/think.webp', label: '🤔' },
  { id: 'clap', url: '/emotes/clap.webp', label: '👏' },
  { id: 'fire', url: '/emotes/fire.webp', label: '🔥' },
  { id: 'skull', url: '/emotes/skull.webp', label: '💀' },
  { id: 'trophy', url: '/emotes/trophy.webp', label: '🏆' },
  { id: 'dice', url: '/emotes/dice.webp', label: '🎲' },
];

export const INSTANT_MESSAGES: InstantMessage[] = [
  { id: 'gl', textAr: 'بالتوفيق!', textEn: 'Good luck!' },
  { id: 'gg', textAr: 'لعبة حلوة!', textEn: 'Good game!' },
  { id: 'hurry', textAr: 'يلا بسرعة!', textEn: 'Hurry up!' },
  { id: 'nice', textAr: 'حلوة!', textEn: 'Nice!' },
  { id: 'oops', textAr: 'أووبس!', textEn: 'Oops!' },
  { id: 'haha', textAr: 'هههه!', textEn: 'Haha!' },
  { id: 'sorry', textAr: 'آسف!', textEn: 'Sorry!' },
  { id: 'thanks', textAr: 'شكراً!', textEn: 'Thanks!' },
  { id: 'wow', textAr: 'واو!', textEn: 'Wow!' },
  { id: 'no', textAr: 'لا!', textEn: 'No!' },
  { id: 'yes', textAr: 'أيوا!', textEn: 'Yes!' },
  { id: 'bye', textAr: 'مع السلامة!', textEn: 'Bye!' },
];

export const GIFT_TYPES: GiftType[] = [
  { id: 'rose', nameAr: 'وردة', emoji: '🌹', cost: 5 },
  { id: 'cake', nameAr: 'كيكة', emoji: '🎂', cost: 10 },
  { id: 'crown', nameAr: 'تاج', emoji: '👑', cost: 25 },
  { id: 'rocket', nameAr: 'صاروخ', emoji: '🚀', cost: 50 },
  { id: 'diamond', nameAr: 'ألماسة', emoji: '💎', cost: 100 },
];

export const EMOTE_COOLDOWN_MS = 3000;
export const MESSAGE_COOLDOWN_MS = 2000;
export const GIFT_COOLDOWN_MS = 5000;
export const BUBBLE_DURATION_MS = 4000;
