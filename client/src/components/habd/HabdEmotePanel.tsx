import React, { useState, useCallback } from 'react';
import { useHabdGame } from '@/contexts/HabdGameContext';
import { EMOTE_STICKERS, INSTANT_MESSAGES, GIFT_TYPES } from '@shared/emotes';
import { HABD_STRINGS } from '@shared/habd/habdStrings';

type Tab = 'emotes' | 'messages' | 'gifts';

export default function HabdEmotePanel() {
  const { showEmotePanel, setShowEmotePanel, sendEmote, sendMessage, sendGift, matchState, myUserId } = useHabdGame();
  const [activeTab, setActiveTab] = useState<Tab>('emotes');
  const [selectedGiftTarget, setSelectedGiftTarget] = useState<string | null>(null);

  const opponents = matchState.players.filter(p => p.userId !== myUserId && !p.hasLeft);

  const handleEmote = useCallback((emoji: string) => {
    sendEmote(emoji);
    setShowEmotePanel(false);
  }, [sendEmote, setShowEmotePanel]);

  const handleMessage = useCallback((msgId: string) => {
    sendMessage(msgId);
    setShowEmotePanel(false);
  }, [sendMessage, setShowEmotePanel]);

  const handleGift = useCallback((giftId: string) => {
    if (selectedGiftTarget) {
      sendGift(giftId, selectedGiftTarget);
      setShowEmotePanel(false);
      setSelectedGiftTarget(null);
    }
  }, [sendGift, selectedGiftTarget, setShowEmotePanel]);

  if (!showEmotePanel) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="habd-emote-panel-backdrop" onClick={() => setShowEmotePanel(false)} />

      {/* Panel */}
      <div className="habd-emote-panel">
        <div className="habd-emote-panel__handle" />

        {/* Tabs */}
        <div className="habd-emote-panel__tabs">
          {(['emotes', 'messages', 'gifts'] as Tab[]).map(tab => (
            <button
              key={tab}
              className={`habd-emote-panel__tab${activeTab === tab ? ' habd-emote-panel__tab--active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'emotes' ? HABD_STRINGS.ui.emotes : tab === 'messages' ? HABD_STRINGS.ui.messages : HABD_STRINGS.ui.gifts}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'emotes' && (
          <div className="habd-emote-panel__grid">
            {EMOTE_STICKERS.map(sticker => (
              <button
                key={sticker.id}
                className="habd-emote-panel__item"
                onClick={() => handleEmote(sticker.label)}
              >
                {sticker.label}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="habd-emote-panel__messages">
            {INSTANT_MESSAGES.map(msg => (
              <button
                key={msg.id}
                className="habd-emote-panel__msg-btn"
                onClick={() => handleMessage(msg.id)}
              >
                {msg.textAr}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'gifts' && (
          <div>
            {/* Target selector */}
            {!selectedGiftTarget && (
              <div className="habd-emote-panel__messages">
                {opponents.map(opp => (
                  <button
                    key={opp.userId}
                    className="habd-emote-panel__msg-btn"
                    onClick={() => setSelectedGiftTarget(opp.userId)}
                  >
                    🎁 {opp.displayName}
                  </button>
                ))}
              </div>
            )}

            {/* Gift grid */}
            {selectedGiftTarget && (
              <div className="habd-emote-panel__grid">
                {GIFT_TYPES.map(gift => (
                  <button
                    key={gift.id}
                    className="habd-emote-panel__item"
                    onClick={() => handleGift(gift.id)}
                    style={{ flexDirection: 'column', fontSize: '20px' }}
                  >
                    <span>{gift.emoji}</span>
                    <span style={{ fontSize: '9px', color: 'var(--habd-text-dim)' }}>{gift.nameAr}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
