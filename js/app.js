/**
 * Main App Controller - التطبيق الرئيسي
 * يربط كل مكونات اللعبة مع بعض
 */
class LudoApp {
    constructor() {
        this.boardRenderer = null;
        this.dice = null;
        this.pawnManager = null;
        this.gameLogic = null;
        this.ui = null;
        this.playerCount = 4;
        this.awaitingPawnSelection = false;
        this.movablePawns = [];

        this.init();
    }

    init() {
        // Initialize sound
        window.soundManager = new SoundManager();

        // UI
        this.ui = new UIManager();

        // Bind start screen events
        this.bindStartScreen();
    }

    bindStartScreen() {
        // Player count buttons
        const countBtns = document.querySelectorAll('.player-count-btn');
        countBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                countBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.playerCount = parseInt(btn.dataset.count);
                if (window.soundManager) window.soundManager.play('click');
            });
        });

        // Start button
        document.getElementById('start-btn').addEventListener('click', () => {
            window.soundManager.init();
            if (window.soundManager) window.soundManager.play('click');
            this.startGame();
        });

        // Play again button
        document.getElementById('play-again-btn').addEventListener('click', () => {
            if (window.soundManager) window.soundManager.play('click');
            this.ui.showStartScreen();
        });
    }

    startGame() {
        // Show game screen
        this.ui.showGameScreen(this.playerCount);

        // Initialize board
        const canvas = document.getElementById('game-board');
        this.boardRenderer = new BoardRenderer(canvas);
        this.boardRenderer.draw();

        // Initialize dice
        this.dice = new DiceController();

        // Initialize pawns
        this.pawnManager = new PawnManager(this.boardRenderer);
        this.pawnManager.init(this.playerCount);

        // Initialize game logic
        this.gameLogic = new GameLogic();
        this.gameLogic.init(this.playerCount);

        // Set first player
        this.ui.setActivePlayer(0);

        // Bind events
        this.bindGameEvents();

        // Enable dice for first player
        this.dice.enable();

        // Handle resize
        this.handleResize();
    }

    bindGameEvents() {
        // Dice click
        const diceContainer = document.getElementById('dice-container');
        diceContainer.addEventListener('click', () => this.onDiceClick());
        diceContainer.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.onDiceClick();
            }
        });

        // Pawn clicks (delegated)
        document.getElementById('pawns-layer').addEventListener('click', (e) => {
            const pawnEl = e.target.closest('.pawn');
            if (pawnEl && this.awaitingPawnSelection) {
                this.onPawnClick(pawnEl);
            }
        });
    }

    handleResize() {
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (this.boardRenderer) {
                    this.boardRenderer.resize();
                    this.boardRenderer.draw();
                    this.refreshPawnPositions();
                }
            }, 200);
        });
    }

    refreshPawnPositions() {
        for (const pawn of this.pawnManager.pawns) {
            if (pawn.state === 'yard') {
                this.pawnManager.positionInYard(pawn);
            } else if (pawn.state === 'finished') {
                // Already hidden
            } else {
                const { row, col } = this.pawnManager.getPositionForGlobal(pawn.player, pawn.globalPosition);
                const pos = this.boardRenderer.getCellPercent(row, col);
                pawn.element.style.left = pos.x + '%';
                pawn.element.style.top = pos.y + '%';
            }
        }
        this.pawnManager.updateStackPositions();
    }

    async onDiceClick() {
        if (this.gameLogic.gameState !== 'rolling' || this.awaitingPawnSelection) return;

        this.dice.disable();
        const value = await this.dice.roll();
        if (value === null) return;

        // Process dice result
        const result = this.gameLogic.processDiceRoll(value);

        if (result.action === 'three-sixes') {
            this.ui.showToast(result.message);
            await this.delay(1500);
            this.gameLogic.nextTurn(true);
            this.ui.setActivePlayer(this.gameLogic.currentPlayer);
            this.dice.enable();
            return;
        }

        // Get movable pawns
        const movable = this.pawnManager.getMovablePawns(this.gameLogic.currentPlayer, value);

        if (movable.length === 0) {
            // No valid moves
            this.ui.showToast('ما في حركة متاحة');
            await this.delay(1000);
            this.endTurn();
            return;
        }

        if (movable.length === 1) {
            // Auto-select only movable pawn
            await this.executePawnMove(movable[0], value);
        } else {
            // Player must choose
            this.awaitingPawnSelection = true;
            this.movablePawns = movable;
            this.pawnManager.highlightMovable(movable);
            this.ui.showToast('اختر حجر للتحريك');
        }
    }

    async onPawnClick(pawnEl) {
        const playerIndex = parseInt(pawnEl.dataset.player);
        const pawnIndex = parseInt(pawnEl.dataset.index);

        // Must be current player's pawn
        if (playerIndex !== this.gameLogic.currentPlayer) return;

        // Must be a movable pawn
        const pawn = this.movablePawns.find(p => p.player === playerIndex && p.index === pawnIndex);
        if (!pawn) {
            if (window.soundManager) window.soundManager.play('error');
            return;
        }

        this.awaitingPawnSelection = false;
        this.pawnManager.clearHighlights();

        await this.executePawnMove(pawn, this.gameLogic.diceValue);
    }

    async executePawnMove(pawn, diceValue) {
        this.gameLogic.gameState = 'moving';
        let gotCapture = false;
        let reachedHome = false;

        if (pawn.state === 'yard') {
            // Move out of yard
            await this.pawnManager.moveToStart(pawn);

            // Check for capture at start position
            const startPos = START_POSITIONS[pawn.player];
            const capturable = this.pawnManager.getCapturable(pawn.player, startPos);
            if (capturable.length > 0) {
                gotCapture = true;
                for (const cap of capturable) {
                    const capPos = this.boardRenderer.getCellPercent(
                        ...MAIN_PATH[startPos]
                    );
                    this.ui.spawnCaptureEffect(capPos.x, capPos.y);
                    await this.pawnManager.sendToYard(cap);
                }
                this.ui.showToast('أكلت حجر! 💥');
            }
        } else {
            // Move forward
            const oldGlobal = pawn.globalPosition;
            await this.pawnManager.moveForward(pawn, diceValue);

            // Check capture (only on main path)
            if (pawn.state === 'active') {
                const mainPos = this.pawnManager.getMainPathPosition(pawn);
                const capturable = this.pawnManager.getCapturable(pawn.player, mainPos);
                if (capturable.length > 0) {
                    gotCapture = true;
                    for (const cap of capturable) {
                        const capPos = this.boardRenderer.getCellPercent(
                            ...MAIN_PATH[mainPos]
                        );
                        this.ui.spawnCaptureEffect(capPos.x, capPos.y);
                        await this.pawnManager.sendToYard(cap);
                    }
                    this.ui.showToast('أكلت حجر! 💥');
                }
            }

            // Check if reached home
            if (pawn.state === 'finished') {
                reachedHome = true;
                const finished = this.pawnManager.getFinishedCount(pawn.player);
                this.ui.updateHomeCount(pawn.player, finished);

                if (this.pawnManager.hasWon(pawn.player)) {
                    this.gameLogic.playerFinished(pawn.player);
                    this.ui.markPlayerFinished(pawn.player);

                    if (this.gameLogic.gameState === 'finished' || this.gameLogic.finishOrder.length >= this.playerCount - 1) {
                        // Game over
                        await this.delay(500);
                        if (window.soundManager) window.soundManager.play('win');
                        this.ui.showWin(this.gameLogic.finishOrder[0]);
                        return;
                    }

                    this.ui.showToast(`${PLAYER_NAMES[pawn.player]} خلّص! 🎉`);
                } else {
                    this.ui.showToast('حجر وصل البيت! 🏠');
                }
            }
        }

        // Update stack positions
        this.pawnManager.updateStackPositions();

        // Bonus turn for capture or reaching home
        if (gotCapture || reachedHome) {
            await this.delay(800);
            // Same player goes again
            this.gameLogic.gameState = 'rolling';
            this.dice.enable();
            this.ui.showToast('دور إضافي! ⭐');
            return;
        }

        await this.delay(300);
        this.endTurn();
    }

    endTurn() {
        const nextPlayer = this.gameLogic.nextTurn();
        this.ui.setActivePlayer(nextPlayer);
        this.dice.enable();
    }

    delay(ms) {
        return new Promise(r => setTimeout(r, ms));
    }
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
    window.ludoApp = new LudoApp();
});
