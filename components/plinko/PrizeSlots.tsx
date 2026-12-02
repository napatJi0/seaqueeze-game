"use client";

import { motion } from "framer-motion";
import { PRIZE_RANK_COLORS, SLOT_COUNT } from "@/config/prizes";
import { resolveSlotPrizes } from "@/config/round-prizes";
import { useGame } from "@/hooks/useGame";
import { useT } from "@/hooks/usePreferences";
import { rankLabel } from "@/lib/i18n/labels";

/**
 * The four prize slots under the board. Each is filled with its prize color (Rank 1 yellow,
 * Rank 2 green, Rank 3 light pink) and displays the actual prize item for that round.
 * Slot colors and prize labels stay visible throughout the round and after landing.
 */
export function PrizeSlots({ height }: { height: number }) {
  const t = useT();
  const session = useGame((s) => s.session);
  if (!session) return null;

  const status = session.status;
  // Before START ROUND: the prepared arrangement of the waiting round; after: the locked or recorded one.
  const pending = session.pendingArrangement;
  const result =
    status === "revealing" || status === "completed"
      ? session.results.find((r) => r.roundNumber === session.currentRound)
      : undefined;
  const arrangement =
    session.activeRound?.arrangement ??
    result?.arrangement ??
    (status === "idle" && pending && pending.roundNumber === session.currentRound ? pending.arrangement : null);
  const slotPrizes = resolveSlotPrizes(session.currentRound, arrangement, (rank) => rankLabel(t, rank));

  return (
    <div className="grid grid-cols-4 gap-px border-t border-line bg-line" style={{ height }} aria-label={t.prize.slot}>
      {Array.from({ length: SLOT_COUNT }, (_, i) => {
        const rank = arrangement?.[i];
        const color = rank ? PRIZE_RANK_COLORS[rank] : null;
        const prizeName = slotPrizes[i];
        return (
          <motion.div
            key={i}
            role="img"
            aria-label={`${t.prize.slot} ${i + 1}${rank ? `: ${rankLabel(t, rank)}` : ""}${prizeName ? ` · ${prizeName}` : ""}`}
            initial={false}
            animate={{ backgroundColor: color ?? "#0e0e10" }}
            transition={{ duration: 0.6 }}
            className="grid place-items-center overflow-hidden px-1.5 py-1 text-center"
            style={color ? { boxShadow: `inset 0 0 24px rgba(0,0,0,0.25), 0 0 24px -6px ${color}` } : undefined}
          >
            {prizeName ? (
              <span
                className="line-clamp-3 break-words font-bold leading-tight text-[#0a0a0a] drop-shadow-[0_1px_0_rgba(255,255,255,0.25)]"
                style={{ fontSize: `${Math.max(10, Math.min(16, Math.round(height * 0.19)))}px` }}
              >
                {prizeName}
              </span>
            ) : null}
          </motion.div>
        );
      })}
    </div>
  );
}
