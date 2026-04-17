/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundManager {
  private ctx: AudioContext | null = null;
  private masterVolume: GainNode | null = null;

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterVolume = this.ctx.createGain();
    this.masterVolume.gain.value = 0.2;
    this.masterVolume.connect(this.ctx.destination);
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume = 1) {
    if (!this.ctx || !this.masterVolume) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.masterVolume);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playMove() {
    this.playTone(440, 'square', 0.05, 0.2);
  }

  playDamage() {
    this.playTone(100, 'sawtooth', 0.3, 0.5);
    this.playTone(50, 'sawtooth', 0.5, 0.5);
  }

  playCollect() {
    this.playTone(880, 'square', 0.1, 0.3);
    setTimeout(() => this.playTone(1320, 'square', 0.1, 0.3), 50);
  }

  playWin() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 'square', 0.2, 0.4), i * 150);
    });
  }

  playGameOver() {
    const notes = [440, 349.23, 329.63, 261.63];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 'sawtooth', 0.4, 0.4), i * 250);
    });
  }
}

export const sounds = new SoundManager();
