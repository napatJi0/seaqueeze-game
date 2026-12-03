/**
 * Intense industrial / game-show sound effects for Plinko using native Web Audio API.
 */

/**
 * ตั้งค่าเสียงเอฟเฟกต์ในเกม Plinko
 * - enabled: true = เปิดเสียง, false = ปิดเสียง
 * - hitVolume: ความดังเสียงคุกกี้ตกกระทบสิ่งกีดขวาง (0.0 - 1.0)
 * - countdownVolume: ความดังเสียงนับถอยหลัง 3-2-1-ปล่อย (0.0 - 1.0)
 * - finishVolume: ความดังเสียงตอนจบรอบ / จบเกม (0.0 - 1.0)
 * - minIntervalMs: ระยะห่างขั้นต่ำระหว่างเสียงตกกระทบ (มิลลิวินาที)
 */
export const PLINKO_AUDIO_CONFIG = {
  enabled: true,
  hitVolume: 0.8,
  countdownVolume: 0.85,
  finishVolume: 0.8,
  minIntervalMs: 32,
} as const;

/**
 * ตั้งค่าเสียงเพลงพื้นหลัง (Background Music) วนลูปในเกม Plinko
 * - src: พาธไฟล์เสียงใน public/
 * - volume: ความดังของเพลง (0.0 = ปิดเสียง, 0.22 = คลอพอดีไม่กลบเสียงเอฟเฟกต์, 1.0 = ดังสุด)
 * - loop: true = เล่นวนซ้ำตลอดเวลา
 */
export const PLINKO_BGM_CONFIG = {
  enabled: true,
  src: "/audio/plinko-bgm.mp3",
  volume: 0.22,
  loop: true,
} as const;

class PlinkoAudio {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private bgmDesired = false;
  private lastHitAt = 0;

  private isPlinkoRoute(): boolean {
    return typeof window !== "undefined" && window.location.pathname.startsWith("/plinko");
  }

  private getBgm(): HTMLAudioElement | null {
    if (typeof window === "undefined" || !PLINKO_BGM_CONFIG.enabled) return null;
    if (!this.bgm) {
      const audio = new Audio(PLINKO_BGM_CONFIG.src);
      audio.loop = PLINKO_BGM_CONFIG.loop;
      audio.volume = PLINKO_BGM_CONFIG.volume;
      audio.preload = "auto";
      this.bgm = audio;
    }
    return this.bgm;
  }

  /** เริ่มเล่นเพลงพื้นหลังวนลูปในเกม Plinko (เล่นเฉพาะหน้า /plinko เท่านั้น) */
  startBgm(): void {
    if (!this.isPlinkoRoute()) {
      this.stopBgm();
      return;
    }
    const audio = this.getBgm();
    if (!audio) return;
    this.bgmDesired = true;
    audio.volume = PLINKO_BGM_CONFIG.volume;
    audio.loop = PLINKO_BGM_CONFIG.loop;
    if (!audio.paused) return;
    void audio
      .play()
      .then(() => {
        if (!this.bgmDesired || !this.isPlinkoRoute()) {
          this.stopBgm();
        }
      })
      .catch(() => {
        // Browser autoplay policy may require a user gesture first; caller retries on interaction.
      });
  }

  /** หยุดเล่นเพลงพื้นหลังเมื่อออกจากเกม Plinko */
  stopBgm(): void {
    this.bgmDesired = false;
    if (!this.bgm) return;
    this.bgm.pause();
    this.bgm.currentTime = 0;
  }

  private getContext(): AudioContext | null {
    if (typeof window === "undefined" || !PLINKO_AUDIO_CONFIG.enabled) return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Heavy metallic/industrial impact thud + sharp clack scaled by collision speed. */
  playHit(speed: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHitAt < PLINKO_AUDIO_CONFIG.minIntervalMs) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.lastHitAt = nowMs;

    const now = ctx.currentTime;
    const strength = Math.min(1, Math.max(0.3, speed / 6.5));
    const vol = PLINKO_AUDIO_CONFIG.hitVolume * strength;

    // 1. Sub-bass punch
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(210 + strength * 70, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.065);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(vol, now + 0.003);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.08);

