import type { HabdBoard, HabdCell, BoardSize } from './habdTypes';

// ─── Board-4 Factory (15×15 grid, 52 track cells) ───

export function createBoard4(): HabdBoard {
  const gridSize = 15;
  const cells: Record<string, HabdCell> = {};
  const trackCellIds: string[] = [];

  // Track layout for 4-arm board (52 cells)
  // Each arm has 13 cells. Arms go: bottom→right→top→left
  const trackPositions = getTrackPositions4();
  trackPositions.forEach((pos, i) => {
    const armIndex = Math.floor(i / 13);
    const posInArm = i % 13;
    const isSafe = posInArm === 0 || posInArm === 8;
    const isStart = posInArm === 0;
    const id = `t${i}`;
    cells[id] = { id, x: pos.x, y: pos.y, type: 'track', armIndex, isSafe, isStart };
    trackCellIds.push(id);
  });

  // Home paths (5 cells each, leading to center)
  const homePaths: Record<number, string[]> = {};
  const homePositions = getHomePositions4();
  for (let seat = 0; seat < 4; seat++) {
    homePaths[seat] = [];
    homePositions[seat].forEach((pos, i) => {
      const id = `h${seat}_${i}`;
      cells[id] = { id, x: pos.x, y: pos.y, type: 'home', armIndex: seat, isSafe: true, isStart: false, color: getSeatColorName(seat) };
      homePaths[seat].push(id);
    });
  }

  // Jail cells (4 per seat, 2×2 grid in each corner quadrant)
  const jailCells: Record<number, string[]> = {};
  const jailPositions = getJailPositions4();
  for (let seat = 0; seat < 4; seat++) {
    jailCells[seat] = [];
    jailPositions[seat].forEach((pos, i) => {
      const id = `j${seat}_${i}`;
      cells[id] = { id, x: pos.x, y: pos.y, type: 'jail', armIndex: seat, isSafe: true, isStart: false, color: getSeatColorName(seat) };
      jailCells[seat].push(id);
    });
  }

  // Start cells map
  const startCellIds: Record<number, string> = {
    0: 't0',   // Blue starts at track 0
    1: 't13',  // Red starts at track 13
    2: 't26',  // Green starts at track 26
    3: 't39',  // Gold starts at track 39
  };

  return { size: 'board-4', gridSize, cells, trackCellIds, homePaths, jailCells, startCellIds };
}

// ─── Board-6 Factory (19×19 grid, 72 track cells) ───

export function createBoard6(): HabdBoard {
  const gridSize = 19;
  const cells: Record<string, HabdCell> = {};
  const trackCellIds: string[] = [];

  const trackPositions = getTrackPositions6();
  trackPositions.forEach((pos, i) => {
    const armIndex = Math.floor(i / 12);
    const posInArm = i % 12;
    const isSafe = posInArm === 0 || posInArm === 6;
    const isStart = posInArm === 0;
    const id = `t${i}`;
    cells[id] = { id, x: pos.x, y: pos.y, type: 'track', armIndex, isSafe, isStart };
    trackCellIds.push(id);
  });

  const homePaths: Record<number, string[]> = {};
  const homePositions = getHomePositions6();
  for (let seat = 0; seat < 6; seat++) {
    homePaths[seat] = [];
    homePositions[seat].forEach((pos, i) => {
      const id = `h${seat}_${i}`;
      cells[id] = { id, x: pos.x, y: pos.y, type: 'home', armIndex: seat, isSafe: true, isStart: false, color: getSeatColorName(seat) };
      homePaths[seat].push(id);
    });
  }

  const jailCells: Record<number, string[]> = {};
  const jailPositions = getJailPositions6();
  for (let seat = 0; seat < 6; seat++) {
    jailCells[seat] = [];
    jailPositions[seat].forEach((pos, i) => {
      const id = `j${seat}_${i}`;
      cells[id] = { id, x: pos.x, y: pos.y, type: 'jail', armIndex: seat, isSafe: true, isStart: false, color: getSeatColorName(seat) };
      jailCells[seat].push(id);
    });
  }

  const startCellIds: Record<number, string> = {};
  for (let seat = 0; seat < 6; seat++) {
    startCellIds[seat] = `t${seat * 12}`;
  }

  return { size: 'board-6', gridSize, cells, trackCellIds, homePaths, jailCells, startCellIds };
}

// ─── Track Positions ───

