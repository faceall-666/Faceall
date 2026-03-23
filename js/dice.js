/**
 * Dice Controller - النرد
 * التحكم بالنرد مع الأنيميشن
 */
class DiceController {
    constructor() {
        this.container = document.getElementById('dice-container');
        this.diceEl = document.getElementById('dice');
        this.hintEl = document.getElementById('dice-hint');
        this.faces = this.diceEl.querySelectorAll('.dice-face');
        this.currentValue = 1;
        this.isRolling = false;
        this.enabled = false;

        this.showFace(1);
    }

    /** Enable dice for clicking */
    enable() {
        this.enabled = true;
        this.container.classList.remove('disabled');
        this.hintEl.textContent = 'اضغط لرمي النرد';
        this.hintEl.style.visibility = 'visible';
    }

    /** Disable dice */
    disable() {
        this.enabled = false;
        this.container.classList.add('disabled');
        this.hintEl.style.visibility = 'hidden';
    }

    /** Show a specific face */
    showFace(value) {
        this.faces.forEach(f => {
            f.classList.remove('active', 'six-glow');
        });
        const face = this.diceEl.querySelector(`[data-face="${value}"]`);
        if (face) {
            face.classList.add('active');
            if (value === 6) face.classList.add('six-glow');
        }
        this.currentValue = value;
    }

    /** Roll the dice with animation - returns a Promise with the result */
    roll() {
        return new Promise((resolve) => {
            if (this.isRolling || !this.enabled) return resolve(null);

            this.isRolling = true;
            this.enabled = false;
            this.hintEl.style.visibility = 'hidden';

            // Play roll sound
            if (window.soundManager) window.soundManager.play('roll');

            // Quick face cycling animation
            let cycles = 0;
            const maxCycles = 10;
            const cycleInterval = 60;

            const cycle = setInterval(() => {
                const randomFace = Math.floor(Math.random() * 6) + 1;
                this.showFace(randomFace);
                cycles++;

                if (cycles >= maxCycles) {
                    clearInterval(cycle);

                    // Final result
                    const result = Math.floor(Math.random() * 6) + 1;
                    this.showFace(result);
                    this.currentValue = result;

                    // Add roll animation
                    this.diceEl.classList.add('rolling');
                    setTimeout(() => {
                        this.diceEl.classList.remove('rolling');
                    }, 600);

                    // Play result sound
                    setTimeout(() => {
                        if (window.soundManager) {
                            if (result === 6) {
                                window.soundManager.play('six');
                            } else {
                                window.soundManager.play('diceHit');
                            }
                        }

                        this.isRolling = false;
                        resolve(result);
                    }, 400);
                }
            }, cycleInterval);
        });
    }
}
