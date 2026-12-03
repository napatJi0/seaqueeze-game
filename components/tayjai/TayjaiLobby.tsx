"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { TAYJAI_EXECUTIVES } from "@/data/tayjai/questions";
import type { TayjaiExecutive } from "@/data/tayjai/questions";
import { TayjaiGame } from "./TayjaiGame";
import { clearAllProgress, loadProgress, syncTayjaiFromCloud } from "./TayjaiEngine";
import { plinkoAudio } from "@/lib/plinko/audio";
import Link from "next/link";
import { ArrowLeft, Play, RotateCcw, X, AlertTriangle } from "lucide-react";
import { FullscreenButton } from "@/components/platform/FullscreenButton";

export function TayjaiLobby() {
  const [selected, setSelected] = useState<TayjaiExecutive | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Ensure Plinko BGM never bleeds into Tayjai.
  useEffect(() => {
    plinkoAudio.stopBgm();
  }, []);

  // Refresh progress counts on mount or when returning from game
  useEffect(() => {
    let active = true;
    const map: Record<string, number> = {};
    TAYJAI_EXECUTIVES.forEach((exec) => {
      map[exec.id] = loadProgress(exec.id).length;
    });
    setProgressMap(map);

    void syncTayjaiFromCloud().then((progress) => {
      if (!active || !progress) return;
      const nextMap: Record<string, number> = {};
      TAYJAI_EXECUTIVES.forEach((exec) => {
        nextMap[exec.id] = (progress[exec.id] ?? []).length;
      });
      setProgressMap(nextMap);
    });
    return () => {
      active = false;
    };
  }, [selected]);

  const handleResetAll = () => {
    clearAllProgress();
    const map: Record<string, number> = {};
    TAYJAI_EXECUTIVES.forEach((exec) => {
      map[exec.id] = 0;
    });
    setProgressMap(map);
    setShowResetConfirm(false);
  };

  if (selected) {
    return (
      <TayjaiGame
        executive={selected}
        onBack={() => setSelected(null)}
      />
    );
  }

  return (
    <div className="arena-bg flex min-h-svh flex-col justify-between">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 border-b border-line bg-black/60 px-6 py-4 backdrop-blur sm:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-bold uppercase tracking-widest text-muted transition-colors hover:text-pink"
        >
          <ArrowLeft size={20} />
          กลับหน้าหลัก
        </Link>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/80 transition-all hover:border-red-400 hover:bg-red-500/20 hover:text-red-300"
            title="รีเซ็ตประวัติคำถามของผู้บริหารทุกคน"
          >
            <RotateCcw size={15} />
            รีเซ็ตทั้งหมด
          </button>
          <FullscreenButton />
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-8 px-6 py-8 sm:px-10">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h1
            className="font-display neon-text tracking-wide text-white"
            style={{ fontSize: "clamp(3.5rem, 8vw, 7rem)" }}
          >
            ทายใจผู้บริหาร
          </h1>
          <p className="mt-2 text-xl text-white/70 sm:text-3xl font-light">
            เลือกผู้บริหารเพื่อเข้าสู่รอบสุ่มคำถาม
          </p>
        </motion.div>

        {/* 4 Executive Cards Grid */}
        <div className="w-full">
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TAYJAI_EXECUTIVES.map((exec, i) => {
              const askedCount = progressMap[exec.id] ?? 0;
              const isCompleted = askedCount >= exec.questions.length;

              return (
                <motion.li
                  key={exec.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.1, duration: 0.5 }}
                  className="h-full"
                >
                  <button
                    onClick={() => setSelected(exec)}
                    className="group relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-3xl border-2 border-line bg-surface/80 p-6 text-center backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-pink hover:bg-surface-elevated hover:shadow-[0_0_50px_-10px_rgba(255,43,120,0.8)] focus-visible:outline-2 focus-visible:outline-pink"
                  >
                    {/* Top Status Badge */}
                    <div className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wider">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-white/80">
                        {exec.title ?? "Executive"}
                      </span>
                      {/* <span
                        className={`rounded-full px-3 py-1 font-bold ${
                          isCompleted
                            ? "bg-green-500/20 text-green-300 border border-green-500/40"
                            : askedCount > 0
                            ? "bg-pink/20 text-pink border border-pink/40"
                            : "bg-white/5 text-muted"
                        }`}
                      >
                        {isCompleted
                          ? "ตอบครบแล้ว"
                          : `ถามแล้ว ${askedCount}/${exec.questions.length}`}
                      </span> */}
                    </div>

                    {/* Character Avatar */}
                    <div className="relative my-4 flex h-52 w-52 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-white/10 to-transparent p-2 transition-transform duration-300 group-hover:scale-105">
                      <Image
                        src={exec.image}
                        alt={exec.nickname}
                        width={220}
                        height={280}
                        priority
                        className="h-full w-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
                      />
                    </div>

                    {/* Info & Call to Action */}
                    <div className="w-full space-y-3">
                      <h3 className="font-display text-4xl text-white tracking-wide group-hover:text-pink transition-colors">
                        {exec.nickname}
                      </h3>
                      <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-pink/50 bg-pink/15 py-3 text-base font-black uppercase tracking-[0.15em] text-pink transition-all group-hover:bg-pink group-hover:text-white group-hover:shadow-[0_0_20px_rgba(255,43,120,0.9)]">
                        <Play size={18} fill="currentColor" />
                        เริ่มทายใจ
                      </div>
                    </div>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </main>

      {/* Reset Confirmation Dialog */}
      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md rounded-3xl border-2 border-red-500/50 bg-surface-elevated p-8 text-center shadow-[0_0_60px_rgba(239,68,68,0.4)]"
            >
              <button
                onClick={() => setShowResetConfirm(false)}
                className="absolute right-5 top-5 rounded-full p-2 text-white/40 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/40 bg-red-500/15 text-red-400">
                <AlertTriangle size={32} />
              </div>

              <h3 className="font-display text-3xl font-black text-white">
                รีเซ็ตข้อมูลทั้งหมด?
              </h3>
              <p className="mt-2 text-base text-white/70">
                ประวัติคำถามที่เคยตอบแล้วของผู้บริหารทั้ง 4 ท่านจะถูกล้างกลับไปเป็น 0 ทั้งหมด
              </p>

              <div className="mt-8 flex gap-3">
                <button
                  onClick={handleResetAll}
                  className="flex-1 rounded-2xl bg-red-600 py-3.5 text-base font-black uppercase tracking-wider text-white shadow-lg transition-all hover:bg-red-500 hover:shadow-[0_0_30px_rgba(239,68,68,0.7)]"
                >
                  ยืนยันรีเซ็ต
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 rounded-2xl border border-white/20 bg-white/10 py-3.5 text-base font-bold uppercase tracking-wider text-white/70 hover:bg-white/20 hover:text-white"
                >
                  ยกเลิก
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-line px-6 py-4 text-center text-xs uppercase tracking-[0.25em] text-muted">
        Thank You Day FY27 · Squid Plinko Platform
      </footer>
    </div>
  );
}
