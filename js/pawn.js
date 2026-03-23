/**
 * Pawn Manager - إدارة الأحجار
 * التحكم بالأحجار على اللوحة
 */
class PawnManager {
    constructor(boardRenderer) {
        this.board = boardRenderer;
        this.layer = document.getElementById('pawns-layer');
        this.pawns = []; // [{player, index, element, state, pathPosition}]
    }

    /** Initialize all pawns for all players */
    init(playerCount) {
        this.layer.innerHTML = '';
        this.pawns = [];

        for (let p = 0; p < playerCount; p++) {
            for (let i = 0; i < PAWNS_PER_PLAYER; i++) {
                const el = document.createElement('div');
                el.className = `pawn ${COLORS[p]} in-home`;
                el.dataset.player = p;
                el.dataset.index = i;

                const pawn = {
                    player: p,
                    index: i,
                    element: el,
                    state: 'yard', // yard | active | home-stretch | finished
                    pathPosition: -1, // position on main path (0-51) or home stretch (52-56)
                    globalPosition: -1, // absolute position for this player (0-57)
                };

                this.pawns.push(pawn);
                this.layer.appendChild(el);
                this.positionInYard(pawn);
            }
        }
    }

    /** Position a pawn in its yard */
    positionInYard(pawn) {
        const color = COLORS[pawn.player];
        const pos = this.board.getYardPawnPercent(color, pawn.index);
        pawn.element.style.left = pos.x + '%';
        pawn.element.style.top = pos.y + '%';
        pawn.element.classList.add('in-home');
        pawn.state = 'yard';
        pawn.pathPosition = -1;
        pawn.globalPosition = -1;
    }

    /** Get all pawns for a player */
    getPlayerPawns(playerIndex) {
        return this.pawns.filter(p => p.player === playerIndex);
    }

    /** Get pawns that can move given a dice value */
    getMovablePawns(playerIndex, diceValue) {
        const playerPawns = this.getPlayerPawns(playerIndex);
        const movable = [];

        for (const pawn of playerPawns) {
            if (pawn.state === 'finished') continue;

            if (pawn.state === 'yard') {
                // Can only leave yard with a 6
                if (diceValue === 6) {
                    movable.push(pawn);
                }
            } else {
                // Check if movement is valid
                const newPos = pawn.globalPosition + diceValue;
                // Max position: 51 (main) + 5 (home stretch) + 1 (finished) = 57
                if (newPos <= 57) {
                    movable.push(pawn);
                }
            }
        }

        return movable;
    }

    /** Highlight movable pawns */
    highlightMovable(pawns) {
        this.clearHighlights();
        for (const pawn of pawns) {
            pawn.element.classList.add('movable');
        }
    }

    /** Clear all highlights */
    clearHighlights() {
        for (const pawn of this.pawns) {
            pawn.element.classList.remove('movable', 'selected');
        }
    }

    /** Move a pawn out of yard to start position */
    async moveToStart(pawn) {
        const playerStart = START_POSITIONS[pawn.player];
        const [row, col] = MAIN_PATH[playerStart];
        const pos = this.board.getCellPercent(row, col);

        pawn.element.classList.remove('in-home');
        pawn.state = 'active';
        pawn.pathPosition = playerStart;
        pawn.globalPosition = 0;

        await this.animateMove(pawn, pos.x, pos.y);

        if (window.soundManager) window.soundManager.play('move');
    }

    /** Move a pawn forward by steps */
    async moveForward(pawn, steps) {
        const oldGlobal = pawn.globalPosition;
        const newGlobal = oldGlobal + steps;

        // Animate step by step
        for (let s = 1; s <= steps; s++) {
            const stepGlobal = oldGlobal + s;
            const { row, col, state } = this.getPositionForGlobal(pawn.player, stepGlobal);

            const pos = this.board.getCellPercent(row, col);
            await this.animateMove(pawn, pos.x, pos.y, 120);

            if (window.soundManager) window.soundManager.play('step');
        }

        pawn.globalPosition = newGlobal;

        // Update state
        if (newGlobal >= 52 && newGlobal < 57) {
            pawn.state = 'home-stretch';
            pawn.pathPosition = -1;
        } else if (newGlobal >= 57) {
            pawn.state = 'finished';
            pawn.pathPosition = -1;
            pawn.element.classList.add('arrived');
            if (window.soundManager) window.soundManager.play('home');
            setTimeout(() => {
                pawn.element.style.display = 'none';
            }, 500);
        } else {
            const mainPos = (START_POSITIONS[pawn.player] + newGlobal) % TOTAL_PATH_LENGTH;
            pawn.pathPosition = mainPos;
        }
    }

