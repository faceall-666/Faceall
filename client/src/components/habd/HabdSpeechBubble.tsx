import React, { useState, useEffect } from 'react';
import type { EmoteEvent } from '@shared/habd/habdTypes';
import { INSTANT_MESSAGES } from '@shared/emotes';
import { BUBBLE_DURATION_MS } from '@shared/emotes';

interface HabdSpeechBubbleProps {
  event: EmoteEvent;
  position: 'above' | 'below' | 'left' | 'right';
}

export default function HabdSpeechBubble({ event, position }: HabdSpeechBubbleProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setExiting(true), BUBBLE_DURATION_MS - 300);
    return () => clearTimeout(timer);
  }, []);

  // Resolve content
  let content: string;
  if (event.type === 'message') {
    const msg = INSTANT_MESSAGES.find(m => m.id === event.content);
    content = msg?.textAr || event.content;
  } else if (event.type === 'gift') {
    content = `🎁`;
  } else {
    content = event.content;
  }

  const isEmote = event.type === 'emote' || event.type === 'gift';
  const dirClass = `habd-bubble--${position}`;

  return (
    <div className={`habd-bubble ${dirClass}${isEmote ? ' habd-bubble--emote' : ''}${exiting ? ' habd-bubble--exiting' : ''}`}>
      {content}
    </div>
  );
}
