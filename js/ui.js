/**
 * UI Manager - واجهة المستخدم
 * التحكم بعناصر الواجهة والتفاعل
 */
class UIManager {
    constructor() {
        this.startScreen = document.getElementById('start-screen');
        this.gameScreen = document.getElementById('game-screen');
        this.playersInfo = document.getElementById('players-info');
        this.turnIndicator = document.getElementById('turn-indicator');
        this.turnText = document.getElementById('turn-text');
        this.turnDot = this.turnIndicator.querySelector('.turn-dot');
        this.winOverlay = document.getElementById('win-overlay');
        this.winText = document.getElementById('win-text');
        this.winPlayer = document.getElementById('win-player');
        this.toast = document.getElementById('game-toast');
        this.toastTimer = null;
    }

    /** Switch to game screen */
    showGameScreen(playerCount) {
        this.startScreen.classList.remove('active');
        this.gameScreen.classList.add('active');

        // Hide unused players
        const playerInfos = this.playersInfo.querySelectorAll('.player-info');
        playerInfos.forEach((el, i) => {
            el.style.display = i < playerCount ? 'flex' : 'none';
        });
    }

    /** Switch to start screen */
    showStartScreen() {
        this.gameScreen.classList.remove('active');
        this.startScreen.classList.add('active');
        this.winOverlay.classList.add('hidden');
    }

    /** Update active player indicator */
    setActivePlayer(playerIndex) {
        const infos = this.playersInfo.querySelectorAll('.player-info');
        infos.forEach((el, i) => {
            el.classList.toggle('active', i === playerIndex);
        });

        this.turnText.textContent = `دور ${PLAYER_NAMES[playerIndex]}`;
        this.turnDot.style.background = COLOR_VALUES[COLORS[playerIndex]].main;
    }

    /** Update home count for a player */
    updateHomeCount(playerIndex, finishedCount) {
        const info = this.playersInfo.querySelector(`[data-player="${playerIndex}"]`);
        if (info) {
            const countEl = info.querySelector('.player-home-count span');
            countEl.textContent = finishedCount;
        }
    }

    /** Mark player as finished */
    markPlayerFinished(playerIndex) {
        const info = this.playersInfo.querySelector(`[data-player="${playerIndex}"]`);
        if (info) {
            info.classList.add('finished');
        }
    }

    /** Show win screen */
    showWin(winnerIndex) {
        this.winPlayer.textContent = `${PLAYER_NAMES[winnerIndex]} فاز!`;
        this.winOverlay.classList.remove('hidden');

        // Spawn confetti
        this.spawnConfetti();
    }

    /** Show toast message */
    showToast(message, duration = 2000) {
        this.toast.textContent = message;
        this.toast.classList.remove('hidden');

        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => {
            this.toast.classList.add('hidden');
        }, duration);
    }

    /** Spawn confetti particles */
    spawnConfetti() {
        const container = this.winOverlay;
        const emojis = ['🎉', '⭐', '🏆', '✨', '🎊'];

        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'capture-particle';
                particle.innerHTML = `<span class="star">${emojis[Math.floor(Math.random() * emojis.length)]}</span>`;
                particle.style.left = Math.random() * 80 + 10 + '%';
                particle.style.top = Math.random() * 80 + 10 + '%';
                container.appendChild(particle);

                setTimeout(() => particle.remove(), 1000);
            }, i * 100);
        }
    }

    /** Spawn capture particles at position */
    spawnCaptureEffect(x, y) {
        const layer = document.getElementById('pawns-layer');
        const stars = ['💥', '⭐', '✨'];

        for (let i = 0; i < 6; i++) {
            const particle = document.createElement('div');
            particle.className = 'capture-particle';
            particle.innerHTML = `<span class="star">${stars[i % stars.length]}</span>`;
            particle.style.left = x + '%';
            particle.style.top = y + '%';
            layer.appendChild(particle);

            setTimeout(() => particle.remove(), 800);
        }
    }
}
