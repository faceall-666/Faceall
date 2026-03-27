import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import type { HabdMatchState, MatchPhase, EmoteEvent } from '@shared/habd/habdTypes';
import { createBoard } from '@shared/habd/habdBoard';
import { BUBBLE_DURATION_MS } from '@shared/emotes';

// ─── Context Types ───

interface HabdGameContextValue {
  matchState: HabdMatchState;
  myUserId: string;
  mySeatIndex: number;

  // Actions
  roll: () => void;
  selectPiece: (pieceId: string) => void;
  habdAccept: () => void;
  habdSkip: () => void;
  selectTarget: (userId: string, pieceId?: string) => void;
  continueAfterCard: () => void;

  // Social
  sendEmote: (content: string) => void;
  sendMessage: (messageId: string) => void;
  sendGift: (giftId: string, toUserId: string) => void;
  emoteEvents: EmoteEvent[];

  // UI State
  isMyTurn: boolean;
  isMuted: boolean;
  setMuted: (muted: boolean) => void;
  showEmotePanel: boolean;
  setShowEmotePanel: (show: boolean) => void;
}

const HabdGameContext = createContext<HabdGameContextValue | null>(null);

export function useHabdGame(): HabdGameContextValue {
  const ctx = useContext(HabdGameContext);
  if (!ctx) throw new Error('useHabdGame must be used within HabdGameProvider');
  return ctx;
}

// ─── Demo/Mock State Generator ───

function createDemoMatchState(boardSize: 'board-4' | 'board-6' = 'board-4'): HabdMatchState {
  const board = createBoard(boardSize);
  const playerCount = boardSize === 'board-4' ? 4 : 6;

  const players = Array.from({ length: playerCount }, (_, i) => {
    const userId = `player-${i}`;
    const pieces = [
      {
        id: `p${i}-0`,
        playerId: userId,
        seatIndex: i,
        cellId: i === 0 ? board.trackCellIds[3] : null,
        isHome: false,
        homeProgress: 0,
      },
      {
        id: `p${i}-1`,
        playerId: userId,
        seatIndex: i,
        cellId: null,
        isHome: false,
        homeProgress: 0,
      },
    ];

    return {
      userId,
      displayName: ['فيصل', 'هبودي', 'سارة', 'محمد', 'نورة', 'خالد'][i] || `لاعب ${i + 1}`,
      seatIndex: i,
      teamIndex: null,
      pieces,
      hasLeft: false,
      isBot: i === 1,
      avatarId: `avatar-${i}`,
      frameId: 'default',
      piecesFinished: i === 0 ? 1 : 0,
      isDisconnected: false,
    };
  });

  return {
    matchId: 'demo-match',
    roomId: 'demo-room',
    boardSize,
    phase: 'rolling',
    turnUserId: 'player-0',
    turnSeatIndex: 0,
    diceValue: null,
    players,
    board,
    eventLog: [],
    habdOffered: false,
    habdCount: 0,
    lastCardResult: null,
    availablePieceIds: [],
    consecutiveSixes: 0,
    round: 1,
    winnerId: null,
    winnerSeatIndex: null,
  };
}

// ─── Provider ───

interface HabdGameProviderProps {
  children: React.ReactNode;
  roomId?: string;
  boardSize?: 'board-4' | 'board-6';
  isDemo?: boolean;
}

