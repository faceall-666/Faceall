/**
 * Sound Manager - المؤثرات الصوتية
 * يستخدم Web Audio API لتوليد أصوات اللعبة
 */
class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.initialized = false;
    }

    /** Initialize audio context (must be called after user interaction) */
    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            this.enabled = false;
        }
    }

    /** Play a sound effect */
    play(name) {
        if (!this.enabled || !this.ctx) return;

        // Resume context if suspended
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        switch (name) {
            case 'roll': this.playRoll(); break;
            case 'diceHit': this.playDiceHit(); break;
            case 'six': this.playSix(); break;
            case 'move': this.playMove(); break;
            case 'step': this.playStep(); break;
            case 'capture': this.playCapture(); break;
            case 'home': this.playHome(); break;
            case 'win': this.playWin(); break;
            case 'click': this.playClick(); break;
            case 'error': this.playError(); break;
        }
    }

    /** Helper: create oscillator note */
    playNote(freq, type, duration, volume = 0.15) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    /** Helper: noise burst */
    playNoise(duration, volume = 0.05) {
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * volume;
        }
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start();
    }

    playRoll() {
        // Rattling dice sound
        for (let i = 0; i < 5; i++) {
            setTimeout(() => this.playNoise(0.05, 0.08), i * 50);
        }
    }

    playDiceHit() {
        this.playNote(200, 'triangle', 0.15, 0.1);
        this.playNoise(0.08, 0.06);
    }

    playSix() {
        // Exciting ascending notes
        this.playNote(523, 'sine', 0.15, 0.12);
        setTimeout(() => this.playNote(659, 'sine', 0.15, 0.12), 100);
        setTimeout(() => this.playNote(784, 'sine', 0.2, 0.15), 200);
    }

    playMove() {
        this.playNote(440, 'sine', 0.1, 0.08);
    }

    playStep() {
        this.playNote(600 + Math.random() * 200, 'sine', 0.06, 0.05);
    }

    playCapture() {
        // Dramatic descending
        this.playNote(800, 'sawtooth', 0.1, 0.1);
        setTimeout(() => this.playNote(400, 'sawtooth', 0.15, 0.1), 80);
        setTimeout(() => this.playNote(200, 'sawtooth', 0.2, 0.08), 160);
        this.playNoise(0.15, 0.1);
    }

    playHome() {
        // Victory jingle
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playNote(freq, 'sine', 0.2, 0.12), i * 120);
        });
    }

    playWin() {
        // Full victory fanfare
        const melody = [523, 523, 659, 784, 659, 784, 1047];
        melody.forEach((freq, i) => {
            setTimeout(() => this.playNote(freq, 'sine', 0.25, 0.15), i * 150);
        });
    }

    playClick() {
        this.playNote(800, 'sine', 0.05, 0.06);
    }

    playError() {
        this.playNote(200, 'square', 0.2, 0.08);
    }
}
