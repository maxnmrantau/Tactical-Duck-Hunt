/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  private init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.masterGain.gain.value = 0.3;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number = 1) {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playShoot() {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    const duration = 0.3;
    const osc = this.ctx.createOscillator();
    const noise = this.ctx.createBufferSource();
    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * duration, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < output.length; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    noise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(1.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start();
  }

  playHit() {
    this.playTone(150, 'square', 0.1, 0.8);
    setTimeout(() => this.playTone(100, 'square', 0.15, 0.5), 50);
  }

  playEmpty() {
    this.playTone(400, 'sine', 0.05, 0.2);
  }

  playReload() {
    this.playTone(800, 'triangle', 0.05, 0.3);
    setTimeout(() => this.playTone(600, 'triangle', 0.05, 0.3), 100);
    setTimeout(() => this.playTone(1000, 'triangle', 0.08, 0.4), 300);
  }

  playQuack() {
    this.playTone(440, 'sawtooth', 0.1, 0.3);
    setTimeout(() => this.playTone(330, 'sawtooth', 0.15, 0.2), 100);
  }

  playLevelStart() {
    this.playTone(523.25, 'sine', 0.2, 0.5); // C5
    setTimeout(() => this.playTone(659.25, 'sine', 0.2, 0.5), 200); // E5
    setTimeout(() => this.playTone(783.99, 'sine', 0.4, 0.5), 400); // G5
  }

  playSlowMo() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    this.playTone(200, 'sine', 0.5, 0.4);
    setTimeout(() => this.playTone(150, 'sine', 0.8, 0.3), 200);
  }

  playGameOver() {
    this.playTone(392.00, 'sine', 0.3, 0.5);
    setTimeout(() => this.playTone(349.23, 'sine', 0.3, 0.5), 300);
    setTimeout(() => this.playTone(329.63, 'sine', 0.3, 0.5), 600);
    setTimeout(() => this.playTone(261.63, 'sine', 0.8, 0.5), 900);
  }
}

export const soundManager = new SoundManager();
