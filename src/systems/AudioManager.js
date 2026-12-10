class CozyAudioManager {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.musicTimer = null;
    this.ambientTimer = null;
    this.currentArea = 'meadow';
    this.stepIndex = 0;
    this.unlocked = false;

    // Gentle pentatonic music-box melody (C5, D5, E5, G5, A5, C6)
    this.melody = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 587.33, 659.25];
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    this.syncLoops();
  }

  setSettings({ musicEnabled, sfxEnabled }) {
    if (typeof musicEnabled === 'boolean') this.musicEnabled = musicEnabled;
    if (typeof sfxEnabled === 'boolean') this.sfxEnabled = sfxEnabled;
    if (this.unlocked) this.syncLoops();
  }

  setArea(areaId) {
    this.currentArea = areaId;
  }

  syncLoops() {
    if (this.musicEnabled && !this.musicTimer) {
      this.musicTimer = setInterval(() => {
        if (!this.musicEnabled || !this.ctx || document.visibilityState === 'hidden') return;
        const note = this.melody[this.stepIndex % this.melody.length];
        this.stepIndex += 1;
        this.playTone(note, 0, 1.35, 0.018, 'sine');
        if (this.stepIndex % 4 === 1) {
          this.playTone(note * 0.5, 0.05, 1.8, 0.012, 'triangle');
        }
      }, 1150);
    } else if (!this.musicEnabled && this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }

    if (this.musicEnabled && !this.ambientTimer) {
      this.ambientTimer = setInterval(() => {
        if (!this.musicEnabled || !this.ctx || document.visibilityState === 'hidden') return;
        if (this.currentArea === 'meadow') {
          // Soft gentle bird chirp
          this.playTone(1318.5, 0, 0.12, 0.009, 'sine');
          this.playTone(1567.98, 0.11, 0.14, 0.008, 'sine');
        } else if (this.currentArea === 'moonlight') {
          // Soft nocturnal shimmer
          this.playTone(987.77, 0, 0.4, 0.007, 'sine');
        } else if (this.currentArea === 'sunset') {
          this.playTone(440, 0, 0.9, 0.008, 'triangle');
        }
      }, 4200);
    } else if (!this.musicEnabled && this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  playTone(freq, delay = 0, duration = 0.45, volume = 0.04, type = 'sine') {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playCollect() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(659.25, 0, 0.3, 0.045);
    this.playTone(880.0, 0.07, 0.38, 0.04);
    this.playTone(1046.5, 0.14, 0.5, 0.035);
  }

  playQuestComplete() {
    if (!this.sfxEnabled) return;
    this.unlock();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, idx * 0.09, 0.65, 0.042);
    });
  }

  playClick() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(740, 0, 0.14, 0.025);
  }

  playScoop() {
    if (!this.sfxEnabled) return;
    this.unlock();
    this.playTone(587.33, 0, 0.22, 0.04);
    this.playTone(880.0, 0.08, 0.34, 0.035);
  }

  dispose() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    if (this.ambientTimer) clearInterval(this.ambientTimer);
    this.musicTimer = null;
    this.ambientTimer = null;
  }
}

export const audioManager = new CozyAudioManager();
