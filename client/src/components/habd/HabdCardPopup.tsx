import React from 'react';
import { useHabdGame } from '@/contexts/HabdGameContext';
import { HABD_STRINGS } from '@shared/habd/habdStrings';

export default function HabdCardPopup() {
  const { matchState, continueAfterCard, selectTarget, myUserId } = useHabdGame();
  const { lastCardResult, phase, players } = matchState;

  if (!lastCardResult || (phase !== 'card-reveal' && phase !== 'card-showing' && phase !== 'card-resolve')) {
    return null;
  }

  const { card, playedByUserId, resolved } = lastCardResult;
  const isMyCard = playedByUserId === myUserId;
  const needsTarget = card.targetType === 'opponent' || card.targetType === 'piece';
  const opponents = players.filter(p => p.userId !== playedByUserId && !p.hasLeft);

  return (
    <div className="habd-card-overlay" onClick={resolved ? continueAfterCard : undefined}>
      <div className="habd-card" onClick={e => e.stopPropagation()}>
        <div className="habd-card__emoji">{card.emoji}</div>
        <div className="habd-card__name">{card.nameAr}</div>
        <div className="habd-card__desc">{card.descriptionAr}</div>

        {/* Target selection for cards that need it */}
        {isMyCard && needsTarget && !resolved && (
          <div className="habd-card__actions" style={{ flexDirection: 'column' }}>
            {opponents.map(opp => (
              <button
                key={opp.userId}
                className="habd-card__btn habd-card__btn--secondary"
                onClick={() => selectTarget(opp.userId)}
              >
                {opp.displayName}
              </button>
            ))}
          </div>
        )}

        {/* Continue button when resolved or self-targeting */}
        {(resolved || card.targetType === 'self' || card.targetType === 'none') && (
          <div className="habd-card__actions">
            <button
              className="habd-card__btn habd-card__btn--primary"
              onClick={continueAfterCard}
            >
              {HABD_STRINGS.turn.waiting === 'انتظر...' ? 'متابعة' : 'Continue'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
