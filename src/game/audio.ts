// Procedural Web Audio API retro 8-bit/16-bit Western SFX & chiptune BGM engine

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private bgmEnabled = true;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private isBossTrack = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopBgm();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setBgmEnabled(enabled: boolean) {
    this.bgmEnabled = enabled;
    if (!enabled) {
      this.stopBgm();
    }
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public unlock() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private createNoiseBuffer() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.12,
    delay = 0
  ) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + duration
      );
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  private noise(
    duration: number,
    volume = 0.14,
    filterFreq = 1800,
    delay = 0
  ) {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  public playShoot(heavy = false) {
    this.unlock();
    if (heavy) {
      this.tone(280, 95, 0.08, 'sawtooth', 0.12);
      this.noise(0.06, 0.14, 1200);
    } else {
      this.tone(460, 140, 0.065, 'square', 0.09);
      this.noise(0.045, 0.1, 2200);
    }
  }

  public playShotgun() {
    this.unlock();
    this.tone(210, 55, 0.14, 'sawtooth', 0.16);
    this.noise(0.14, 0.22, 950);
  }

  public playDash() {
    this.unlock();
    this.noise(0.11, 0.13, 2800);
    this.tone(260, 520, 0.08, 'triangle', 0.08);
  }

  public playEnemyHit() {
    this.unlock();
    this.tone(240, 140, 0.045, 'square', 0.07);
  }

  public playEnemyKill(heavy = false) {
    this.unlock();
    if (heavy) {
      this.tone(180, 48, 0.18, 'sawtooth', 0.16);
      this.noise(0.15, 0.16, 700);
    } else {
      this.tone(320, 90, 0.09, 'square', 0.1);
      this.noise(0.06, 0.09, 1400);
    }
  }

  public playCoin(big = false) {
    this.unlock();
    if (big) {
      this.tone(988, 988, 0.06, 'square', 0.1, 0);
      this.tone(1319, 1319, 0.06, 'square', 0.1, 0.06);
      this.tone(1568, 1568, 0.14, 'square', 0.11, 0.12);
    } else {
      this.tone(1175, 1175, 0.055, 'square', 0.09, 0);
      this.tone(1568, 1568, 0.11, 'square', 0.09, 0.05);
    }
  }

  public playPowerup() {
    this.unlock();
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => {
      this.tone(n, n, 0.075, 'square', 0.09, idx * 0.055);
    });
  }

  public playNuke() {
    this.unlock();
    this.noise(0.45, 0.28, 380);
    this.tone(160, 32, 0.42, 'sawtooth', 0.22);
    this.tone(95, 28, 0.45, 'triangle', 0.18, 0.04);
  }

  public playSmoke() {
    this.unlock();
    this.noise(0.24, 0.16, 1600);
    this.tone(620, 220, 0.18, 'sine', 0.1);
  }

  public playPlayerHit() {
    this.unlock();
    this.tone(220, 65, 0.22, 'sawtooth', 0.18);
    this.tone(175, 55, 0.24, 'square', 0.14, 0.05);
    this.noise(0.18, 0.18, 600);
  }

  public playBuy() {
    this.unlock();
    this.tone(587, 587, 0.06, 'triangle', 0.12, 0);
    this.tone(880, 880, 0.08, 'triangle', 0.12, 0.06);
    this.tone(1175, 1175, 0.14, 'square', 0.1, 0.12);
  }

  public playStageClear() {
    this.unlock();
    const melody = [523, 659, 784, 1046, 988, 1046];
    const times = [0, 0.08, 0.16, 0.24, 0.36, 0.44];
    melody.forEach((n, i) => {
      this.tone(n, n, i === 5 ? 0.24 : 0.08, 'square', 0.1, times[i]);
    });
  }

  public playBossWarn() {
    this.unlock();
    this.tone(196, 185, 0.22, 'sawtooth', 0.14, 0);
    this.tone(196, 185, 0.22, 'sawtooth', 0.14, 0.28);
    this.tone(147, 130, 0.42, 'sawtooth', 0.16, 0.56);
  }

  public playGameOver() {
    this.unlock();
    const notes = [392, 370, 349, 293];
    notes.forEach((n, i) => {
      this.tone(n, n * 0.94, i === 3 ? 0.42 : 0.16, 'sawtooth', 0.11, i * 0.17);
    });
  }

  public playVictory() {
    this.unlock();
    const notes = [523, 659, 784, 1046, 784, 1046, 1319];
    notes.forEach((n, i) => {
      this.tone(n, n, i === 6 ? 0.35 : 0.1, 'square', 0.11, i * 0.1);
    });
  }

  public playAchievement() {
    this.unlock();
    // Bright heroic Western brass/chiptune trophy fanfare
    const notes = [587.3, 740.0, 880.0, 1174.7, 1480.0];
    const delays = [0, 0.065, 0.13, 0.21, 0.3];
    const durs = [0.08, 0.08, 0.09, 0.14, 0.28];
    notes.forEach((n, i) => {
      this.tone(n, n, durs[i], 'triangle', 0.13, delays[i]);
      this.tone(n * 0.5, n * 0.5, durs[i], 'square', 0.05, delays[i]);
    });
  }

  public startBgm(boss = false) {
    this.isBossTrack = boss;
    if (this.muted || !this.bgmEnabled) return;
    this.unlock();
    if (this.bgmTimer !== null) return;

    // Catchy Western gallop chiptune (D minor / Dorian frontier vibe)
    const prairieBass = [
      146.8, 0, 220, 146.8, 174.6, 0, 220, 174.6,
      196.0, 0, 261.6, 196.0, 164.8, 0, 220, 130.8,
    ];
    const prairieLead = [
      587.3, 0, 659.2, 698.5, 587.3, 0, 523.3, 440.0,
      523.3, 0, 587.3, 523.3, 440.0, 0, 392.0, 440.0,
    ];

    const bossBass = [
      110, 110, 130.8, 110, 146.8, 110, 138.6, 130.8,
      110, 110, 164.8, 146.8, 130.8, 123.5, 110, 98,
    ];
    const bossLead = [
      440, 0, 523.3, 493.9, 440, 0, 329.6, 392,
      440, 0, 587.3, 554.4, 523.3, 493.9, 440, 0,
    ];

    this.bgmStep = 0;
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.bgmEnabled || !this.ctx) return;
      const idx = this.bgmStep % 16;
      const bass = this.isBossTrack ? bossBass[idx] : prairieBass[idx];
      const lead = this.isBossTrack ? bossLead[idx] : prairieLead[idx];

      if (bass > 0) {
        this.tone(bass, bass, 0.11, 'triangle', 0.055);
      }
      if (lead > 0) {
        this.tone(lead, lead, 0.09, 'square', 0.028);
      }
      if (idx % 4 === 2) {
        this.noise(0.03, 0.025, 3600);
      }
      this.bgmStep++;
    }, 155);
  }

  public stopBgm() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const retroAudio = new RetroAudioEngine();
