import React from 'react';
import { useHabdGame } from '@/contexts/HabdGameContext';
import { HABD_STRINGS } from '@shared/habd/habdStrings';
import { triggerHaptic } from '@/lib/haptic';

export default function HabdHabdOffer() {
  const { matchState, habdAccept, habdSkip, isMyTurn } = useHabdGame();

  if (!matchState.habdOffered || !isMyTurn) return null;

  const handleAccept = () => {
    triggerHaptic('habdAlert');
    habdAccept();
  };

  return (
    <div className="habd-offer">
      <span className="habd-offer__label">{HABD_STRINGS.habd.offer}</span>
      <button className="habd-offer__btn habd-offer__btn--accept" onClick={handleAccept}>
        {HABD_STRINGS.habd.accept}
      </button>
      <button className="habd-offer__btn habd-offer__btn--skip" onClick={habdSkip}>
        {HABD_STRINGS.habd.skip}
      </button>
    </div>
  );
}
