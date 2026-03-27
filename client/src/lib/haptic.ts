type HapticType = 'diceRoll' | 'capture' | 'win' | 'habdAlert' | 'pieceMove' | 'error';

const HAPTIC_PATTERNS: Record<HapticType, number[]> = {
  diceRoll: [20, 30, 20, 30, 40],
  capture: [50, 20, 80],
  win: [30, 50, 30, 50, 100],
  habdAlert: [40, 30, 40],
  pieceMove: [15],
  error: [80, 40, 80],
};

export function triggerHaptic(type: HapticType): void {
  if (!('vibrate' in navigator)) return;
  try {
    const pattern = HAPTIC_PATTERNS[type];
    navigator.vibrate(pattern);
  } catch {
    // Silently fail on devices that don't support vibration
  }
}
