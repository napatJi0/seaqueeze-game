"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import type { TayjaiExecutive } from "@/data/tayjai/questions";
import { useTayjaiGame, WheelCanvas } from "./TayjaiEngine";
import {
  ArrowLeft,
  RotateCcw,
  SkipForward,
  Eye,
  ChevronRight,
  Sparkles,
  Users,
  User,
  X,
} from "lucide-react";
import { FullscreenButton } from "@/components/platform/FullscreenButton";

// ─── Giant Kahoot-Style Countdown Ring ──────────────────────────────────────
function BigCountdown({
  pct,
  timeLeft,
  urgent,
}: {
  pct: number;
  timeLeft: number;
  urgent: boolean;
}) {
  const r = 58;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={146} height={146} className="-rotate-90">
        {/* Track */}
        <circle
          cx={73}
          cy={73}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={12}
        />
        {/* Progress */}
        <motion.circle
          cx={73}
          cy={73}
          r={r}
          fill="none"
          strokeWidth={12}
          strokeLinecap="round"
          stroke={urgent ? "#ef4444" : "#ff2b78"}
          strokeDasharray={`${dash} ${circ}`}
          animate={{ strokeDasharray: `${dash} ${circ}` }}
          transition={{ duration: 0.25 }}
          style={{
            filter: urgent
              ? "drop-shadow(0 0 20px #ef4444)"
              : "drop-shadow(0 0 20px #ff2b78)",
          }}
        />
      </svg>
      <motion.div
        key={timeLeft}
        initial={{ scale: 1.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 450, damping: 18 }}
        className="absolute flex flex-col items-center justify-center font-black"
      >
        <span
          className="text-6xl font-black leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
          style={{ color: urgent ? "#ef4444" : "#ffffff" }}
        >
          {timeLeft}
        </span>
        <span className="text-xs font-black uppercase tracking-widest text-white/50 mt-1">
          SEC
        </span>
      </motion.div>
    </div>
  );
}

// ─── Big Kahoot Option Button ───────────────────────────────────────────────
const OPTION_STYLES = {
  A: {
    symbol: "▲",
    badgeBg: "bg-blue-500",
    gradient: "from-blue-600/95 via-blue-700/90 to-indigo-950/95",
    border: "border-blue-400",
    glow: "rgba(59, 130, 246, 0.9)",
  },
  B: {
    symbol: "●",
    badgeBg: "bg-red-500",
    gradient: "from-red-600/95 via-rose-700/90 to-pink-950/95",
    border: "border-rose-400",
    glow: "rgba(244, 63, 94, 0.9)",
  },
} as const;

