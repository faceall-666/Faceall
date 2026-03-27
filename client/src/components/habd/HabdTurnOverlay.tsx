import React, { useState, useEffect, useRef } from 'react';
import { useHabdGame } from '@/contexts/HabdGameContext';
import { HABD_STRINGS, formatString } from '@shared/habd/habdStrings';

export default function HabdTurnOverlay() {
  const { matchState, myUserId } = useHabdGame();
  const [visible, setVisible] = useState(false);
  const [text, setText] = useState('');
  const prevTurnRef = useRef<string>(matchState.turnUserId);

  useEffect(() => {
    if (matchState.turnUserId === prevTurnRef.current) return;
    prevTurnRef.current = matchState.turnUserId;

    const isMyTurn = matchState.turnUserId === myUserId;
    const turnPlayer = matchState.players.find(p => p.userId === matchState.turnUserId);

    if (isMyTurn) {
      setText(HABD_STRINGS.turn.yourTurn);
    } else if (turnPlayer) {
      setText(formatString(HABD_STRINGS.turn.opponentTurn, { name: turnPlayer.displayName }));
    }

    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 2000);
    return () => clearTimeout(timer);
  }, [matchState.turnUserId, myUserId, matchState.players]);

  if (!visible) return null;

  return (
    <div className="habd-turn-toast" role="alert">
      {text}
    </div>
  );
}
