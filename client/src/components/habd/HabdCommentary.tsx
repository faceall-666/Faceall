import React, { useState, useEffect, useRef } from 'react';
import { useHabdGame } from '@/contexts/HabdGameContext';
import { getCommentary } from '@/lib/habdCommentary';
import { HABODI_FALLBACK } from '@shared/hebodyImages';
import type { HabdEventType } from '@shared/habd/habdTypes';

export default function HabdCommentary() {
  const { matchState } = useHabdGame();
  const [visible, setVisible] = useState(false);
  const [text, setText] = useState('');
  const [expression, setExpression] = useState('neutral');
  const lastEventIdRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const lastEvent = matchState.eventLog[matchState.eventLog.length - 1];
    if (!lastEvent || lastEvent.id === lastEventIdRef.current) return;

    lastEventIdRef.current = lastEvent.id;
    const diceValue = lastEvent.data?.value as number | undefined;
    const commentary = getCommentary(lastEvent.type as HabdEventType, diceValue);

    if (!commentary) return;

    setText(commentary.text);
    setExpression(commentary.expression);
    setVisible(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(false), commentary.duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [matchState.eventLog]);

  if (!visible) return null;

  return (
    <div className="habd-commentary" role="status" aria-live="polite">
      <span className="habd-commentary__habodi" role="img" aria-label="Habodi">
        {HABODI_FALLBACK}
      </span>
      <span className="habd-commentary__text">{text}</span>
    </div>
  );
}