function BigOptionCard({
  opt,
  label,
  selected,
  revealed,
  isCorrect,
  disabled,
  onClick,
}: {
  opt: "A" | "B";
  label: string;
  selected: boolean;
  revealed: boolean;
  isCorrect: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const style = OPTION_STYLES[opt];
  const showCorrect = revealed && isCorrect;
  const showWrong = revealed && selected && !isCorrect;

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.025, y: -4 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      animate={
        showCorrect
          ? {
              scale: [1, 1.03, 1],
              transition: { repeat: Infinity, duration: 1.2 },
            }
          : {}
      }
      className={`
        relative flex h-full min-h-[220px] w-full flex-col justify-between overflow-hidden rounded-3xl border-4 p-8 sm:p-10 text-left transition-all duration-300
        ${
          showCorrect
            ? "border-green-400 bg-gradient-to-br from-green-600/95 via-emerald-700/90 to-emerald-950/95 shadow-[0_0_80px_-10px_#22c55e]"
            : showWrong
            ? "border-red-500 bg-gradient-to-br from-red-900/60 to-black/85 opacity-60"
            : selected
            ? `${style.border} bg-gradient-to-br ${style.gradient} shadow-[0_0_60px_-5px_${style.glow}]`
            : `border-white/20 bg-surface/90 hover:${style.border} hover:bg-gradient-to-br hover:${style.gradient}`
        }
        disabled:cursor-default
      `}
    >
      {/* Header of card: Symbol and Option letter */}
      <div className="flex items-center justify-between">
        <span
          className={`flex h-16 w-16 items-center justify-center rounded-2xl text-3xl font-black ${
            showCorrect
              ? "bg-green-400 text-black shadow-lg"
              : showWrong
              ? "bg-red-400 text-white"
              : selected
              ? "bg-white text-black shadow-lg"
              : `${style.badgeBg} text-white`
          }`}
        >
          {style.symbol}
        </span>
        <span className="text-3xl sm:text-4xl font-black text-white/50 tracking-widest">
          ตัวเลือก {opt}
        </span>
      </div>

      {/* Label Text - Extra Large */}
      <div className="my-auto py-4">
        <p className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight drop-shadow-md">
          {label}
        </p>
      </div>

      {/* Result indicator badge */}
      <div className="flex items-center justify-end">
        {showCorrect && (
          <span className="flex items-center gap-2 rounded-2xl bg-green-500/40 px-5 py-2 text-xl font-black text-green-300 border border-green-400/60 shadow-lg">
            ✓ คำตอบที่ถูกต้อง
          </span>
        )}
        {showWrong && (
          <span className="flex items-center gap-2 rounded-2xl bg-red-500/40 px-5 py-2 text-xl font-black text-red-300 border border-red-400/60">
            ✗ ไม่ถูกต้อง
          </span>
        )}
      </div>
    </motion.button>
  );
}

