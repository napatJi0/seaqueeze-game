import type { PrizeType } from "@/types/prize";
import { ROUND_PRIZE_SCHEDULE } from "./round-prizes";

export const TOTAL_ROUNDS = 60 as const;

/** Default prize type per round, matching the 60-round event prize schedule. */
export function defaultPrizeTypeFor(roundNumber: number): PrizeType {
  const scheduled = ROUND_PRIZE_SCHEDULE.find((r) => r.roundNumber === roundNumber);
  if (scheduled) return scheduled.prizeType;
  return roundNumber % 2 === 1 ? "A" : "B";
}
