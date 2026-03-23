import { useCallback, useRef } from 'react';

type SoundType = 'diceRoll' | 'capture' | 'pieceFinish' | 'habdAlert' | 'win' | 'lose' | 'tick' | 'gemEarn' | 'pieceMove' | 'click';

const SOUND_URLS: Record<SoundType, string> = {
  diceRoll: '/sounds/dice-roll.mp3',
  capture: '/sounds/capture.mp3',
  pieceFinish: '/sounds/piece-finish.mp3',
  habdAlert: '/sounds/habd-alert.mp3',
  win: '/sounds/win.mp3',
  lose: '/sounds/lose.mp3',
  tick: '/sounds/tick.mp3',
  gemEarn: '/sounds/gem-earn.mp3',
  pieceMove: '/sounds/piece-move.mp3',
  click: '/sounds/click.mp3',
};

export function useSound() {
  const mutedRef = useRef(false);
  const audioCache = useRef<Map<string, HTMLAudioElement>>(new Map());

  const playSound = useCallback((type: SoundType) => {
    if (mutedRef.current) return;
    try {
      let audio = audioCache.current.get(type);
      if (!audio) {
        audio = new Audio(SOUND_URLS[type]);
        audioCache.current.set(type, audio);
      }
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } catch {
      // Silently fail
    }
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    mutedRef.current = muted;
  }, []);

  return { playSound, setMuted, isMuted: mutedRef.current };
}
