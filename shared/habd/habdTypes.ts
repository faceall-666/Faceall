// ─── Board Types ───

export type BoardSize = 'board-4' | 'board-6';

export interface HabdCell {
  id: string;
  x: number;
  y: number;
  type: 'track' | 'home' | 'jail' | 'center';
  armIndex: number;
  isSafe: boolean;
  isStart: boolean;
  color?: string;
}

export interface HabdBoard {
  size: BoardSize;
  gridSize: number; // 15 for board-4, 19 for board-6
  cells: Record<string, HabdCell>;
  trackCellIds: string[];
  homePaths: Record<number, string[]>; // seatIndex → homePathCellIds
  jailCells: Record<number, string[]>; // seatIndex → jailCellIds
  startCellIds: Record<number, string>; // seatIndex → startCellId
}

// ─── Piece Types ───

export interface HabdPiece {
  id: string;
  playerId: string;
  seatIndex: number;
  cellId: string | null; // null = in jail
  isHome: boolean;
  homeProgress: number; // 0 = not on home path, 1-5/6 = position on home path
}

// ─── Player Types ───

export interface HabdPlayerState {
  userId: string;
  displayName: string;
  seatIndex: number;
  teamIndex: number | null;
  pieces: HabdPiece[];
  hasLeft: boolean;
  isBot: boolean;
  avatarId: string;
  frameId: string;
  piecesFinished: number;
  isDisconnected: boolean;
}

// ─── Match State ───

export type MatchPhase =
  | 'rolling'
  | 'moving'
  | 'habd-offer'
  | 'card-reveal'
  | 'card-showing'
  | 'card-resolve'
  | 'finished';

export interface HabdMatchState {
  matchId: string;
  roomId: string;
  boardSize: BoardSize;
  phase: MatchPhase;
  turnUserId: string;
  turnSeatIndex: number;
  diceValue: number | null;
  players: HabdPlayerState[];
  board: HabdBoard;
  eventLog: HabdEventLogItem[];
  habdOffered: boolean;
  habdCount: number;
  lastCardResult: HabdCardResult | null;
  availablePieceIds: string[];
  consecutiveSixes: number;
  round: number;
  winnerId: string | null;
  winnerSeatIndex: number | null;
}

// ─── Event Types ───

export type HabdEventType =
  | 'roll'
  | 'move'
  | 'capture'
  | 'piece-finish'
  | 'habd-accept'
  | 'habd-skip'
  | 'card-played'
  | 'extra-roll'
  | 'double-six'
  | 'win'
  | 'disconnect'
  | 'reconnect'
  | 'emote'
  | 'message'
  | 'gift';

export interface HabdEventLogItem {
  id: string;
  type: HabdEventType;
  userId: string;
  seatIndex: number;
  timestamp: number;
  data?: Record<string, unknown>;
}

// ─── Card Types ───

export type HabdCardType =
  | 'swap'
  | 'shield'
  | 'boost'
  | 'freeze'
  | 'retreat'
  | 'teleport'
  | 'mirror'
  | 'bomb'
  | 'spy'
  | 'gift'
  | 'thief'
  | 'wall'
  | 'double';

export interface HabdCard {
  type: HabdCardType;
  nameAr: string;
  descriptionAr: string;
  emoji: string;
  targetType: 'self' | 'opponent' | 'piece' | 'none';
}

export interface HabdCardResult {
  card: HabdCard;
  playedByUserId: string;
  targetUserId?: string;
  targetPieceId?: string;
  resolved: boolean;
}

// ─── Emote/Social Types ───

export interface EmoteEvent {
  fromUserId: string;
  fromSeatIndex: number;
  toUserId?: string;
  toSeatIndex?: number;
  type: 'emote' | 'message' | 'gift';
  content: string;
  timestamp: number;
}

// ─── Seat Colors ───

export const SEAT_COLORS: Record<number, { main: string; light: string; dark: string; name: string }> = {
  0: { main: '#3B78B8', light: '#5A9AD8', dark: '#2A5A8A', name: 'blue' },
  1: { main: '#C83030', light: '#E04848', dark: '#A02020', name: 'red' },
  2: { main: '#2E8B4E', light: '#3EAB6E', dark: '#1E6B3E', name: 'green' },
  3: { main: '#D4960A', light: '#E8B030', dark: '#B07808', name: 'gold' },
  4: { main: '#8B5CF6', light: '#A78BFA', dark: '#6D3ED8', name: 'purple' },
  5: { main: '#FF8C00', light: '#FFA830', dark: '#D07000', name: 'orange' },
};

export const SEAT_COUNT: Record<BoardSize, number> = {
  'board-4': 4,
  'board-6': 6,
};
