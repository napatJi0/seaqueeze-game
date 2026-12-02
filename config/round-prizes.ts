import type { PrizeArrangement, PrizeRank, PrizeType } from "@/types/prize";

export interface RoundPrizeItem {
  name: string;
  rank: PrizeRank;
}

export interface RoundPrizeScheduleEntry {
  roundNumber: number;
  prizeType: PrizeType;
  prizes: readonly [RoundPrizeItem, RoundPrizeItem, RoundPrizeItem, RoundPrizeItem];
}

const p = (name: string, rank: PrizeRank): RoundPrizeItem => ({ name, rank });

/**
 * Exact 60-round prize schedule from the event prize list.
 * Totals across 60 rounds: Rank 1 = 15, Rank 2 = 73, Rank 3 = 152 (240 prizes).
 */
export const ROUND_PRIZE_SCHEDULE: readonly RoundPrizeScheduleEntry[] = [
  { roundNumber: 1, prizeType: "A", prizes: [p("ไดร์เป่าผม PHILIPS", 1), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 2, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 3, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("กล่อง SUPER LOCK", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 4, prizeType: "A", prizes: [p("หม้อไฟฟ้า SMARTHOME", 1), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3)] },
  { roundNumber: 5, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 6, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 7, prizeType: "A", prizes: [p("หม้อหุงข้าว SHARP 1.8 ลิตร", 1), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 8, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 9, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("กล่อง SUPER LOCK", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 10, prizeType: "A", prizes: [p("เตาอบไมโครเวฟ SHARP", 1), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 11, prizeType: "B", prizes: [p("กระทะไฟฟ้า OTTO", 2), p("กระติกน้ำ 500 ml", 2), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 12, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("กล่อง SUPER LOCK", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 13, prizeType: "A", prizes: [p("หม้อทอด SMARTHOME", 1), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 14, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3)] },
  { roundNumber: 15, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 16, prizeType: "A", prizes: [p("พัดลมตั้งพื้น HATARI", 1), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 17, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3)] },
  { roundNumber: 18, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 19, prizeType: "A", prizes: [p("หม้อหุงข้าว SHARP 1.8 ลิตร", 1), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 20, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 21, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 22, prizeType: "A", prizes: [p("หม้อไฟฟ้า SMARTHOME", 1), p("กล่อง SUPER LOCK", 3), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 23, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 24, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3)] },
  { roundNumber: 25, prizeType: "A", prizes: [p("ไดร์เป่าผม PHILIPS", 1), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 26, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 27, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3)] },
  { roundNumber: 28, prizeType: "A", prizes: [p("เตาอบไมโครเวฟ SHARP", 1), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 29, prizeType: "B", prizes: [p("กระทะไฟฟ้า OTTO", 2), p("กระติกน้ำ 500 ml", 2), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 30, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 31, prizeType: "A", prizes: [p("หม้อทอด SMARTHOME", 1), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 32, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 33, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 34, prizeType: "A", prizes: [p("พัดลมตั้งพื้น HATARI", 1), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 35, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 36, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 37, prizeType: "A", prizes: [p("หม้อหุงข้าว SHARP 1.8 ลิตร", 1), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 38, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("กล่อง SUPER LOCK", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 39, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 40, prizeType: "A", prizes: [p("ไดร์เป่าผม PHILIPS", 1), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3)] },
  { roundNumber: 41, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 42, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 43, prizeType: "A", prizes: [p("หม้อไฟฟ้า SMARTHOME", 1), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3)] },
  { roundNumber: 44, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 45, prizeType: "B", prizes: [p("กระติกน้ำ 500 ml", 2), p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 46, prizeType: "C", prizes: [p("กระทะไฟฟ้า OTTO", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 47, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 48, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 49, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 50, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("กล่อง SUPER LOCK", 3), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 51, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 52, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 53, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 54, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3)] },
  { roundNumber: 55, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3), p("หมอนอิง 16 x 16 นิ้ว", 3)] },
  { roundNumber: 56, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 57, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3), p("กล่อง SUPER LOCK", 3)] },
  { roundNumber: 58, prizeType: "C", prizes: [p("กระติกน้ำ 500 ml", 2), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 59, prizeType: "D", prizes: [p("แก้วน้ำ", 3), p("แก้วน้ำ", 3), p("ผ้าห่มนาโน 3.5 ฟุต", 3), p("แก้วน้ำ", 3)] },
  { roundNumber: 60, prizeType: "D", prizes: [p("กล่อง SUPER LOCK", 3), p("แก้วน้ำ", 3), p("หมอนอิง 16 x 16 นิ้ว", 3), p("แก้วน้ำ", 3)] },
];

/**
 * Resolve the 4 prize names for a round's shuffled slot arrangement.
 * Pairs each slot's rank deterministically with the next matching item in ROUND_PRIZE_SCHEDULE[roundNumber].
 * Falls back to `fallbackLabel(rank)` if the operator overrode the round's PrizeType to a different distribution.
 */
export function resolveSlotPrizes(
  roundNumber: number,
  arrangement: PrizeArrangement | null | undefined,
  fallbackLabel: (rank: PrizeRank) => string,
): (string | null)[] {
  if (!arrangement) return [null, null, null, null];
  const entry = ROUND_PRIZE_SCHEDULE.find((r) => r.roundNumber === roundNumber);
  const pools: Record<PrizeRank, string[]> = { 1: [], 2: [], 3: [] };
  if (entry) {
    for (const item of entry.prizes) {
      pools[item.rank].push(item.name);
    }
  }
  const cursors: Record<PrizeRank, number> = { 1: 0, 2: 0, 3: 0 };
  return arrangement.map((rank) => {
    const pool = pools[rank];
    const idx = cursors[rank];
    if (idx < pool.length) {
      cursors[rank] = idx + 1;
      return pool[idx]!;
    }
    return fallbackLabel(rank);
  });
}
