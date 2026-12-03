"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { TAYJAI_EXECUTIVES, type TayjaiExecutive, type TayjaiQuestion } from "@/data/tayjai/questions";
import {
  clearCloudTayjaiProgress,
  fetchCloudTayjaiProgress,
  pushCloudTayjaiExecutive,
} from "@/lib/storage/cloud-sync";
import { sound } from "@/lib/tayjai/audio";

// ─── Persistence ────────────────────────────────────────────────────────────
const STORAGE_KEY_PREFIX = "tayjai_progress_";

interface Progress {
  executiveId: string;
  askedIds: string[];
}

export function loadProgress(id: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + id);
    if (!raw) return [];
    return (JSON.parse(raw) as Progress).askedIds ?? [];
  } catch {
    return [];
  }
}

export function saveProgress(id: string, askedIds: string[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    STORAGE_KEY_PREFIX + id,
    JSON.stringify({ executiveId: id, askedIds })
  );
  void pushCloudTayjaiExecutive(id, askedIds);
}

export function clearProgress(id: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY_PREFIX + id);
  void clearCloudTayjaiProgress(id);
}

export function clearAllProgress() {
  if (typeof window === "undefined") return;
  const toRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_KEY_PREFIX)) {
      toRemove.push(key);
    }
  }
  toRemove.forEach((k) => localStorage.removeItem(k));
  void clearCloudTayjaiProgress();
}

/** Pull latest Tayjai progress from cloud KV and sync into localStorage. */
export async function syncTayjaiFromCloud(): Promise<Record<string, string[]> | null> {
  const { configured, progress } = await fetchCloudTayjaiProgress();
  if (!configured || typeof window === "undefined") return null;
  for (const exec of TAYJAI_EXECUTIVES) {
    const ids = progress[exec.id];
    if (ids && ids.length > 0) {
      localStorage.setItem(
        STORAGE_KEY_PREFIX + exec.id,
        JSON.stringify({ executiveId: exec.id, askedIds: ids })
      );
    } else {
      localStorage.removeItem(STORAGE_KEY_PREFIX + exec.id);
    }
  }
  return progress;
}

// ─── Wheel Spin Hook ─────────────────────────────────────────────────────────
export type WheelPhase = "idle" | "spinning" | "done";

interface UseWheelReturn {
  phase: WheelPhase;
  angle: number;
  spin: () => void;
}

