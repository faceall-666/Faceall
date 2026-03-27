import React, { useMemo, useCallback } from 'react';
import { useHabdGame } from '@/contexts/HabdGameContext';
import HabdBoard from '@/components/habd/HabdBoard';
import HabdSeat from '@/components/habd/HabdSeat';
import HabdDiceButton from '@/components/habd/HabdDiceButton';
import { OpponentDice } from '@/components/habd/HabdDiceButton';
import HabdCommentary from '@/components/habd/HabdCommentary';
import HabdTurnOverlay from '@/components/habd/HabdTurnOverlay';
import HabdCardPopup from '@/components/habd/HabdCardPopup';
import HabdHabdOffer from '@/components/habd/HabdHabdOffer';
import HabdEmotePanel from '@/components/habd/HabdEmotePanel';
import HabdSpeechBubble from '@/components/habd/HabdSpeechBubble';
import { HABD_STRINGS } from '@shared/habd/habdStrings';
import '@/styles/habd-game.css';

// ─── Seat Position Mapping ───
// Maps seat indices to CSS grid areas for board-centric layout

// Board-4: Players sit at the 4 corners of the board
// Seat 0 (Blue): bottom-right
// Seat 1 (Red): top-right
// Seat 2 (Green): top-left
// Seat 3 (Gold): bottom-left

// Board-6: Players sit at 6 positions around the board
// Seats 0-3: same as board-4 corners
// Seat 4 (Purple): top-center
// Seat 5 (Orange): bottom-center

// Bubble position relative to seat
const BUBBLE_DIRECTION: Record<number, 'above' | 'below' | 'left' | 'right'> = {
  0: 'above', // bottom-right seat → bubble above
  1: 'below', // top-right seat → bubble below
  2: 'below', // top-left seat → bubble below
  3: 'above', // bottom-left seat → bubble above
  4: 'below', // top-center → bubble below
  5: 'above', // bottom-center → bubble above
};

export default function HabdPlayingPage() {
  const {
    matchState,
    myUserId,
    mySeatIndex,
    emoteEvents,
    isMuted,
    setMuted,
    showEmotePanel,
    setShowEmotePanel,
  } = useHabdGame();

  const { players, turnSeatIndex, diceValue, phase, habdCount, board } = matchState;
  const isBoard4 = board.size === 'board-4';
  const totalPieces = players[0]?.pieces.length || 2;

  // Group emote events by seat
  const emotesBySeat = useMemo(() => {
    const map: Record<number, typeof emoteEvents> = {};
    for (const evt of emoteEvents) {
      if (!map[evt.fromSeatIndex]) map[evt.fromSeatIndex] = [];
      map[evt.fromSeatIndex].push(evt);
    }
    return map;
  }, [emoteEvents]);

  const handleExitClick = useCallback(() => {
    // In real app: confirm and navigate away
    if (window.confirm('هل تريد الخروج من اللعبة؟')) {
      window.history.back();
    }
  }, []);

  return (
    <div className="habd-game-root">
      <div className="habd-composition">
        {/* ═══ Player Seats — Positioned Around Board ═══ */}
        {players.map(player => (
          <React.Fragment key={player.userId}>
            {/* Seat */}
            <HabdSeat
              player={player}
              isActive={player.seatIndex === turnSeatIndex}
              isMe={player.userId === myUserId}
              totalPieces={totalPieces}
            />

            {/* Speech bubbles anchored to this seat */}
            {emotesBySeat[player.seatIndex]?.map((evt, i) => (
              <div
                key={`bubble-${evt.timestamp}-${i}`}
                className={`habd-seat-pos--${player.seatIndex}`}
                style={{ position: 'relative', zIndex: 'var(--z-bubbles)' }}
              >
                <HabdSpeechBubble
                  event={evt}
                  position={BUBBLE_DIRECTION[player.seatIndex] || 'above'}
                />
              </div>
            ))}
          </React.Fragment>
        ))}

        {/* ═══ Board — Center of Everything ═══ */}
        <div className="habd-board-area">
          <div className="habd-board-wrap">
            <HabdBoard />

            {/* Dice — positioned near the active player's corner of the board */}
            <HabdDiceButton
              seatIndex={turnSeatIndex}
              isMyDice={turnSeatIndex === mySeatIndex}
            />

            {/* Opponent dice results (smaller, near their seat) */}
            {turnSeatIndex !== mySeatIndex && diceValue !== null && (
              <OpponentDice
                seatIndex={turnSeatIndex}
                value={diceValue}
              />
            )}
          </div>
        </div>

        {/* ═══ Chrome Buttons ═══ */}

        {/* Exit button — top left */}
        <div className="habd-chrome habd-chrome--top-left">
          <button className="habd-chrome-btn" onClick={handleExitClick} aria-label={HABD_STRINGS.ui.exit}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Mute button — top right */}
        <div className="habd-chrome habd-chrome--top-right">
          <button
            className="habd-chrome-btn"
            onClick={() => setMuted(!isMuted)}
            aria-label={isMuted ? HABD_STRINGS.ui.unmute : HABD_STRINGS.ui.mute}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {isMuted ? (
                <>
                  <line x1="1" y1="1" x2="23" y2="23" />
                  <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
                  <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2c0 .76-.12 1.49-.34 2.17" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </>
              ) : (
                <>
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Chat button — bottom right */}
        <div className="habd-chrome habd-chrome--bottom-right">
          <button
            className="habd-chrome-btn"
            onClick={() => setShowEmotePanel(true)}
            aria-label={HABD_STRINGS.ui.chat}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>

        {/* HABD count badge — bottom left */}
        {habdCount > 0 && (
          <div className="habd-chrome habd-chrome--bottom-left">
            <div className="habd-count-badge">
              <span>🃏</span>
              <span>{habdCount}</span>
            </div>
          </div>
        )}

        {/* Phase indicator — bottom center */}
        {phase !== 'rolling' && phase !== 'moving' && phase !== 'finished' && (
          <div className="habd-chrome habd-chrome--bottom-center">
            <div className="habd-count-badge" style={{ color: 'var(--habd-text)' }}>
              {HABD_STRINGS.phase[phase]}
            </div>
          </div>
        )}
      </div>

      {/* ═══ Overlays (outside grid) ═══ */}
      <HabdTurnOverlay />
      <HabdCommentary />
      <HabdHabdOffer />
      <HabdCardPopup />
      <HabdEmotePanel />
    </div>
  );
}
