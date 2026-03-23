import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useHabdGame } from '@/contexts/HabdGameContext';
import { HABD_STRINGS } from '@shared/habd/habdStrings';
import { triggerHaptic } from '@/lib/haptic';

// Dice face rotations to show each value
const FACE_ROTATIONS: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(0deg) rotateY(-90deg)',
  3: 'rotateX(-90deg) rotateY(0deg)',
  4: 'rotateX(90deg) rotateY(0deg)',
  5: 'rotateX(0deg) rotateY(90deg)',
  6: 'rotateX(0deg) rotateY(180deg)',
};

interface HabdDiceButtonProps {
  seatIndex: number;
  isMyDice: boolean;
  className?: string;
}

export default function HabdDiceButton({ seatIndex, isMyDice, className }: HabdDiceButtonProps) {
  const { matchState, roll, isMyTurn } = useHabdGame();
  const { diceValue, phase, consecutiveSixes, turnSeatIndex } = matchState;

  const [isRolling, setIsRolling] = useState(false);
  const [displayValue, setDisplayValue] = useState<number | null>(null);
  const prevDiceRef = useRef<number | null>(null);

  const canRoll = isMyDice && isMyTurn && phase === 'rolling' && !isRolling;
  const showDice = turnSeatIndex === seatIndex;

  // Handle dice value changes
  useEffect(() => {
    if (diceValue !== null && diceValue !== prevDiceRef.current) {
      setIsRolling(true);
      triggerHaptic('diceRoll');

      // Tumble animation duration
      const timer = setTimeout(() => {
        setIsRolling(false);
        setDisplayValue(diceValue);
        prevDiceRef.current = diceValue;
      }, 800);

      return () => clearTimeout(timer);
    } else if (diceValue === null) {
      setDisplayValue(null);
      prevDiceRef.current = null;
    }
  }, [diceValue]);

  const handleRoll = useCallback(() => {
    if (!canRoll) return;
    setIsRolling(true);
    roll();
  }, [canRoll, roll]);

  if (!showDice) return null;

  return (
    <div className={`habd-dice-container habd-dice-pos--${seatIndex}${canRoll ? ' habd-dice-container--interactive' : ''} ${className || ''}`}>
      {/* 3D Dice or Result Display */}
      {displayValue !== null && !isRolling ? (
        // Flat result display
        <div className={`habd-dice-result${displayValue === 6 ? ' habd-dice-result--six' : ''}`}>
          <DiceDots value={displayValue} />

          {/* Extra roll badge */}
          {consecutiveSixes > 0 && displayValue === 6 && (
            <span className="habd-dice-extra-badge">
              {consecutiveSixes === 1 ? HABD_STRINGS.dice.extraRoll : HABD_STRINGS.dice.doubleSix}
            </span>
          )}
        </div>
      ) : (
        // 3D Rolling Dice or Tap-to-Roll
        <button
          className={`habd-dice-btn${canRoll ? ' habd-dice-btn--can-roll' : ''}`}
          onClick={handleRoll}
          disabled={!canRoll}
          aria-label={HABD_STRINGS.dice.roll}
        >
          <div className={`habd-dice-cube${isRolling ? ' habd-dice-cube--rolling' : ''}`}>
            {/* All 6 faces */}
            {[1, 2, 3, 4, 5, 6].map(face => (
              <div key={face} className={`habd-dice-face habd-dice-face--${face}`}>
                <DiceDots value={face} />
              </div>
            ))}
          </div>
        </button>
      )}

      {/* Roll prompt */}
      {canRoll && !isRolling && displayValue === null && (
        <span className="habd-dice-label">{HABD_STRINGS.dice.roll}</span>
      )}
    </div>
  );
}

// ─── Dice Dots SVG ───

function DiceDots({ value }: { value: number }) {
  const dotSize = 5;
  const positions: Record<number, [number, number][]> = {
    1: [[18, 18]],
    2: [[10, 10], [26, 26]],
    3: [[10, 10], [18, 18], [26, 26]],
    4: [[10, 10], [26, 10], [10, 26], [26, 26]],
    5: [[10, 10], [26, 10], [18, 18], [10, 26], [26, 26]],
    6: [[10, 10], [26, 10], [10, 18], [26, 18], [10, 26], [26, 26]],
  };

  const dots = positions[value] || [];

  return (
    <svg viewBox="0 0 36 36" width="100%" height="100%">
      {dots.map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={dotSize}
          fill="#1A1A1A"
        />
      ))}
    </svg>
  );
}

// ─── Opponent Dice Display ───
// Shows the opponent's last dice roll near their seat

interface OpponentDiceProps {
  seatIndex: number;
  value: number | null;
}

export function OpponentDice({ seatIndex, value }: OpponentDiceProps) {
  if (value === null) return null;

  return (
    <div className={`habd-dice-container habd-dice-pos--${seatIndex}`}>
      <div className={`habd-dice-result${value === 6 ? ' habd-dice-result--six' : ''}`} style={{ width: 32, height: 32 }}>
        <DiceDots value={value} />
      </div>
    </div>
  );
}
