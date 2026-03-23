import type { HabdCard, HabdCardType } from './habdTypes';

export const HABD_CARDS: Record<HabdCardType, HabdCard> = {
  swap: { type: 'swap', nameAr: 'تبديل', descriptionAr: 'بدّل مكان قطعتك مع قطعة خصم', emoji: '🔄', targetType: 'piece' },
  shield: { type: 'shield', nameAr: 'درع', descriptionAr: 'احمِ قطعتك من الأسر لجولة', emoji: '🛡️', targetType: 'self' },
  boost: { type: 'boost', nameAr: 'تسريع', descriptionAr: 'تقدّم 6 خطوات إضافية', emoji: '⚡', targetType: 'self' },
  freeze: { type: 'freeze', nameAr: 'تجميد', descriptionAr: 'جمّد خصم لجولة واحدة', emoji: '🧊', targetType: 'opponent' },
  retreat: { type: 'retreat', nameAr: 'تراجع', descriptionAr: 'أرجع قطعة خصم 5 خطوات', emoji: '⏪', targetType: 'piece' },
  teleport: { type: 'teleport', nameAr: 'انتقال', descriptionAr: 'انتقل لأي خانة آمنة', emoji: '✨', targetType: 'self' },
  mirror: { type: 'mirror', nameAr: 'مرآة', descriptionAr: 'اعكس آخر بطاقة لعبها خصمك', emoji: '🪞', targetType: 'none' },
  bomb: { type: 'bomb', nameAr: 'قنبلة', descriptionAr: 'أعد كل القطع في منطقة للسجن', emoji: '💣', targetType: 'none' },
  spy: { type: 'spy', nameAr: 'جاسوس', descriptionAr: 'اكشف بطاقات خصم', emoji: '🕵️', targetType: 'opponent' },
  gift: { type: 'gift', nameAr: 'هدية', descriptionAr: 'أعطِ حليفك رمية إضافية', emoji: '🎁', targetType: 'opponent' },
  thief: { type: 'thief', nameAr: 'لص', descriptionAr: 'اسرق بطاقة من خصم', emoji: '🦹', targetType: 'opponent' },
  wall: { type: 'wall', nameAr: 'جدار', descriptionAr: 'ضع حاجزاً على خانة', emoji: '🧱', targetType: 'none' },
  double: { type: 'double', nameAr: 'مضاعفة', descriptionAr: 'ضاعف نتيجة رميتك القادمة', emoji: '✌️', targetType: 'self' },
};

export function getCard(type: HabdCardType): HabdCard {
  return HABD_CARDS[type];
}

export function getAllCards(): HabdCard[] {
  return Object.values(HABD_CARDS);
}
