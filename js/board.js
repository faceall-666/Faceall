/**
 * Board Renderer - رسم لوحة اللودو على Canvas
 */
class BoardRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cellSize = 0;
        this.offsetX = 0;
        this.offsetY = 0;
        this.resize();
    }

    resize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        const size = Math.min(rect.width, rect.height);
        this.canvas.width = size * (window.devicePixelRatio || 1);
        this.canvas.height = size * (window.devicePixelRatio || 1);
        this.canvas.style.width = size + 'px';
        this.canvas.style.height = size + 'px';
        this.ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
        this.displaySize = size;
        this.cellSize = (size - GRID_PADDING * 2) / BOARD_SIZE;
        this.offsetX = GRID_PADDING;
        this.offsetY = GRID_PADDING;
    }

    /** Get pixel coordinates for a grid cell center */
    getCellCenter(row, col) {
        return {
            x: this.offsetX + col * this.cellSize + this.cellSize / 2,
            y: this.offsetY + row * this.cellSize + this.cellSize / 2,
        };
    }

    /** Get pixel coordinates as percentage of board (for overlay positioning) */
    getCellPercent(row, col) {
        const center = this.getCellCenter(row, col);
        return {
            x: (center.x / this.displaySize) * 100,
            y: (center.y / this.displaySize) * 100,
        };
    }

    /** Draw the complete board */
    draw() {
        const ctx = this.ctx;
        const cs = this.cellSize;

        // Clear
        ctx.clearRect(0, 0, this.displaySize, this.displaySize);

        // Board background
        this.drawBoardBackground();

        // Draw quadrant home yards
        this.drawYard('red', 0, 0);
        this.drawYard('green', 0, 9);
        this.drawYard('yellow', 9, 9);
        this.drawYard('blue', 9, 0);

        // Draw path cells
        this.drawPathCells();

        // Draw home stretches
        this.drawHomeStretches();

        // Draw center home
        this.drawCenterHome();

        // Draw safe zone markers
        this.drawSafeMarkers();

        // Draw start arrows
        this.drawStartArrows();
    }

    drawBoardBackground() {
        const ctx = this.ctx;
        const s = this.displaySize;

        // Main board
        ctx.fillStyle = '#f5e6ca';
        ctx.beginPath();
        ctx.roundRect(0, 0, s, s, 12);
        ctx.fill();

        // Subtle border
        ctx.strokeStyle = '#8b6914';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(1, 1, s - 2, s - 2, 12);
        ctx.stroke();
    }

    drawYard(color, startRow, startCol) {
        const ctx = this.ctx;
        const cs = this.cellSize;
        const x = this.offsetX + startCol * cs;
        const y = this.offsetY + startRow * cs;
        const yardSize = cs * 6;

        // Yard background
        const cv = COLOR_VALUES[color];
        ctx.fillStyle = cv.light + '40';
        ctx.fillRect(x, y, yardSize, yardSize);

        // Yard border
        ctx.strokeStyle = cv.main;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, yardSize, yardSize);

        // Inner circle area for pawns
        const innerPad = cs * 0.8;
        const innerSize = yardSize - innerPad * 2;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = cv.main;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x + innerPad, y + innerPad, innerSize, innerSize, 12);
        ctx.fill();
        ctx.stroke();

        // Draw 4 pawn spots
        const yardInfo = HOME_YARDS[color];
        for (let i = 0; i < 4; i++) {
            const pr = yardInfo.row + YARD_OFFSETS[i][0];
            const pc = yardInfo.col + YARD_OFFSETS[i][1];
            // Map to actual spots inside inner area
            const spotX = x + innerPad + (YARD_OFFSETS[i][1] + 0.5) * (innerSize / 2);
            const spotY = y + innerPad + (YARD_OFFSETS[i][0] + 0.5) * (innerSize / 2);

            ctx.beginPath();
            ctx.arc(spotX, spotY, cs * 0.35, 0, Math.PI * 2);
            ctx.fillStyle = cv.light + '60';
            ctx.fill();
            ctx.strokeStyle = cv.main + '80';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }

    drawPathCells() {
        const ctx = this.ctx;
        const cs = this.cellSize;

        // Draw each main path cell
        for (let i = 0; i < MAIN_PATH.length; i++) {
            const [row, col] = MAIN_PATH[i];
            const x = this.offsetX + col * cs;
            const y = this.offsetY + row * cs;

            // Determine cell color based on position
            let fillColor = '#ffffff';

            // Start positions get their player color
            if (i === START_POSITIONS[0]) fillColor = COLOR_VALUES.red.light + '80';
            else if (i === START_POSITIONS[1]) fillColor = COLOR_VALUES.green.light + '80';
            else if (i === START_POSITIONS[2]) fillColor = COLOR_VALUES.yellow.light + '80';
            else if (i === START_POSITIONS[3]) fillColor = COLOR_VALUES.blue.light + '80';

            ctx.fillStyle = fillColor;
            ctx.fillRect(x, y, cs, cs);

            ctx.strokeStyle = '#c4a96a';
            ctx.lineWidth = 0.5;
            ctx.strokeRect(x, y, cs, cs);
        }
    }

    drawHomeStretches() {
        const ctx = this.ctx;
        const cs = this.cellSize;

        for (const color of COLORS) {
            const stretch = HOME_STRETCHES[color];
            const cv = COLOR_VALUES[color];

            for (let i = 0; i < stretch.length; i++) {
                const [row, col] = stretch[i];
                const x = this.offsetX + col * cs;
                const y = this.offsetY + row * cs;

                // Gradient from lighter to darker as approaching center
                const alpha = 0.3 + (i / stretch.length) * 0.5;
                ctx.fillStyle = cv.main + Math.round(alpha * 255).toString(16).padStart(2, '0');
                ctx.fillRect(x, y, cs, cs);

                ctx.strokeStyle = cv.dark + '60';
                ctx.lineWidth = 0.5;
                ctx.strokeRect(x, y, cs, cs);
            }
        }
    }

    drawCenterHome() {
        const ctx = this.ctx;
        const cs = this.cellSize;
        const cx = this.offsetX + 6 * cs;
        const cy = this.offsetY + 6 * cs;
        const size = cs * 3;

        // Draw 4 triangles pointing to center
        const centerX = cx + size / 2;
        const centerY = cy + size / 2;

        const triangles = [
            { color: COLOR_VALUES.red.main,    points: [[cx, cy], [cx + size, cy], [centerX, centerY]] },
            { color: COLOR_VALUES.green.main,  points: [[cx + size, cy], [cx + size, cy + size], [centerX, centerY]] },
            { color: COLOR_VALUES.yellow.main, points: [[cx + size, cy + size], [cx, cy + size], [centerX, centerY]] },
            { color: COLOR_VALUES.blue.main,   points: [[cx, cy + size], [cx, cy], [centerX, centerY]] },
        ];

        for (const tri of triangles) {
            ctx.fillStyle = tri.color;
            ctx.beginPath();
            ctx.moveTo(tri.points[0][0], tri.points[0][1]);
            ctx.lineTo(tri.points[1][0], tri.points[1][1]);
            ctx.lineTo(tri.points[2][0], tri.points[2][1]);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // Center circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, cs * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = '#f5c518';
        ctx.fill();
        ctx.strokeStyle = '#c9a200';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Star in center
        this.drawStar(centerX, centerY, cs * 0.35, cs * 0.18, 6, '#c9a200');
    }

    drawSafeMarkers() {
        const ctx = this.ctx;
        const cs = this.cellSize;

        for (const pos of SAFE_POSITIONS) {
            const [row, col] = MAIN_PATH[pos];
            const cx = this.offsetX + col * cs + cs / 2;
            const cy = this.offsetY + row * cs + cs / 2;

            // Draw a small star
            this.drawStar(cx, cy, cs * 0.2, cs * 0.1, 5, '#c9a200');
        }
    }

    drawStartArrows() {
        const ctx = this.ctx;
        const cs = this.cellSize;

        const arrowData = [
            { pos: START_POSITIONS[0], color: COLOR_VALUES.red.main },
            { pos: START_POSITIONS[1], color: COLOR_VALUES.green.main },
            { pos: START_POSITIONS[2], color: COLOR_VALUES.yellow.main },
            { pos: START_POSITIONS[3], color: COLOR_VALUES.blue.main },
        ];

        for (const ad of arrowData) {
            const [row, col] = MAIN_PATH[ad.pos];
            const cx = this.offsetX + col * cs + cs / 2;
            const cy = this.offsetY + row * cs + cs / 2;

            ctx.beginPath();
            ctx.arc(cx, cy, cs * 0.3, 0, Math.PI * 2);
            ctx.fillStyle = ad.color;
            ctx.globalAlpha = 0.3;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    drawStar(cx, cy, outerR, innerR, points, color) {
        const ctx = this.ctx;
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (Math.PI * i) / points - Math.PI / 2;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }

    /** Get yard pawn position in pixels (percentage) */
    getYardPawnPercent(color, index) {
        const yard = HOME_YARDS[color];
        const cs = this.cellSize;
        const startCol = color === 'green' || color === 'yellow' ? 9 : 0;
        const startRow = color === 'yellow' || color === 'blue' ? 9 : 0;

        const x = this.offsetX + startCol * cs;
        const y = this.offsetY + startRow * cs;
        const yardSize = cs * 6;
        const innerPad = cs * 0.8;
        const innerSize = yardSize - innerPad * 2;

        const spotX = x + innerPad + (YARD_OFFSETS[index][1] + 0.5) * (innerSize / 2);
        const spotY = y + innerPad + (YARD_OFFSETS[index][0] + 0.5) * (innerSize / 2);

        return {
            x: (spotX / this.displaySize) * 100,
            y: (spotY / this.displaySize) * 100,
        };
    }
}
