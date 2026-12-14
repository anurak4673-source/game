/**
 * ระบบเสียงประกอบเกมแบบ Web Audio API (ทำงานออฟไลน์ 100% ไม่พึ่งไฟล์หรือ CDN ภายนอก)
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.45;

  public configure(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    gainScale = 0.28,
    endFreq?: number,
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    const peak = Math.max(0.001, this.volume * gainScale);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click() {
    this.playTone(620, 0.07, 'triangle', 0, 0.22, 740);
  }

  public selectTech() {
    this.playTone(523.25, 0.09, 'sine', 0, 0.26);
    this.playTone(659.25, 0.12, 'triangle', 0.06, 0.24);
  }

  public deselectTech() {
    this.playTone(480, 0.08, 'sine', 0, 0.2, 340);
  }

  public confirmBuild() {
    this.playTone(392, 0.12, 'triangle', 0, 0.25);
    this.playTone(523.25, 0.14, 'triangle', 0.09, 0.26);
    this.playTone(659.25, 0.16, 'sine', 0.18, 0.28);
    this.playTone(783.99, 0.26, 'sine', 0.28, 0.3);
  }

  public constructionPop() {
    this.playTone(440, 0.08, 'triangle', 0, 0.18, 660);
  }

  public completeFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'sine', i * 0.09, 0.26);
    });
  }

  public inspectBuilding() {
    this.playTone(740, 0.08, 'sine', 0, 0.2);
    this.playTone(987.77, 0.1, 'sine', 0.05, 0.18);
  }

  /** เสียงการระเบิดของเมืองและสัญญาณเตือนภัย (เมื่อผลกระทบเชิงลบมากกว่าเชิงบวก) */
  public cityExplosion() {
    const ctx = this.getContext();
    if (!ctx) return;

    // Deep sub-bass boom
    this.playTone(130, 0.9, 'sawtooth', 0, 0.55, 28);
    this.playTone(95, 1.1, 'triangle', 0.08, 0.5, 22);
    this.playTone(150, 0.75, 'sawtooth', 0.35, 0.42, 32);

    // Filtered noise burst for blast rumble
    const bufferSize = Math.floor(ctx.sampleRate * 1.4);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.48));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 1.3);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.01, this.volume * 0.65), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    // Emergency siren beeps
    this.playTone(720, 0.18, 'square', 0.85, 0.16, 540);
    this.playTone(720, 0.18, 'square', 1.15, 0.16, 540);
  }

  /** เสียงเฉลิมฉลองเมืองที่สนุกสนานและพลุ (เมื่อผลกระทบเชิงบวกมากกว่าเชิงลบ) */
  public cityCelebration() {
    const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    melody.forEach((freq, i) => {
      this.playTone(freq, 0.24, 'triangle', i * 0.1, 0.26);
    });
    // Sparkle firework pops
    this.playTone(1480, 0.14, 'sine', 0.55, 0.2, 2100);
    this.playTone(1760, 0.16, 'sine', 0.85, 0.2, 2400);
  }
}

export const sound = new SoundEngine();
