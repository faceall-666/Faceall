import React from 'react';
import { SEAT_COLORS } from '@shared/habd/habdTypes';
import type { HabdPlayerState } from '@shared/habd/habdTypes';
import { HABD_STRINGS } from '@shared/habd/habdStrings';

interface HabdSeatProps {
  player: HabdPlayerState;
  isActive: boolean;
  isMe: boolean;
  totalPieces: number;
}

export default function HabdSeat({ player, isActive, isMe, totalPieces }: HabdSeatProps) {
  const color = SEAT_COLORS[player.seatIndex];
  if (!color) return null;

  const displayName = isMe
    ? HABD_STRINGS.player.you
    : player.isBot
    ? HABD_STRINGS.player.bot
    : player.displayName;

  return (
    <div
      className={`habd-seat habd-seat-pos--${player.seatIndex}${isActive ? ' habd-seat--active' : ''}${player.isDisconnected ? ' habd-seat--disconnected' : ''}`}
      style={{ color: color.main, borderColor: isActive ? undefined : `${color.main}40` }}
    >
      {/* Avatar */}
      <div className="habd-seat__avatar" style={{ borderColor: color.main }}>
        <div
          className="habd-seat__avatar-placeholder"
          style={{ background: color.dark }}
        >
          {player.isBot ? '🐪' : displayName.charAt(0)}
        </div>

        {/* Disconnect badge */}
        {player.isDisconnected && (
          <div className="habd-seat__disconnect-badge" title={HABD_STRINGS.player.disconnected}>
            ⚡
          </div>
        )}
      </div>

      {/* Info */}
      <div className="habd-seat__info">
        <span className="habd-seat__name">{displayName}</span>

        {/* Progress dots */}
        <div className="habd-seat__progress">
          {Array.from({ length: totalPieces }).map((_, i) => (
            <div
              key={i}
              className={`habd-seat__progress-dot${i < player.piecesFinished ? ' habd-seat__progress-dot--filled' : ''}`}
              style={i < player.piecesFinished ? { background: color.main } : undefined}
            />
          ))}
        </div>

        {/* Status line */}
        {isActive && (
          <span className="habd-seat__status" style={{ color: color.light }}>
            {isMe ? HABD_STRINGS.turn.yourTurn : HABD_STRINGS.turn.waiting}
          </span>
        )}
      </div>
    </div>
  );
}
