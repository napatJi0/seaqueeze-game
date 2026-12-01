/**
 * Platform game registry. Each game is self-contained and mounted at its own route.
 * Add a new game by giving it a route under app/, a dictionary entry under `games`,
 * and an entry here.
 *
 * Order here determines the display order in the Lobby.
 * Game 1: ทายใจผู้บริหาร
 * Game 4: คุกกี้เสี่ยงทาย (Plinko)
 */
import type { ShapeKind } from "@/types/player";

export type GameId = "tayjai" | "plinko";

export interface GameEntry {
  id: GameId;
  href: string;
  /** Geometric mark used on the lobby card. */
  symbol: ShapeKind;
  accent: string;
}

export const GAMES: readonly GameEntry[] = [
  { id: "tayjai", href: "/tayjai", symbol: "circle", accent: "#a855f7" },
  { id: "plinko", href: "/plinko", symbol: "circle", accent: "#ff2b78" },
];

/** Empty, locked cards shown in the lobby for games still to come.
 *  Set so total shown = GAMES.length + UPCOMING_GAME_SLOTS = 4
 */
export const UPCOMING_GAME_SLOTS = 2;
