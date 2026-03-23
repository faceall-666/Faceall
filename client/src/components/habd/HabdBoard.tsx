import React, { useMemo, useCallback } from 'react';
import { useHabdGame } from '@/contexts/HabdGameContext';
import { SEAT_COLORS } from '@shared/habd/habdTypes';
import type { HabdBoard as HabdBoardType, HabdCell, HabdPiece } from '@shared/habd/habdTypes';

// ─── Board Geometry Constants ───

const CELL_SIZE_4 = 1; // Each cell is 1 unit in the 15×15 grid
const CELL_SIZE_6 = 1;
const BOARD_PADDING = 0.3;

// ─── Quad Board (15×15) Track Positions ───
// Ludo-style track: each arm has 3 columns, center crossing

function getTrackPosition4(index: number): { x: number; y: number } {
  // 52 cells, 13 per arm
  // Arm 0 (Blue, bottom-right): starts bottom, goes up on right side
  // Arm 1 (Red, top-right): starts right, goes left on top
  // Arm 2 (Green, top-left): starts top, goes down on left side
  // Arm 3 (Gold, bottom-left): starts left, goes right on bottom

  const arm = Math.floor(index / 13);
  const pos = index % 13;

  // Each arm's track cells laid out on the 15×15 grid
  const armTracks: [number, number][][] = [
    // Arm 0 (Blue): bottom-right quadrant, entry from bottom
    [[8,13],[8,12],[8,11],[8,10],[8,9],[8,8],[9,8],[10,8],[11,8],[12,8],[13,8],[13,7],[13,6]],
    // Arm 1 (Red): top-right quadrant, entry from right
    [[13,6],[12,6],[11,6],[10,6],[9,6],[8,6],[8,5],[8,4],[8,3],[8,2],[8,1],[7,1],[6,1]],
    // Arm 2 (Green): top-left quadrant, entry from top
    [[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[5,6],[4,6],[3,6],[2,6],[1,6],[1,7],[1,8]],
    // Arm 3 (Gold): bottom-left quadrant, entry from left
    [[1,8],[2,8],[3,8],[4,8],[5,8],[6,8],[6,9],[6,10],[6,11],[6,12],[6,13],[7,13],[8,13]],
  ];

  const [x, y] = armTracks[arm][pos];
  return { x, y };
}

// Home path positions (5 cells leading to center, colored)
function getHomePath4(seat: number): { x: number; y: number }[] {
  const paths: [number, number][][] = [
    // Blue (seat 0): enters from bottom-right, goes up in column 7
    [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],
    // Red (seat 1): enters from top-right, goes left in row 7
    [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],
    // Green (seat 2): enters from top-left, goes down in column 7
    [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
    // Gold (seat 3): enters from bottom-left, goes right in row 7
    [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
  ];
  return paths[seat].map(([x, y]) => ({ x, y }));
}

// Jail positions (2×2 circles in each quadrant corner)
function getJailPositions4(seat: number): { x: number; y: number }[] {
  const jails: [number, number][][] = [
    // Blue (seat 0): bottom-right quadrant
    [[10, 10.5], [12, 10.5], [10, 12.5], [12, 12.5]],
    // Red (seat 1): top-right quadrant
    [[10, 2.5], [12, 2.5], [10, 4.5], [12, 4.5]],
    // Green (seat 2): top-left quadrant
    [[2, 2.5], [4, 2.5], [2, 4.5], [4, 4.5]],
    // Gold (seat 3): bottom-left quadrant
    [[2, 10.5], [4, 10.5], [2, 12.5], [4, 12.5]],
  ];
  return jails[seat].map(([x, y]) => ({ x, y }));
}

// Start cell track indices per seat
const START_INDICES_4: Record<number, number> = { 0: 0, 1: 13, 2: 26, 3: 39 };

// Safe cell indices (start + mid-arm star)
const SAFE_INDICES_4 = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

// ─── SVG Board Component ───

interface HabdBoardProps {
  className?: string;
}

export default function HabdBoard({ className }: HabdBoardProps) {
  const { matchState, selectPiece, myUserId } = useHabdGame();
  const { board, players, availablePieceIds, phase } = matchState;
  const isBoard4 = board.size === 'board-4';
  const gridSize = isBoard4 ? 15 : 19;
  const viewBox = `0 0 ${gridSize} ${gridSize}`;

  // Collect all pieces with their positions
  const piecePositions = useMemo(() => {
    const positions: { piece: HabdPiece; x: number; y: number; color: string }[] = [];

    for (const player of players) {
      const color = SEAT_COLORS[player.seatIndex]?.main || '#888';

      for (const piece of player.pieces) {
        let pos: { x: number; y: number } | null = null;

        if (piece.cellId === null) {
          // In jail
          const jailPositions = isBoard4 ? getJailPositions4(player.seatIndex) : getJailPositions4(player.seatIndex);
          const jailIdx = player.pieces.indexOf(piece);
          if (jailPositions[jailIdx]) {
            pos = jailPositions[jailIdx];
          }
        } else if (piece.cellId.startsWith('h')) {
          // On home path
          const homePath = isBoard4 ? getHomePath4(player.seatIndex) : getHomePath4(player.seatIndex);
          const homeIdx = parseInt(piece.cellId.split('_')[1]);
          if (homePath[homeIdx]) {
            pos = homePath[homeIdx];
          }
        } else if (piece.cellId.startsWith('t')) {
          // On track
          const trackIdx = parseInt(piece.cellId.substring(1));
          pos = isBoard4 ? getTrackPosition4(trackIdx) : getTrackPosition4(trackIdx);
        }

        if (pos) {
          positions.push({ piece, x: pos.x, y: pos.y, color });
        }
      }
    }

    return positions;
  }, [players, isBoard4]);

  // Group pieces by position for stacking
  const stackedPieces = useMemo(() => {
    const groups: Record<string, typeof piecePositions> = {};
    for (const pp of piecePositions) {
      const key = `${pp.x}-${pp.y}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(pp);
    }
    return groups;
  }, [piecePositions]);

  const handlePieceClick = useCallback((pieceId: string) => {
    if (phase === 'moving' && availablePieceIds.includes(pieceId)) {
      selectPiece(pieceId);
    }
  }, [phase, availablePieceIds, selectPiece]);

  return (
    <svg
      className={`habd-board-svg ${className || ''}`}
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Board background texture */}
        <radialGradient id="boardBg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D4B878" />
          <stop offset="100%" stopColor="#B89850" />
        </radialGradient>

        {/* Piece gradient */}
        <radialGradient id="pieceShine" cx="35%" cy="35%" r="50%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>

        {/* Jail circle hole effect */}
        <radialGradient id="jailHole" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="rgba(0,0,0,0.15)" />
          <stop offset="70%" stopColor="rgba(0,0,0,0.3)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.5)" />
        </radialGradient>
      </defs>

      {/* Board background */}
      <rect
        x="0" y="0"
        width={gridSize} height={gridSize}
        rx="0.5" ry="0.5"
        fill="url(#boardBg)"
        stroke="#8A6A30"
        strokeWidth="0.15"
      />

      {/* Quadrant backgrounds */}
      {isBoard4 && <Board4Quadrants />}

      {/* Track cells */}
      {isBoard4 && <Board4Track />}

      {/* Home paths */}
      {isBoard4 && <Board4HomePaths />}

      {/* Center */}
      {isBoard4 && <Board4Center />}

      {/* Jail areas */}
      {isBoard4 && players.map(p => (
        <Board4Jail key={`jail-${p.seatIndex}`} seatIndex={p.seatIndex} />
      ))}

      {/* Start markers */}
      {isBoard4 && <Board4StartMarkers />}

      {/* Safe cell markers */}
      {isBoard4 && <Board4SafeMarkers />}

      {/* Pieces */}
      {piecePositions.map(({ piece, x, y, color }) => {
        const posKey = `${x}-${y}`;
        const group = stackedPieces[posKey] || [];
        const stackIdx = group.indexOf(group.find(g => g.piece.id === piece.id)!);
        const isSelectable = availablePieceIds.includes(piece.id);
        const isInJail = piece.cellId === null;

        // Stacking offset
        const offsets = [
          [0, 0], [-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]
        ];
        const [ox, oy] = group.length > 1 ? (offsets[stackIdx] || [0, 0]) : [0, 0];

        return (
          <g
            key={piece.id}
            onClick={() => handlePieceClick(piece.id)}
            style={{ cursor: isSelectable ? 'pointer' : 'default' }}
            className={isSelectable ? 'habd-piece habd-piece--selectable' : 'habd-piece'}
          >
            {/* Piece shadow */}
            <circle
              cx={x + 0.5 + ox}
              cy={y + 0.55 + oy}
              r={isInJail ? 0.55 : 0.35}
              fill="rgba(0,0,0,0.2)"
            />
            {/* Piece body */}
            <circle
              cx={x + 0.5 + ox}
              cy={y + 0.5 + oy}
              r={isInJail ? 0.5 : 0.32}
              fill={color}
              stroke={isSelectable ? '#FFD700' : 'rgba(0,0,0,0.3)'}
              strokeWidth={isSelectable ? 0.08 : 0.04}
            />
            {/* Piece shine */}
            <circle
              cx={x + 0.5 + ox}
              cy={y + 0.5 + oy}
              r={isInJail ? 0.5 : 0.32}
              fill="url(#pieceShine)"
            />
            {/* Inner dot */}
            <circle
              cx={x + 0.5 + ox}
              cy={y + 0.5 + oy}
              r={isInJail ? 0.15 : 0.1}
              fill="rgba(255,255,255,0.5)"
            />

            {/* Selectable glow ring */}
            {isSelectable && (
              <circle
                cx={x + 0.5 + ox}
                cy={y + 0.5 + oy}
                r={isInJail ? 0.6 : 0.42}
                fill="none"
                stroke="#FFD700"
                strokeWidth="0.05"
                opacity="0.6"
              >
                <animate
                  attributeName="r"
                  values={isInJail ? '0.55;0.7;0.55' : '0.38;0.5;0.38'}
                  dur="1.2s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.6;0.2;0.6"
                  dur="1.2s"
                  repeatCount="indefinite"
                />
              </circle>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ─── Board-4 Sub-Components ───

function Board4Quadrants() {
  const quadrants: { x: number; y: number; w: number; h: number; color: string; seat: number }[] = [
    { x: 9, y: 9, w: 6, h: 6, color: SEAT_COLORS[0].main, seat: 0 },   // Blue: bottom-right
    { x: 9, y: 0, w: 6, h: 6, color: SEAT_COLORS[1].main, seat: 1 },   // Red: top-right
    { x: 0, y: 0, w: 6, h: 6, color: SEAT_COLORS[2].main, seat: 2 },   // Green: top-left
    { x: 0, y: 9, w: 6, h: 6, color: SEAT_COLORS[3].main, seat: 3 },   // Gold: bottom-left
  ];

  return (
    <g>
      {quadrants.map(q => (
        <g key={`quad-${q.seat}`}>
          <rect
            x={q.x} y={q.y}
            width={q.w} height={q.h}
            rx="0.3" ry="0.3"
            fill={q.color}
            opacity="0.25"
          />
          <rect
            x={q.x} y={q.y}
            width={q.w} height={q.h}
            rx="0.3" ry="0.3"
            fill="none"
            stroke={q.color}
            strokeWidth="0.06"
            opacity="0.4"
          />
        </g>
      ))}
    </g>
  );
}

function Board4Track() {
  const cells: JSX.Element[] = [];

  for (let i = 0; i < 52; i++) {
    const { x, y } = getTrackPosition4(i);
    const isSafe = SAFE_INDICES_4.has(i);
    const isStart = [0, 13, 26, 39].includes(i);

    // Determine which arm/color this cell belongs to
    const arm = Math.floor(i / 13);
    const armColor = SEAT_COLORS[arm]?.main || '#888';
    const pos = i % 13;

    // Home stretch cells (the last cell before entering home path) get a subtle color
    let cellFill = '#E8D8B0'; // Default cream
    if (isStart) {
      cellFill = armColor;
    }

    cells.push(
      <g key={`track-${i}`}>
        <rect
          x={x} y={y}
          width={0.95} height={0.95}
          rx="0.08"
          fill={cellFill}
          stroke="rgba(0,0,0,0.15)"
          strokeWidth="0.03"
          opacity={isStart ? 0.8 : 1}
        />
        {isSafe && !isStart && (
          <text
            x={x + 0.48}
            y={y + 0.6}
            textAnchor="middle"
            fontSize="0.45"
            fill={armColor}
            opacity="0.6"
          >
            ★
          </text>
        )}
      </g>
    );
  }

  return <g>{cells}</g>;
}

function Board4HomePaths() {
  const paths: JSX.Element[] = [];

  for (let seat = 0; seat < 4; seat++) {
    const color = SEAT_COLORS[seat]?.main || '#888';
    const homeCells = getHomePath4(seat);

    homeCells.forEach((pos, i) => {
      const isLast = i === homeCells.length - 1;
      paths.push(
        <rect
          key={`home-${seat}-${i}`}
          x={pos.x}
          y={pos.y}
          width={0.95}
          height={0.95}
          rx="0.08"
          fill={color}
          opacity={0.3 + (i * 0.1)}
          stroke={color}
          strokeWidth="0.04"
        />
      );

      // Arrow/direction indicator on first home cell
      if (i === 0) {
        paths.push(
          <text
            key={`home-arrow-${seat}`}
            x={pos.x + 0.48}
            y={pos.y + 0.65}
            textAnchor="middle"
            fontSize="0.4"
            fill="rgba(255,255,255,0.6)"
          >
            ▶
          </text>
        );
      }
    });
  }

  return <g>{paths}</g>;
}

function Board4Center() {
  // Center diamond where all home paths converge
  return (
    <g>
      {/* Center background */}
      <rect
        x="6" y="6"
        width="3" height="3"
        fill="#C4A265"
        stroke="rgba(0,0,0,0.2)"
        strokeWidth="0.05"
      />

      {/* 4 colored triangles pointing to center */}
      {[0, 1, 2, 3].map(seat => {
        const color = SEAT_COLORS[seat]?.main || '#888';
        const triangles: string[] = [
          '8,9 7.5,7.5 9,8',   // Blue (bottom-right)
          '9,6 7.5,7.5 8,9',   // Red (top-right) -- actually wrong, let me redo
          '6,6 7.5,7.5 6,9',   // Green (top-left) -- wrong
          '6,9 7.5,7.5 9,9',   // Gold (bottom-left) -- wrong
        ];

        // Proper center triangles
        const centerTriangles: Record<number, string> = {
          0: '9,9 7.5,7.5 9,6',   // Blue bottom-right → center
          1: '9,6 7.5,7.5 6,6',   // Red top-right → center
          2: '6,6 7.5,7.5 6,9',   // Green top-left → center
          3: '6,9 7.5,7.5 9,9',   // Gold bottom-left → center
        };

        return (
          <polygon
            key={`center-tri-${seat}`}
            points={centerTriangles[seat]}
            fill={color}
            opacity="0.5"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="0.03"
          />
        );
      })}

      {/* Center circle */}
      <circle
        cx="7.5" cy="7.5"
        r="0.5"
        fill="#FFD700"
        stroke="#B89850"
        strokeWidth="0.06"
      />
      <text
        x="7.5" y="7.65"
        textAnchor="middle"
        fontSize="0.5"
        fill="#1A1A1A"
        fontWeight="bold"
      >
        ★
      </text>
    </g>
  );
}

function Board4Jail({ seatIndex }: { seatIndex: number }) {
  const color = SEAT_COLORS[seatIndex]?.main || '#888';
  const positions = getJailPositions4(seatIndex);

  return (
    <g>
      {positions.map((pos, i) => (
        <g key={`jail-${seatIndex}-${i}`}>
          {/* Jail circle (hole effect) */}
          <circle
            cx={pos.x + 0.5}
            cy={pos.y + 0.5}
            r="0.65"
            fill="url(#jailHole)"
            stroke={color}
            strokeWidth="0.05"
            opacity="0.6"
          />
          {/* Inner ring */}
          <circle
            cx={pos.x + 0.5}
            cy={pos.y + 0.5}
            r="0.45"
            fill="none"
            stroke={color}
            strokeWidth="0.03"
            opacity="0.3"
          />
        </g>
      ))}
    </g>
  );
}

function Board4StartMarkers() {
  const startPositions = [0, 13, 26, 39].map(idx => ({
    ...getTrackPosition4(idx),
    seat: Math.floor(idx / 13),
  }));

  return (
    <g>
      {startPositions.map(({ x, y, seat }) => (
        <g key={`start-${seat}`}>
          <text
            x={x + 0.48}
            y={y + 0.62}
            textAnchor="middle"
            fontSize="0.38"
            fill="rgba(255,255,255,0.8)"
            fontWeight="bold"
          >
            ★
          </text>
        </g>
      ))}
    </g>
  );
}

function Board4SafeMarkers() {
  const safeIndices = Array.from(SAFE_INDICES_4).filter(i => ![0, 13, 26, 39].includes(i));

  return (
    <g>
      {safeIndices.map(idx => {
        const { x, y } = getTrackPosition4(idx);
        return (
          <rect
            key={`safe-${idx}`}
            x={x + 0.1}
            y={y + 0.1}
            width={0.75}
            height={0.75}
            rx="0.05"
            fill="none"
            stroke="rgba(255, 215, 0, 0.3)"
            strokeWidth="0.03"
            strokeDasharray="0.1 0.05"
          />
        );
      })}
    </g>
  );
}