export function useSpinWheel(
  itemCount: number,
  onLanded: (index: number) => void
): UseWheelReturn {
  const [phase, setPhase] = useState<WheelPhase>("idle");
  const [angle, setAngle] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startAngleRef = useRef(0);
  const landedRef = useRef(false);

  const spin = useCallback(() => {
    if (phase === "spinning" || itemCount === 0) return;
    landedRef.current = false;
    setPhase("spinning");

    const pickedIndex = Math.floor(Math.random() * itemCount);
    const sliceAngle = 360 / itemCount;
    const extra = 6 + Math.floor(Math.random() * 3);
    const finalAngle =
      startAngleRef.current +
      extra * 360 +
      (360 - pickedIndex * sliceAngle - sliceAngle / 2);

    const start = startAngleRef.current;
    const duration = 3800 + Math.random() * 600;
    const t0 = performance.now();

    function easeOutQuart(t: number) {
      return 1 - Math.pow(1 - t, 4);
    }

    let lastTickSlice = -1;

    function animate(now: number) {
      const p = Math.min((now - t0) / duration, 1);
      const cur = start + (finalAngle - start) * easeOutQuart(p);
      setAngle(cur);

      // Play tick sound when passing slice boundaries
      const currentTickSlice = Math.floor(cur / (sliceAngle / 1.5));
      if (currentTickSlice !== lastTickSlice) {
        lastTickSlice = currentTickSlice;
        sound.playTick();
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        startAngleRef.current = finalAngle;
        setPhase("done");
        if (!landedRef.current) {
          landedRef.current = true;
          onLanded(pickedIndex);
        }
      }
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(animate);
  }, [angle, itemCount, onLanded, phase]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  return { phase, angle, spin };
}

// ─── Wheel Canvas ────────────────────────────────────────────────────────────
const SLICE_COLORS: [string, string][] = [
  ["#1e1040", "#7c3aed"], // purple
  ["#0f1e40", "#2563eb"], // blue
  ["#2a081a", "#e11d48"], // rose/pink
  ["#06281e", "#059669"], // emerald
  ["#2b1805", "#d97706"], // amber
  ["#082430", "#0891b2"], // cyan
  ["#240a2b", "#9333ea"], // violet
  ["#2a1e05", "#ca8a04"], // yellow
];

export function WheelCanvas({
  questions,
  angle,
  phase,
  size = 380,
}: {
  questions: TayjaiQuestion[];
  angle: number;
  phase: WheelPhase;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const count = questions.length;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || count === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 12;

    ctx.clearRect(0, 0, size, size);

    // Outer glow ring
    const isSpinning = phase === "spinning";
    ctx.save();
    ctx.shadowColor = isSpinning ? "#ff2b78" : "#ec4899";
    ctx.shadowBlur = isSpinning ? 45 : 22;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.strokeStyle = isSpinning ? "#ff2b78" : "#a855f7";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    const sliceAngle = (2 * Math.PI) / count;
    const rotRad = ((angle - 90) * Math.PI) / 180;

    for (let i = 0; i < count; i++) {
      const start = rotRad + i * sliceAngle;
      const end = start + sliceAngle;
      const mid = start + sliceAngle / 2;
      const colorPair = SLICE_COLORS[i % SLICE_COLORS.length] ?? ["#1e1040", "#7c3aed"];
      const bg = colorPair[0];
      const accent = colorPair[1];

      // Slice fill with radial gradient
      const grad = ctx.createRadialGradient(
        cx + Math.cos(mid) * r * 0.4,
        cy + Math.sin(mid) * r * 0.4,
        0,
        cx,
        cy,
        r
      );
      grad.addColorStop(0, `${accent}66`);
      grad.addColorStop(1, bg);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Outer accent arc
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 3, start + 0.02, end - 0.02);
      ctx.strokeStyle = `${accent}ee`;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // Q-number label
      const lx = cx + Math.cos(mid) * r * 0.65;
      const ly = cy + Math.sin(mid) * r * 0.65;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(mid + Math.PI / 2);
      const fontSize = Math.max(13, Math.round(size / (count > 10 ? 22 : 18)));
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.9)";
      ctx.shadowBlur = 8;
      ctx.fillText(`Q${i + 1}`, 0, 0);
      ctx.restore();
    }

    // Centre hub
    const hubGrad = ctx.createRadialGradient(cx, cy - 4, 0, cx, cy, 34);
    hubGrad.addColorStop(0, "#555555");
    hubGrad.addColorStop(1, "#0f0f15");
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fillStyle = hubGrad;
    ctx.fill();
    ctx.strokeStyle = "#ff2b78";
    ctx.lineWidth = 5;
    ctx.shadowColor = "#ff2b78";
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Pointer arrow at top
    ctx.save();
    ctx.shadowColor = "#ff2b78";
    ctx.shadowBlur = 26;
    ctx.beginPath();
    ctx.moveTo(cx - 16, 2);
    ctx.lineTo(cx + 16, 2);
    ctx.lineTo(cx, 34);
    ctx.closePath();
    ctx.fillStyle = "#ff2b78";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }, [angle, count, phase, size, questions]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      aria-label="วงล้อสุ่มคำถาม"
    />
  );
}

// ─── Kahoot Countdown Hook ────────────────────────────────────────────────────
export const QUESTION_TIME = 10; // seconds

export type QuestionPhase =
  | "idle" // Wheel shown, no active question
  | "question" // Countdown active
  | "time_up" // Timer hit 0, waiting for host to reveal
  | "revealed"; // Answer revealed

