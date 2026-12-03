/**
 * Sound effects & background music engine using native Web Audio API + HTMLAudioElement.
 */

/**
 * ตั้งค่าเสียงเพลงพื้นหลัง (Background Music) ช่วงเปิดคำถามเกมทายใจผู้บริหาร
 * - src: พาธไฟล์เสียงในโฟลเดอร์ public/
 * - volume: ความดังของเพลง (0.0 = ปิดเสียง, 0.5 = ดังกลาง, 1.0 = ดังสุด)
 * - loop: true = เล่นวนซ้ำจนกว่าจะกดเฉลยคำตอบ, false = เล่นรอบเดียว
 */
export const BGM_CONFIG = {
  src: "/audio/tayjai-bgm.mp3",
  volume: 0.45,
  loop: true,
} as const;

class SoundEffects {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;

  private getBgm(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.bgm) {
      const audio = new Audio(BGM_CONFIG.src);
      audio.loop = BGM_CONFIG.loop;
      audio.volume = BGM_CONFIG.volume;
      audio.preload = "auto";
      this.bgm = audio;
    }
    return this.bgm;
  }

  /** เริ่มเล่นเพลงพื้นหลังตั้งแต่ต้น (เมื่อเปิดคำถามขึ้นมา) */
  startBgm() {
    const audio = this.getBgm();
    if (!audio) return;
    audio.volume = BGM_CONFIG.volume;
    audio.loop = BGM_CONFIG.loop;
    if (!audio.paused) return;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // Ignore browser autoplay restrictions if not triggered by user gesture.
    });
  }

  /** หยุดเล่นเพลงพื้นหลัง (เมื่อกดเฉลยคำตอบ หรือออกจากหน้าคำถาม) */
  stopBgm() {
    if (!this.bgm) return;
    this.bgm.pause();
    this.bgm.currentTime = 0;
  }

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /**
   * Sound effect played on answer reveal:
   * - "correct": Joyful fanfare chord arpeggio
   * - "wrong": Playful descending buzzer
   * - "neutral": Dramatic shimmering reveal chord
   */
  playReveal(type: "correct" | "wrong" | "neutral" = "neutral") {
    const ctx = this.getContext();
    if (!ctx) return;

    if (type === "correct") {
      this.playFanfareCorrect(ctx);
    } else if (type === "wrong") {
      this.playBuzzerWrong(ctx);
    } else {
      this.playDramaticReveal(ctx);
    }
  }

  private playFanfareCorrect(ctx: AudioContext) {
    const now = ctx.currentTime;
    // Energetic Major Arpeggio: C5, E5, G5, C6 with harmonics
    const notes = [
      { f: 523.25, t: 0.0 },
      { f: 659.25, t: 0.08 },
      { f: 783.99, t: 0.16 },
      { f: 1046.5, t: 0.24 },
      { f: 1318.51, t: 0.34 },
    ];

    notes.forEach(({ f, t }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now + t);

      gain.gain.setValueAtTime(0, now + t);
      gain.gain.linearRampToValueAtTime(0.35, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + t);
      osc.stop(now + t + 0.6);
    });
  }

  private playBuzzerWrong(ctx: AudioContext) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(130, now + 0.45);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.25, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.45);
  }

  private playDramaticReveal(ctx: AudioContext) {
    const now = ctx.currentTime;
    // Shimmer chord (C major add9)
    const chord = [523.25, 587.33, 659.25, 783.99, 1046.5];
    chord.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.85);
    });
  }

  /**
   * Sound effect when the wheel is ticking / spinning
   */
  playTick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(250, now + 0.035);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.035);
  }

  /**
   * Full victory fanfare when all 15 questions are completed
   */
  playAllDoneFanfare() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const sequence = [
      { f: 523.25, d: 0.12, t: 0.0 },
      { f: 523.25, d: 0.12, t: 0.14 },
      { f: 523.25, d: 0.12, t: 0.28 },
      { f: 659.25, d: 0.35, t: 0.42 },
      { f: 587.33, d: 0.12, t: 0.8 },
      { f: 659.25, d: 0.12, t: 0.94 },
      { f: 783.99, d: 0.55, t: 1.08 },
    ];

    sequence.forEach(({ f, d, t }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now + t);

      gain.gain.setValueAtTime(0, now + t);
      gain.gain.linearRampToValueAtTime(0.3, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + t + d);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + t);
      osc.stop(now + t + d);
    });
  }
}

export const sound = new SoundEffects();