    // 2. Sharp metallic clack
    const clack = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const clackGain = ctx.createGain();
    clack.type = "sawtooth";
    clack.frequency.setValueAtTime(980 + Math.random() * 260, now);
    clack.frequency.exponentialRampToValueAtTime(320, now + 0.04);
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(2.2, now);
    clackGain.gain.setValueAtTime(0.0001, now);
    clackGain.gain.linearRampToValueAtTime(vol * 0.55, now + 0.002);
    clackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    clack.connect(filter);
    filter.connect(clackGain);
    clackGain.connect(ctx.destination);
    clack.start(now);
    clack.stop(now + 0.05);
  }

  /** Tense industrial pulse for 3-2-1 and an explosive arena drop slam for DROP (0). */
  playCountdown(step: number): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = PLINKO_AUDIO_CONFIG.countdownVolume;
    const isDrop = step <= 0;

    if (!isDrop) {
      // Deep ominous taiko thump + gritty sawtooth stab
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(125, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.22);
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.linearRampToValueAtTime(vol, now + 0.008);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.25);

      const stab = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const stabGain = ctx.createGain();
      stab.type = "sawtooth";
      stab.frequency.setValueAtTime(220, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.18);
      stabGain.gain.setValueAtTime(0.0001, now);
      stabGain.gain.linearRampToValueAtTime(vol * 0.4, now + 0.006);
      stabGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      stab.connect(filter);
      filter.connect(stabGain);
      stabGain.connect(ctx.destination);
      stab.start(now);
      stab.stop(now + 0.2);
      return;
    }

    // DROP: Sub-boom + brassy power chord
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = "sine";
    boom.frequency.setValueAtTime(160, now);
    boom.frequency.exponentialRampToValueAtTime(36, now + 0.42);
    boomGain.gain.setValueAtTime(0.0001, now);
    boomGain.gain.linearRampToValueAtTime(vol * 1.1, now + 0.01);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
    boom.connect(boomGain);
    boomGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.45);

    [146.83, 220.0, 293.66].forEach((freq) => {
      const horn = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      horn.type = "sawtooth";
      horn.frequency.setValueAtTime(freq, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(480, now + 0.38);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol * 0.28, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      horn.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      horn.start(now);
      horn.stop(now + 0.42);
    });
  }

  /** Dramatic arena synth hit + rising brass chord when a round completes. */
  playRoundComplete(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = PLINKO_AUDIO_CONFIG.finishVolume;
    const notes = [
      { f: 220.0, t: 0.0, d: 0.28 },
      { f: 277.18, t: 0.08, d: 0.28 },
      { f: 329.63, t: 0.16, d: 0.34 },
      { f: 440.0, t: 0.24, d: 0.6 },
    ];

    notes.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, now + t);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, now + t);
      filter.frequency.exponentialRampToValueAtTime(600, now + t + d);
      g.gain.setValueAtTime(0.0001, now + t);
      g.gain.linearRampToValueAtTime(vol * 0.35, now + t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + d);
      osc.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  }

  /** Grand finale fanfare when all 60 rounds finish (Final Podium). */
  playGameFinished(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = PLINKO_AUDIO_CONFIG.finishVolume;
    const sequence = [
      { f: 261.63, t: 0.0, d: 0.18 },
      { f: 329.63, t: 0.14, d: 0.18 },
      { f: 392.0, t: 0.28, d: 0.22 },
      { f: 523.25, t: 0.44, d: 0.75 },
      { f: 659.25, t: 0.44, d: 0.75 },
      { f: 783.99, t: 0.44, d: 0.75 },
    ];

    // Deep impact on final chord
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(110, now + 0.44);
    sub.frequency.exponentialRampToValueAtTime(38, now + 1.1);
    subGain.gain.setValueAtTime(0.0001, now + 0.44);
    subGain.gain.linearRampToValueAtTime(vol * 0.9, now + 0.46);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now + 0.44);
    sub.stop(now + 1.2);

    sequence.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, now + t);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2800, now + t);
      filter.frequency.exponentialRampToValueAtTime(750, now + t + d);
      g.gain.setValueAtTime(0.0001, now + t);
      g.gain.linearRampToValueAtTime(vol * 0.32, now + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + d);
      osc.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  }
}

export const plinkoAudio = new PlinkoAudio();
