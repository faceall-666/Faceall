/**
 * Game Logic - منطق اللعبة الرئيسي
 * قواعد لودو الكاملة
 */
class GameLogic {
    constructor() {
        this.playerCount = 4;
        this.currentPlayer = 0;
        this.diceValue = 0;
        this.consecutiveSixes = 0;
        this.gameState = 'waiting'; // waiting | rolling | moving | finished
        this.finishOrder = [];
        this.turnCount = 0;
    }

    /** Initialize a new game */
    init(playerCount) {
        this.playerCount = playerCount;
        this.currentPlayer = 0;
        this.diceValue = 0;
        this.consecutiveSixes = 0;
        this.gameState = 'rolling';
        this.finishOrder = [];
        this.turnCount = 0;
    }

    /** Process dice roll result */
    processDiceRoll(value) {
        this.diceValue = value;

        // Check for three consecutive sixes
        if (value === 6) {
            this.consecutiveSixes++;
            if (this.consecutiveSixes >= 3) {
                // Three sixes = lose turn
                this.consecutiveSixes = 0;
                return {
                    action: 'three-sixes',
                    message: 'ثلاث ستات! خسرت الدور',
                };
            }
        } else {
            this.consecutiveSixes = 0;
        }

        return {
            action: 'move',
            value: value,
        };
    }

    /** Determine next player */
    getNextPlayer() {
        // If rolled 6, same player goes again (unless three sixes)
        if (this.diceValue === 6 && this.consecutiveSixes < 3) {
            return this.currentPlayer;
        }

        // Find next active player
        let next = (this.currentPlayer + 1) % this.playerCount;
        let attempts = 0;
        while (this.finishOrder.includes(next) && attempts < this.playerCount) {
            next = (next + 1) % this.playerCount;
            attempts++;
        }

        return next;
    }

    /** Switch to next player */
    nextTurn(forceSwitch = false) {
        if (forceSwitch) {
            this.consecutiveSixes = 0;
            this.diceValue = 0;
        }

        const nextPlayer = forceSwitch
            ? ((this.currentPlayer + 1) % this.playerCount)
            : this.getNextPlayer();

        // Skip finished players
        let candidate = nextPlayer;
        let attempts = 0;
        while (this.finishOrder.includes(candidate) && attempts < this.playerCount) {
            candidate = (candidate + 1) % this.playerCount;
            attempts++;
        }

        this.currentPlayer = candidate;
        this.turnCount++;
        this.gameState = 'rolling';

        if (!forceSwitch && this.diceValue !== 6) {
            this.consecutiveSixes = 0;
        }

        return this.currentPlayer;
    }

    /** Record player finish */
    playerFinished(playerIndex) {
        if (!this.finishOrder.includes(playerIndex)) {
            this.finishOrder.push(playerIndex);
        }

        // Check if game is over (all players finished or only one left)
        const activePlayers = [];
        for (let i = 0; i < this.playerCount; i++) {
            if (!this.finishOrder.includes(i)) activePlayers.push(i);
        }

        if (activePlayers.length <= 1) {
            this.gameState = 'finished';
            if (activePlayers.length === 1) {
                this.finishOrder.push(activePlayers[0]);
            }
            return true;
        }
        return false;
    }

    /** Check if a move results in a capture */
    checkCapture(movingPawn, targetMainPos, pawnManager) {
        if (SAFE_POSITIONS.includes(targetMainPos)) return null;

        const capturable = pawnManager.getCapturable(movingPawn.player, targetMainPos);
        return capturable.length > 0 ? capturable : null;
    }

    /** Check if player gets bonus turn from capture or reaching home */
    shouldGetBonusTurn(captured, reachedHome) {
        return captured || reachedHome;
    }
}