function getTrackPositions4(): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = [];

  // Arm 0 (Blue/Bottom): goes right along bottom, then up
  // Start at (6, 13), track along bottom row to right column, then up
  const arm0: [number, number][] = [
    [6,13],[6,12],[6,11],[6,10],[6,9],[6,8],
    [5,8],[4,8],[3,8],[2,8],[1,8],
    [1,7],[1,6],
  ];
  // Arm 1 (Red/Right): goes up along right, then left
  const arm1: [number, number][] = [
    [1,6],[2,6],[3,6],[4,6],[5,6],[6,6],
    [6,5],[6,4],[6,3],[6,2],[6,1],
    [7,1],[8,1],
  ];
  // Arm 2 (Green/Top): goes left along top, then down
  const arm2: [number, number][] = [
    [8,1],[8,2],[8,3],[8,4],[8,5],[8,6],
    [9,6],[10,6],[11,6],[12,6],[13,6],
    [13,7],[13,8],
  ];
  // Arm 3 (Gold/Left): goes down along left, then right
  const arm3: [number, number][] = [
    [13,8],[12,8],[11,8],[10,8],[9,8],[8,8],
    [8,9],[8,10],[8,11],[8,12],[8,13],
    [7,13],[6,13],
  ];

  [arm0, arm1, arm2, arm3].forEach(arm => {
    arm.forEach(([x, y]) => positions.push({ x, y }));
  });

  return positions;
}

function getHomePositions4(): Record<number, { x: number; y: number }[]> {
  return {
    0: [{ x: 7, y: 13 }, { x: 7, y: 12 }, { x: 7, y: 11 }, { x: 7, y: 10 }, { x: 7, y: 9 }],
    1: [{ x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 4, y: 7 }, { x: 5, y: 7 }],
    2: [{ x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 }, { x: 7, y: 4 }, { x: 7, y: 5 }],
    3: [{ x: 13, y: 7 }, { x: 12, y: 7 }, { x: 11, y: 7 }, { x: 10, y: 7 }, { x: 9, y: 7 }],
  };
}

function getJailPositions4(): Record<number, { x: number; y: number }[]> {
  return {
    0: [{ x: 2.5, y: 11.5 }, { x: 4.5, y: 11.5 }, { x: 2.5, y: 13 }, { x: 4.5, y: 13 }],
    1: [{ x: 2.5, y: 2 }, { x: 4.5, y: 2 }, { x: 2.5, y: 4 }, { x: 4.5, y: 4 }],
    2: [{ x: 10.5, y: 2 }, { x: 12.5, y: 2 }, { x: 10.5, y: 4 }, { x: 12.5, y: 4 }],
    3: [{ x: 10.5, y: 11.5 }, { x: 12.5, y: 11.5 }, { x: 10.5, y: 13 }, { x: 12.5, y: 13 }],
  };
}

function getTrackPositions6(): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = [];
  // Simplified 6-arm hexagonal track with 12 cells per arm
  const radius = 8;
  const center = 9;
  for (let arm = 0; arm < 6; arm++) {
    const startAngle = (arm * 60 - 90) * (Math.PI / 180);
    const endAngle = ((arm + 1) * 60 - 90) * (Math.PI / 180);
    for (let i = 0; i < 12; i++) {
      const t = i / 12;
      const angle = startAngle + t * (endAngle - startAngle);
      const x = Math.round((center + radius * Math.cos(angle)) * 10) / 10;
      const y = Math.round((center + radius * Math.sin(angle)) * 10) / 10;
      positions.push({ x, y });
    }
  }
  return positions;
}

function getHomePositions6(): Record<number, { x: number; y: number }[]> {
  const center = 9;
  const result: Record<number, { x: number; y: number }[]> = {};
  for (let seat = 0; seat < 6; seat++) {
    const angle = (seat * 60 - 90) * (Math.PI / 180);
    result[seat] = [];
    for (let i = 0; i < 6; i++) {
      const r = 7 - i;
      result[seat].push({
        x: Math.round((center + r * Math.cos(angle)) * 10) / 10,
        y: Math.round((center + r * Math.sin(angle)) * 10) / 10,
      });
    }
  }
  return result;
}

function getJailPositions6(): Record<number, { x: number; y: number }[]> {
  const center = 9;
  const result: Record<number, { x: number; y: number }[]> = {};
  for (let seat = 0; seat < 6; seat++) {
    const angle = (seat * 60 + 30 - 90) * (Math.PI / 180);
    const jailCenter = { x: center + 5 * Math.cos(angle), y: center + 5 * Math.sin(angle) };
    result[seat] = [
      { x: jailCenter.x - 0.8, y: jailCenter.y - 0.8 },
      { x: jailCenter.x + 0.8, y: jailCenter.y - 0.8 },
      { x: jailCenter.x - 0.8, y: jailCenter.y + 0.8 },
      { x: jailCenter.x + 0.8, y: jailCenter.y + 0.8 },
    ];
  }
  return result;
}

function getSeatColorName(seat: number): string {
  const names = ['blue', 'red', 'green', 'gold', 'purple', 'orange'];
  return names[seat] || 'blue';
}

export function createBoard(size: BoardSize): HabdBoard {
  return size === 'board-4' ? createBoard4() : createBoard6();
}