// ─── Reset Confirmation Dialog ──────────────────────────────────────────────
function ResetConfirmModal({
  nickname,
  onResetSingle,
  onResetAll,
  onClose,
}: {
  nickname: string;
  onResetSingle: () => void;
  onResetAll: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-lg rounded-3xl border-2 border-pink/60 bg-surface-elevated p-8 text-center shadow-[0_0_80px_rgba(255,43,120,0.5)]"
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>

        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-pink/40 bg-pink/15 text-pink shadow-[0_0_24px_rgba(255,43,120,0.4)]">
          <RotateCcw size={32} />
        </div>

        <h3 className="font-display text-3xl font-black text-white">
          รีเซ็ตคำถาม
        </h3>
        <p className="mt-2 text-base text-white/70">
          คุณสามารถเลือกรีเซ็ตประวัติคำถามที่เคยสุ่มไปแล้ว เพื่อเริ่มเล่นใหม่ตั้งแต่ต้น
        </p>

        <div className="mt-8 flex flex-col gap-4">
          <button
            onClick={() => {
              onResetSingle();
              onClose();
            }}
            className="flex items-center justify-center gap-3 rounded-2xl border-2 border-pink bg-pink/20 py-4 text-lg font-black uppercase tracking-wider text-pink transition-all hover:bg-pink hover:text-white hover:shadow-[0_0_30px_rgba(255,43,120,0.8)]"
          >
            <User size={22} />
            รีเซ็ตเฉพาะ {nickname}
          </button>

          <button
            onClick={() => {
              onResetAll();
              onClose();
            }}
            className="flex items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white/10 py-4 text-lg font-black uppercase tracking-wider text-white transition-all hover:border-red-400 hover:bg-red-500/20 hover:text-red-300"
          >
            <Users size={22} />
            รีเซ็ตผู้บริหารทุกคน (4 ท่าน)
          </button>

          <button
            onClick={onClose}
            className="rounded-2xl border border-white/10 bg-black/40 py-3 text-sm font-bold uppercase tracking-widest text-white/50 hover:text-white"
          >
            ยกเลิก
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main Landscape Game Screen ─────────────────────────────────────────────
interface Props {
  executive: TayjaiExecutive;
  onBack: () => void;
}

export function TayjaiGame({ executive, onBack }: Props) {
  const {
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
  } = useTayjaiGame(executive);

  const [showResetModal, setShowResetModal] = useState(false);

  const revealed = qPhase === "revealed";
  const isTimeUp = qPhase === "time_up";
  const isAsking = qPhase === "question";
  const urgent = countdown.timeLeft <= 3 && isAsking;
  const progressPct = askedIds.length / allQuestions.length;

  return (
    <div className="arena-bg flex h-svh w-screen flex-col overflow-hidden select-none">
      {/* ── TOP BAR ───────────────────────────────────────────────────────── */}
      <header className="relative flex shrink-0 items-center justify-between border-b border-white/10 bg-black/75 px-6 py-3.5 backdrop-blur-md z-30">
        {/* Back button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted transition-colors hover:text-pink"
        >
          <ArrowLeft size={18} />
          เปลี่ยนผู้บริหาร
        </button>

        {/* Executive Header Identity */}
        <div className="flex items-center gap-4">
          <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-pink/50 bg-white/10 p-1">
            <Image
              src={executive.image}
              alt={executive.nickname}
              fill
              className="object-contain"
            />
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-white leading-none">
              {executive.nickname}
            </h2>
            <p className="text-xs font-bold uppercase tracking-widest text-pink mt-0.5">
              ทายใจผู้บริหาร
            </p>
          </div>
        </div>

        {/* Controls: Reset, Progress, Fullscreen */}
        <div className="flex items-center gap-4">
          {/* Reset Button (Available anytime!) */}
          <button
            onClick={() => setShowResetModal(true)}
            className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/80 transition-all hover:border-pink hover:bg-pink/20 hover:text-pink"
            title="รีเซ็ตคำถาม"
          >
            <RotateCcw size={15} />
            รีเซ็ต
          </button>

          {/* Progress badge */}
          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-surface/80 px-4 py-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              ถามแล้ว
            </span>
            <span className="font-display text-lg font-black text-white">
              {askedIds.length} / {allQuestions.length}
            </span>
          </div>

          <FullscreenButton />
        </div>

        {/* Global Progress Bar under header */}
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/5">
          <motion.div
            className="h-full bg-pink shadow-[0_0_14px_#ff2b78]"
            animate={{ width: `${progressPct * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </header>

      {/* ── MAIN BODY WITH SLIDE TRANSITIONS ──────────────────────────────── */}
      <div className="relative flex flex-1 overflow-hidden p-6 sm:p-10">
        <AnimatePresence mode="wait">
          {/* ══════════════════════════════════════════════════════════════════
              MODE A: CENTER WHEEL + EXECUTIVE SHOWCASE (FLEX-ROW)
              Shows when no active question is being played (idle / spinning).
              Once question lands, slides out smoothly to reveal Mode B!
          ══════════════════════════════════════════════════════════════════ */}
          {qPhase === "idle" && !showAllDoneDialog && (
            <motion.div
              key="center-wheel-stage"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                x: -120,
                scale: 0.92,
                transition: { duration: 0.45, ease: "easeInOut" },
              }}
              className="mx-auto my-auto flex h-full w-full max-w-7xl flex-col items-center justify-center gap-10 lg:flex-row lg:gap-16"
            >
              {/* Left / Side 1: Executive Big Showcase */}
              <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                <div className="relative mb-6 h-72 w-72 sm:h-80 sm:w-80 lg:h-96 lg:w-96 rounded-3xl border-4 border-pink/40 bg-gradient-to-b from-pink/20 to-black/80 p-4 shadow-[0_0_60px_rgba(255,43,120,0.35)] flex items-center justify-center">
                  <Image
                    src={executive.image}
                    alt={executive.nickname}
                    width={320}
                    height={400}
                    priority
                    className="h-full w-auto object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.9)]"
                  />
                  <div className="absolute -bottom-4 rounded-full border border-pink/60 bg-pink px-5 py-1 text-sm font-black uppercase tracking-widest text-white shadow-lg">
                    {executive.title ?? "Executive"}
                  </div>
                </div>

                <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-black text-white tracking-wide">
                  {executive.nickname}
                </h1>
                <p className="mt-2 text-xl sm:text-2xl font-bold text-white/70">
                  {remaining.length === 0 ? (
                    <span className="text-green-400">ตอบครบทั้ง 15 ข้อแล้ว!</span>
                  ) : (
                    <span>เหลืออีก <span className="text-pink font-black">{remaining.length}</span> คำถามที่ยังไม่ได้ตอบ</span>
                  )}
                </p>

                {/* Progress Dots */}
                <div className="mt-5 flex flex-wrap gap-2 justify-center lg:justify-start max-w-md">
                  {allQuestions.map((q, idx) => {
                    const done = askedIds.includes(q.id);
                    return (
                      <span
                        key={q.id}
                        title={`ข้อที่ ${idx + 1}`}
                        className={`h-3.5 w-3.5 rounded-full transition-all duration-300 ${
                          done
                            ? "bg-pink shadow-[0_0_10px_#ff2b78] scale-110"
                            : "border border-white/20 bg-white/10"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Right / Side 2: Big Wheel & Spin Action */}
              <div className="flex flex-col items-center justify-center gap-6">
                <motion.div
                  animate={
                    wheelPhase === "spinning"
                      ? {
                          scale: [1, 1.03, 1],
                          filter: "drop-shadow(0 0 50px #ff2b78)",
                        }
                      : { filter: "drop-shadow(0 0 25px rgba(255,43,120,0.3))" }
                  }
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <WheelCanvas
                    questions={remaining}
                    angle={angle}
                    phase={wheelPhase}
                    size={380}
                  />
                </motion.div>

                {/* Big Spin Button */}
                <motion.button
                  onClick={spin}
                  disabled={
                    wheelPhase === "spinning" ||
                    !!currentQuestion ||
                    remaining.length === 0
                  }
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative w-full max-w-md rounded-3xl border-2 border-pink bg-pink/20 py-5 px-14 text-center font-black uppercase tracking-[0.2em] text-pink shadow-[0_0_40px_-5px_rgba(255,43,120,0.9)] transition-all hover:bg-pink hover:text-white disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-pink/20 disabled:hover:text-pink"
                >
                  <span className="text-2xl sm:text-3xl font-black">
                    {wheelPhase === "spinning" ? "🌀 กำลังสุ่มคำถาม..." : "🎡 หมุนวงล้อ"}
                  </span>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════════════════════════════
              MODE B: QUESTION FULLSCREEN STAGE
              Slides in after question is picked. Takes the entire stage!
          ══════════════════════════════════════════════════════════════════ */}
          {currentQuestion && qPhase !== "idle" && (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 120, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{
                opacity: 0,
                x: -120,
                scale: 0.96,
                transition: { duration: 0.4 },
              }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="flex h-full w-full flex-col justify-between gap-6"
            >
              {/* ── 1. Top Question Banner with Big Timer ── */}
              <div
                className={`relative flex items-center gap-8 rounded-3xl border-4 p-8 sm:p-10 backdrop-blur-2xl transition-all duration-500 ${
                  isAsking
                    ? "border-pink/50 bg-gradient-to-r from-purple-950/80 via-black/90 to-pink-950/80 shadow-[0_0_60px_rgba(255,43,120,0.3)]"
                    : isTimeUp
                    ? "border-amber-500/70 bg-gradient-to-r from-orange-950/90 via-black/90 to-amber-950/90 shadow-[0_0_60px_rgba(245,158,11,0.35)]"
                    : "border-green-500/70 bg-gradient-to-r from-emerald-950/90 via-black/90 to-green-950/90 shadow-[0_0_60px_rgba(34,197,94,0.35)]"
                }`}
              >
                {/* Timer Display */}
                <div className="shrink-0">
                  {isAsking && (
                    <BigCountdown
                      pct={countdown.pct}
                      timeLeft={countdown.timeLeft}
                      urgent={urgent}
                    />
                  )}
                  {isTimeUp && (
                    <div className="flex h-[146px] w-[146px] flex-col items-center justify-center rounded-full border-4 border-amber-400 bg-amber-500/25 text-center shadow-[0_0_35px_#f59e0b]">
                      <span className="text-5xl">⏰</span>
                      <span className="text-sm font-black uppercase tracking-wider text-amber-300 mt-1">
                        หมดเวลา
                      </span>
                    </div>
                  )}
                  {revealed && (
                    <div className="flex h-[146px] w-[146px] flex-col items-center justify-center rounded-full border-4 border-green-400 bg-green-500/25 text-center shadow-[0_0_35px_#22c55e]">
                      <span className="text-5xl">✅</span>
                      <span className="text-sm font-black uppercase tracking-wider text-green-300 mt-1">
                        เฉลยแล้ว
                      </span>
                    </div>
                  )}
                </div>

                {/* Question Text - Massive font */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="rounded-full bg-pink/20 border border-pink/50 px-4 py-1 text-sm font-black uppercase tracking-widest text-pink">
                      คำถามทายใจ · {executive.nickname}
                    </span>
                  </div>
                  <h2
                    className="font-display font-black text-white leading-tight"
                    style={{ fontSize: "clamp(2.4rem, 4.2vw, 4.5rem)" }}
                  >
                    {currentQuestion.question}
                  </h2>
                </div>

                {/* Fast Skip to Reveal Button during Countdown */}
                {isAsking && (
                  <motion.button
                    onClick={skipToReveal}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="shrink-0 flex items-center gap-2.5 rounded-2xl border-2 border-white/30 bg-white/10 px-6 py-4 text-base font-black uppercase tracking-widest text-white transition-all hover:bg-white/20 hover:border-white/60"
                  >
                    <SkipForward size={20} />
                    ข้ามไปเฉลย
                  </motion.button>
                )}
              </div>

              {/* ── 2. Kahoot Options A & B Grid (Full-height cards) ── */}
              <div className="grid flex-1 grid-cols-1 gap-8 sm:grid-cols-2">
                <BigOptionCard
                  opt="A"
                  label={currentQuestion.optionA}
                  selected={selectedAnswer === "A"}
                  revealed={revealed}
                  isCorrect={currentQuestion.answer === "A"}
                  disabled={revealed}
                  onClick={() => !revealed && setSelectedAnswer("A")}
                />
                <BigOptionCard
                  opt="B"
                  label={currentQuestion.optionB}
                  selected={selectedAnswer === "B"}
                  revealed={revealed}
                  isCorrect={currentQuestion.answer === "B"}
                  disabled={revealed}
                  onClick={() => !revealed && setSelectedAnswer("B")}
                />
              </div>

              {/* ── 3. Bottom Action Bar ── */}
              <div className="flex shrink-0 items-center justify-between rounded-3xl border border-white/10 bg-black/70 px-10 py-6 backdrop-blur-xl">
                {/* Status Message / Explanation */}
                <div className="text-white/80 text-xl font-medium">
                  {isAsking &&
                    (selectedAnswer ? (
                      <span className="text-pink font-bold">
                        เลือกตัวเลือก {selectedAnswer} แล้ว (สามารถกดเฉลยได้ทันที)
                      </span>
                    ) : (
                      "ผู้ร่วมสนุกกำลังตัดสินใจ... เลือกคำตอบบนหน้าจอได้"
                    ))}

                  {isTimeUp && !revealed && (
                    <span className="text-2xl font-black text-amber-300">
                      🔔 หมดเวลาแล้ว! กดปุ่ม "เฉลยคำตอบ" ด้านขวา
                    </span>
                  )}

                  {revealed && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-4">
                        <span className="text-2xl sm:text-3xl font-black">
                          {selectedAnswer === currentQuestion.answer ? (
                            <span className="text-green-400">🎉 ตอบถูกต้อง!</span>
                          ) : selectedAnswer ? (
                            <span className="text-red-400">❌ ตอบไม่ถูกต้อง</span>
                          ) : (
                            <span className="text-green-400">เฉลยคำตอบเรียบร้อย</span>
                          )}
                        </span>
                        <span className="text-xl text-white/70">
                          (คำตอบที่ถูกคือ: <strong className="text-white font-black">{currentQuestion.answer}</strong>)
                        </span>
                      </div>
                      {currentQuestion.explanation && (
                        <p className="text-lg sm:text-xl font-bold text-pink drop-shadow">
                          💬 {currentQuestion.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions Buttons */}
                <div className="flex items-center gap-5">
                  {/* Reveal Answer Button */}
                  {!revealed && (
                    <motion.button
                      onClick={revealAnswer}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`flex items-center gap-3 rounded-2xl px-12 py-5 text-2xl font-black uppercase tracking-[0.15em] transition-all ${
                        isTimeUp
                          ? "bg-gradient-to-r from-pink to-rose-600 text-white shadow-[0_0_50px_rgba(255,43,120,0.9)] animate-pulse"
                          : "border-2 border-pink bg-pink/20 text-pink hover:bg-pink hover:text-white"
                      }`}
                    >
                      <Eye size={28} />
                      เฉลยคำตอบ
                    </motion.button>
                  )}

                  {/* Next Question Button (Slides back to Center Wheel!) */}
                  {revealed && (
                    <motion.button
                      onClick={nextQuestion}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 px-12 py-5 text-2xl font-black uppercase tracking-[0.15em] text-white shadow-[0_0_50px_rgba(34,197,94,0.9)]"
                    >
                      คำถามถัดไป
                      <ChevronRight size={28} />
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── RESET CONFIRMATION MODAL ───────────────────────────────────────── */}
      <AnimatePresence>
        {showResetModal && (
          <ResetConfirmModal
            nickname={executive.nickname}
            onResetSingle={restartSingle}
            onResetAll={restartAll}
            onClose={() => setShowResetModal(false)}
          />
        )}
      </AnimatePresence>

      {/* ── ALL DONE DIALOG MODAL ─────────────────────────────────────────── */}
      <AnimatePresence>
        {showAllDoneDialog && (
          <motion.div
            key="all-done-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="panel relative flex w-full max-w-xl flex-col items-center gap-8 overflow-hidden rounded-3xl border-2 border-pink/60 bg-surface-elevated p-10 text-center shadow-[0_0_80px_rgba(255,43,120,0.5)]"
            >
              <div className="relative h-48 w-48 overflow-hidden rounded-2xl border-2 border-pink bg-white/10 p-2">
                <Image
                  src={executive.image}
                  alt={executive.nickname}
                  fill
                  className="object-contain"
                />
              </div>

              <div>
                <h2 className="font-display text-4xl sm:text-5xl font-black text-white">
                  ถามครบ 15 ข้อแล้ว!
                </h2>
                <p className="mt-3 text-lg text-white/70">
                  คุณได้ถามคำถามของ {executive.nickname} ครบทั้งหมดแล้ว
                  ต้องการเริ่มเล่นใหม่อีกครั้ง หรือกลับไปเลือกผู้บริหารท่านอื่น?
                </p>
              </div>

              <div className="flex w-full flex-col gap-4 sm:flex-row">
                <motion.button
                  onClick={restartSingle}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-pink bg-pink py-4 text-base font-black uppercase tracking-widest text-white shadow-[0_0_30px_rgba(255,43,120,0.8)]"
                >
                  <RotateCcw size={20} />
                  เริ่มใหม่ ({executive.nickname})
                </motion.button>
                <motion.button
                  onClick={onBack}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex-1 rounded-2xl border border-white/30 bg-white/10 py-4 text-base font-bold uppercase tracking-widest text-white hover:bg-white/20"
                >
                  เปลี่ยนผู้บริหาร
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