    /** Convert a player's global position to board coordinates */
    getPositionForGlobal(playerIndex, globalPos) {
        if (globalPos >= 57) {
            // Finished - center
            return { row: HOME_CENTER[0], col: HOME_CENTER[1], state: 'finished' };
        }

        if (globalPos >= 52) {
            // Home stretch
            const stretchIndex = globalPos - 52;
            const color = COLORS[playerIndex];
            const [row, col] = HOME_STRETCHES[color][stretchIndex];
            return { row, col, state: 'home-stretch' };
        }

        // Main path
        const mainPos = (START_POSITIONS[playerIndex] + globalPos) % TOTAL_PATH_LENGTH;
        const [row, col] = MAIN_PATH[mainPos];
        return { row, col, state: 'active' };
    }

    /** Get the main path position for a pawn */
    getMainPathPosition(pawn) {
        if (pawn.state !== 'active') return -1;
        return (START_POSITIONS[pawn.player] + pawn.globalPosition) % TOTAL_PATH_LENGTH;
    }

    /** Send a pawn back to yard (captured) */
    async sendToYard(pawn) {
        pawn.element.classList.add('captured');
        if (window.soundManager) window.soundManager.play('capture');

        await new Promise(r => setTimeout(r, 300));

        this.positionInYard(pawn);
        pawn.element.classList.remove('captured');
    }

    /** Animate pawn to a position */
    animateMove(pawn, percentX, percentY, duration = 200) {
        return new Promise((resolve) => {
            pawn.element.style.transition = `left ${duration}ms ease, top ${duration}ms ease`;
            pawn.element.style.left = percentX + '%';
            pawn.element.style.top = percentY + '%';

            setTimeout(() => {
                pawn.element.style.transition = '';
                resolve();
            }, duration);
        });
    }

    /** Check for captures at a position */
    getCapturable(playerIndex, mainPathPos) {
        return this.pawns.filter(p =>
            p.player !== playerIndex &&
            p.state === 'active' &&
            this.getMainPathPosition(p) === mainPathPos &&
            !SAFE_POSITIONS.includes(mainPathPos)
        );
    }

    /** Count finished pawns for a player */
    getFinishedCount(playerIndex) {
        return this.getPlayerPawns(playerIndex).filter(p => p.state === 'finished').length;
    }

    /** Check if player has all pawns finished */
    hasWon(playerIndex) {
        return this.getFinishedCount(playerIndex) === PAWNS_PER_PLAYER;
    }

    /** Count pawns still in yard */
    getYardCount(playerIndex) {
        return this.getPlayerPawns(playerIndex).filter(p => p.state === 'yard').length;
    }

    /** Handle stacked pawns - offset slightly */
    updateStackPositions() {
        const posMap = new Map();

        for (const pawn of this.pawns) {
            if (pawn.state === 'yard' || pawn.state === 'finished') continue;

            const key = `${pawn.element.style.left}-${pawn.element.style.top}`;
            if (!posMap.has(key)) posMap.set(key, []);
            posMap.get(key).push(pawn);
        }

        for (const [, group] of posMap) {
            if (group.length > 1) {
                const offsets = [[-4, -4], [4, -4], [-4, 4], [4, 4]];
                group.forEach((p, i) => {
                    const off = offsets[i % offsets.length];
                    p.element.style.marginLeft = off[0] + 'px';
                    p.element.style.marginTop = off[1] + 'px';
                });
            } else {
                group[0].element.style.marginLeft = '0px';
                group[0].element.style.marginTop = '0px';
            }
        }
    }
}