export function HabdGameProvider({ children, boardSize = 'board-4', isDemo = true }: HabdGameProviderProps) {
  const [matchState, setMatchState] = useState<HabdMatchState>(() => createDemoMatchState(boardSize));
  const [emoteEvents, setEmoteEvents] = useState<EmoteEvent[]>([]);
  const [isMuted, setMuted] = useState(false);
  const [showEmotePanel, setShowEmotePanel] = useState(false);

  const myUserId = 'player-0';
  const mySeatIndex = 0;
  const isMyTurn = matchState.turnUserId === myUserId;

  // Dice roll with realistic simulation
  const roll = useCallback(() => {
    if (!isDemo) return; // In real mode, this would call tRPC

    const diceValue = Math.floor(Math.random() * 6) + 1;

    setMatchState(prev => ({
      ...prev,
      diceValue,
      phase: 'moving' as MatchPhase,
      availablePieceIds: diceValue === 6
        ? prev.players[prev.turnSeatIndex].pieces.map(p => p.id)
        : prev.players[prev.turnSeatIndex].pieces.filter(p => p.cellId !== null).map(p => p.id),
      consecutiveSixes: diceValue === 6 ? prev.consecutiveSixes + 1 : 0,
      eventLog: [
        ...prev.eventLog,
        {
          id: `evt-${Date.now()}`,
          type: 'roll' as const,
          userId: prev.turnUserId,
          seatIndex: prev.turnSeatIndex,
          timestamp: Date.now(),
          data: { value: diceValue },
        },
      ],
    }));

    // If 6, allow habd offer after a delay
    if (diceValue === 6) {
      setTimeout(() => {
        setMatchState(prev => ({
          ...prev,
          habdOffered: true,
          phase: 'habd-offer' as MatchPhase,
        }));
      }, 1500);
    }
  }, [isDemo]);

  const selectPiece = useCallback((pieceId: string) => {
    setMatchState(prev => {
      // Simple piece movement simulation
      const playerIdx = prev.players.findIndex(p => p.pieces.some(pc => pc.id === pieceId));
      if (playerIdx === -1) return prev;

      const updatedPlayers = [...prev.players];
      const player = { ...updatedPlayers[playerIdx] };
      const pieces = [...player.pieces];
      const pieceIdx = pieces.findIndex(p => p.id === pieceId);
      const piece = { ...pieces[pieceIdx] };

      if (piece.cellId === null && prev.diceValue === 6) {
        // Move from jail to start
        piece.cellId = prev.board.startCellIds[player.seatIndex];
      } else if (piece.cellId) {
        // Move forward on track
        const trackIdx = prev.board.trackCellIds.indexOf(piece.cellId);
        if (trackIdx >= 0 && prev.diceValue) {
          const newIdx = (trackIdx + prev.diceValue) % prev.board.trackCellIds.length;
          piece.cellId = prev.board.trackCellIds[newIdx];
        }
      }

      pieces[pieceIdx] = piece;
      player.pieces = pieces;
      updatedPlayers[playerIdx] = player;

      // Advance turn
      const nextSeat = (prev.turnSeatIndex + 1) % prev.players.length;
      const nextPlayer = prev.players[nextSeat];

      return {
        ...prev,
        players: updatedPlayers,
        phase: 'rolling' as MatchPhase,
        turnUserId: nextPlayer.userId,
        turnSeatIndex: nextSeat,
        diceValue: null,
        availablePieceIds: [],
        consecutiveSixes: 0,
      };
    });
  }, []);

  const habdAccept = useCallback(() => {
    setMatchState(prev => ({
      ...prev,
      habdOffered: false,
      habdCount: prev.habdCount + 1,
      phase: 'card-reveal' as MatchPhase,
      lastCardResult: {
        card: { type: 'boost', nameAr: 'تسريع', descriptionAr: 'تقدّم 6 خطوات إضافية', emoji: '⚡', targetType: 'self' },
        playedByUserId: prev.turnUserId,
        resolved: false,
      },
    }));
  }, []);

  const habdSkip = useCallback(() => {
    setMatchState(prev => ({
      ...prev,
      habdOffered: false,
      phase: 'moving' as MatchPhase,
    }));
  }, []);

  const selectTarget = useCallback((_userId: string, _pieceId?: string) => {
    setMatchState(prev => ({
      ...prev,
      phase: 'moving' as MatchPhase,
      lastCardResult: prev.lastCardResult ? { ...prev.lastCardResult, resolved: true } : null,
    }));
  }, []);

  const continueAfterCard = useCallback(() => {
    setMatchState(prev => ({
      ...prev,
      phase: 'moving' as MatchPhase,
      lastCardResult: null,
    }));
  }, []);

  // Social actions
  const emoteTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const addEmoteEvent = useCallback((event: EmoteEvent) => {
    setEmoteEvents(prev => [...prev, event]);
    setTimeout(() => {
      setEmoteEvents(prev => prev.filter(e => e !== event));
    }, BUBBLE_DURATION_MS);
  }, []);

  const sendEmote = useCallback((content: string) => {
    addEmoteEvent({
      fromUserId: myUserId,
      fromSeatIndex: mySeatIndex,
      type: 'emote',
      content,
      timestamp: Date.now(),
    });
  }, [addEmoteEvent, myUserId, mySeatIndex]);

  const sendMessage = useCallback((messageId: string) => {
    addEmoteEvent({
      fromUserId: myUserId,
      fromSeatIndex: mySeatIndex,
      type: 'message',
      content: messageId,
      timestamp: Date.now(),
    });
  }, [addEmoteEvent, myUserId, mySeatIndex]);

  const sendGift = useCallback((giftId: string, toUserId: string) => {
    const toPlayer = matchState.players.find(p => p.userId === toUserId);
    addEmoteEvent({
      fromUserId: myUserId,
      fromSeatIndex: mySeatIndex,
      toUserId,
      toSeatIndex: toPlayer?.seatIndex,
      type: 'gift',
      content: giftId,
      timestamp: Date.now(),
    });
  }, [addEmoteEvent, myUserId, mySeatIndex, matchState.players]);

  // Simulate opponent turns in demo mode
  useEffect(() => {
    if (!isDemo || matchState.turnUserId === myUserId) return;
    if (matchState.phase !== 'rolling') return;

    const timer = setTimeout(() => {
      // Auto-roll for opponent
      const diceValue = Math.floor(Math.random() * 6) + 1;
      setMatchState(prev => {
        const currentPlayer = prev.players[prev.turnSeatIndex];
        const movablePieces = currentPlayer.pieces.filter(p => p.cellId !== null || diceValue === 6);

        return {
          ...prev,
          diceValue,
          phase: 'moving' as MatchPhase,
          eventLog: [
            ...prev.eventLog,
            {
              id: `evt-${Date.now()}`,
              type: 'roll' as const,
              userId: prev.turnUserId,
              seatIndex: prev.turnSeatIndex,
              timestamp: Date.now(),
              data: { value: diceValue },
            },
          ],
        };
      });

      // Auto-move after a short delay
      setTimeout(() => {
        setMatchState(prev => {
          const currentPlayer = prev.players[prev.turnSeatIndex];
          const piece = currentPlayer.pieces.find(p => p.cellId !== null) || currentPlayer.pieces[0];

          if (piece) {
            const updatedPlayers = [...prev.players];
            const player = { ...updatedPlayers[prev.turnSeatIndex] };
            const pieces = [...player.pieces];
            const pieceIdx = pieces.findIndex(p => p.id === piece.id);
            const updatedPiece = { ...pieces[pieceIdx] };

            if (updatedPiece.cellId === null && prev.diceValue === 6) {
              updatedPiece.cellId = prev.board.startCellIds[player.seatIndex];
            } else if (updatedPiece.cellId && prev.diceValue) {
              const trackIdx = prev.board.trackCellIds.indexOf(updatedPiece.cellId);
              if (trackIdx >= 0) {
                const newIdx = (trackIdx + prev.diceValue) % prev.board.trackCellIds.length;
                updatedPiece.cellId = prev.board.trackCellIds[newIdx];
              }
            }

            pieces[pieceIdx] = updatedPiece;
            player.pieces = pieces;
            updatedPlayers[prev.turnSeatIndex] = player;

            const nextSeat = (prev.turnSeatIndex + 1) % prev.players.length;
            return {
              ...prev,
              players: updatedPlayers,
              phase: 'rolling' as MatchPhase,
              turnUserId: prev.players[nextSeat].userId,
              turnSeatIndex: nextSeat,
              diceValue: null,
              availablePieceIds: [],
            };
          }

          const nextSeat = (prev.turnSeatIndex + 1) % prev.players.length;
          return {
            ...prev,
            phase: 'rolling' as MatchPhase,
            turnUserId: prev.players[nextSeat].userId,
            turnSeatIndex: nextSeat,
            diceValue: null,
          };
        });
      }, 800);
    }, 1200);

    return () => clearTimeout(timer);
  }, [isDemo, matchState.turnUserId, matchState.phase, myUserId]);

  const value: HabdGameContextValue = {
    matchState,
    myUserId,
    mySeatIndex,
    roll,
    selectPiece,
    habdAccept,
    habdSkip,
    selectTarget,
    continueAfterCard,
    sendEmote,
    sendMessage,
    sendGift,
    emoteEvents,
    isMyTurn,
    isMuted,
    setMuted,
    showEmotePanel,
    setShowEmotePanel,
  };

  return (
    <HabdGameContext.Provider value={value}>
      {children}
    </HabdGameContext.Provider>
  );
}
