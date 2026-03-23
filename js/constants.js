/**
 * Ludo Game Constants
 * كل الثوابت الخاصة بلعبة اللودو
 */

const COLORS = ['red', 'green', 'yellow', 'blue'];
const PLAYER_NAMES = ['اللاعب ١', 'اللاعب ٢', 'اللاعب ٣', 'اللاعب ٤'];

const COLOR_VALUES = {
    red:    { main: '#e74c3c', light: '#ff6b6b', dark: '#c0392b' },
    green:  { main: '#27ae60', light: '#6ddb93', dark: '#1e8449' },
    yellow: { main: '#f1c40f', light: '#f9e154', dark: '#d4ac0d' },
    blue:   { main: '#2980b9', light: '#5dade2', dark: '#1f6da0' },
};

// Board dimensions
const BOARD_SIZE = 15; // 15x15 grid
const CELLS_PER_SIDE = 6; // cells per side of the path

// Path length for each player (52 shared + 5 home stretch + 1 home = 58)
const TOTAL_PATH_LENGTH = 52;
const HOME_STRETCH_LENGTH = 5;
const PAWNS_PER_PLAYER = 4;

// Starting positions on the main path (0-51) for each player
const START_POSITIONS = [0, 13, 26, 39];

// Safe positions on the main path (these positions protect pawns from capture)
const SAFE_POSITIONS = [0, 8, 13, 21, 26, 34, 39, 47];

// Home base positions (where pawns start, in yard)
// Each player has 4 spots in their corner
const HOME_YARDS = {
    red:    { row: 1, col: 1 },    // top-left
    green:  { row: 1, col: 9 },    // top-right
    yellow: { row: 9, col: 9 },    // bottom-right
    blue:   { row: 9, col: 1 },    // bottom-left
};

/**
 * The main board path - 52 cells
 * Each entry is [row, col] on the 15x15 grid
 */
const MAIN_PATH = [
    // Red start area - going right along top
    [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
    // Going up
    [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
    // Going right across top
    [0, 7], [0, 8],
    // Going down (Green's side)
    [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
    // Going right
    [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
    // Going down
    [7, 14], [8, 14],
    // Going left (Yellow's side)
    [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
    // Going down
    [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
    // Going left
    [14, 7], [14, 6],
    // Going up (Blue's side)
    [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
    // Going left
    [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
    // Going up
    [7, 0], [6, 0],
];

/**
 * Home stretch paths for each player (5 cells leading to center)
 */
const HOME_STRETCHES = {
    red:    [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
    green:  [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
    yellow: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
    blue:   [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
};

// The final home cell (center of the board)
const HOME_CENTER = [7, 7];

// Entry point to home stretch (the main path index just before entering home stretch)
const HOME_ENTRY_POSITIONS = [50, 11, 24, 37];

// Yard pawn positions within the yard (relative offsets)
const YARD_OFFSETS = [
    [0, 0], [0, 1], [1, 0], [1, 1]
];

// Grid cell size will be calculated based on canvas size
const GRID_PADDING = 10;