export function useCountdown(
  active: boolean,
  onTimeUp: () => void
): { timeLeft: number; pct: number } {
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTimeUpRef = useRef(onTimeUp);
  onTimeUpRef.current = onTimeUp;

  useEffect(() => {
    if (!active) {
      setTimeLeft(QUESTION_TIME);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    setTimeLeft(QUESTION_TIME);
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          onTimeUpRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [active]);

  return { timeLeft, pct: timeLeft / QUESTION_TIME };
}

// ─── Main Game Hook ───────────────────────────────────────────────────────────
export function useTayjaiGame(executive: TayjaiExecutive) {
  const allQuestions = executive.questions;

  const [askedIds, setAskedIds] = useState<string[]>(() =>
    loadProgress(executive.id)
  );

  useEffect(() => {
    let active = true;
    void syncTayjaiFromCloud().then((progress) => {
      if (active && progress) {
        setAskedIds(progress[executive.id] ?? []);
      }
    });
    return () => {
      active = false;
    };
  }, [executive.id]);
  const [currentQuestion, setCurrentQuestion] = useState<TayjaiQuestion | null>(
    null
  );
  const [selectedAnswer, setSelectedAnswer] = useState<"A" | "B" | null>(null);
  const [qPhase, setQPhase] = useState<QuestionPhase>("idle");
  const [showAllDoneDialog, setShowAllDoneDialog] = useState(false);

  const remaining = allQuestions.filter((q) => !askedIds.includes(q.id));

  const handleTimeUp = useCallback(() => setQPhase("time_up"), []);
  const countdown = useCountdown(qPhase === "question", handleTimeUp);

  // Play background music while a question is open (question / time_up) until the host reveals the answer.
  useEffect(() => {
    if (currentQuestion && (qPhase === "question" || qPhase === "time_up")) {
      sound.startBgm();
    } else {
      sound.stopBgm();
    }
    return () => {
      sound.stopBgm();
    };
  }, [currentQuestion, qPhase]);

  const handleLanded = useCallback(
    (index: number) => {
      if (remaining.length === 0) return;
      const question = remaining[index % remaining.length] ?? null;
      if (!question) return;
      // Allow user to see what question index was picked, then transition
      setTimeout(() => {
        setCurrentQuestion(question);
        setSelectedAnswer(null);
        setQPhase("question");
      }, 900);
    },
    [remaining]
  );

  const { phase: wheelPhase, angle, spin } = useSpinWheel(
    remaining.length,
    handleLanded
  );

  // Skip countdown → go straight to time_up
  const skipToReveal = useCallback(() => {
    if (qPhase !== "question") return;
    setQPhase("time_up");
  }, [qPhase]);

  // Host presses "เฉลยคำตอบ"
  const revealAnswer = useCallback(() => {
    if (!currentQuestion || qPhase === "revealed") return;
    sound.stopBgm();
    const next = [...askedIds, currentQuestion.id];
    setAskedIds(next);
    saveProgress(executive.id, next);
    setQPhase("revealed");

    // Play Sound Effect on Reveal!
    if (selectedAnswer) {
      if (selectedAnswer === currentQuestion.answer) {
        sound.playReveal("correct");
      } else {
        sound.playReveal("wrong");
      }
    } else {
      sound.playReveal("neutral");
    }
  }, [askedIds, currentQuestion, executive.id, qPhase, selectedAnswer]);

  // Next question
  const nextQuestion = useCallback(() => {
    if (!currentQuestion) return;
    const next = [...askedIds];
    if (!next.includes(currentQuestion.id)) {
      next.push(currentQuestion.id);
      setAskedIds(next);
      saveProgress(executive.id, next);
    }
    const newRemaining = allQuestions.filter((q) => !next.includes(q.id));
    if (newRemaining.length === 0) {
      setShowAllDoneDialog(true);
      sound.playAllDoneFanfare();
    }
    setCurrentQuestion(null);
    setSelectedAnswer(null);
    setQPhase("idle");
  }, [allQuestions, askedIds, currentQuestion, executive.id]);

  // Restart only this executive
  const restartSingle = useCallback(() => {
    clearProgress(executive.id);
    setAskedIds([]);
    setCurrentQuestion(null);
    setSelectedAnswer(null);
    setQPhase("idle");
    setShowAllDoneDialog(false);
  }, [executive.id]);

  // Restart all executives
  const restartAll = useCallback(() => {
    clearAllProgress();
    setAskedIds([]);
    setCurrentQuestion(null);
    setSelectedAnswer(null);
    setQPhase("idle");
    setShowAllDoneDialog(false);
  }, []);

  return {
    allQuestions,
    remaining,
    askedIds,
    currentQuestion,
    selectedAnswer,
    setSelectedAnswer,
    qPhase,
    countdown,
    showAllDoneDialog,
    wheelPhase,
    angle,
    spin,
    skipToReveal,
    revealAnswer,
    nextQuestion,
    restartSingle,
    restartAll,
  };
}
