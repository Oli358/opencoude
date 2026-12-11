// The closed island: what stays at the top of the screen once the island is
// folded all the way, where a Mac has its notch. A PC has no notch to hide
// behind, so instead of vanishing (which left nothing to find it by) the
// island keeps a small black shape there, with one thing in it: Mochi (what a
// Mac shows on a screen without a notch), the time, the date and the time, the
// Claude plan's usage, what plays, or nothing at all.
// "hidden" keeps the old behaviour: nothing shows, the top edge wakes it.
// No DOM here: the island draws what this returns.

import { dominantPct, planColor, type PlanUsage } from "./plan";
import type { BotStateName } from "./layout";

export type ClosedIsland = "dot" | "mochi" | "time" | "datetime" | "claude" | "music" | "empty" | "hidden";

export const CLOSED_ISLANDS: readonly ClosedIsland[] = ["dot", "mochi", "time", "datetime", "claude", "music", "empty", "hidden"];

/**
 * The resting dot this fork lives on: a small black tab attached to the top
 * edge, with the coloured activity dot inside it. The tab is the window's
 * size while folded, so it doubles as the hover / click target.
 */
export const DOT_W = 36;
export const DOT_H = 18;
export const DOT_D = 10;

/** The dot's colour for a BotStateName: request, question, finished, working, error, idle. */
export function closedDotColor(state: BotStateName): string {
  switch (state) {
    case "approval":
    case "ratelimit":
      return "#A855F7"; // a permission waits for you: purple double blink
    case "question":
      return "#A855F7"; // the agent asks something: purple double blink
    case "finished":
      return "#34D399"; // a turn ended well
    case "error":
      return "#F4505E"; // a turn failed
    case "working":
      return "#22D3EE"; // busy, but nothing is asked of you
    case "thinking":
      return "#A78BFA";
    case "searching":
      return "#6366F1";
    default:
      return "#8E939C"; // idle / asleep: visible, but quiet
  }
}

/** A value this build doesn't know (written by a newer one) reads as the default. */
export function closedIsland(value: unknown): ClosedIsland {
  return CLOSED_ISLANDS.includes(value as ClosedIsland) ? (value as ClosedIsland) : "mochi";
}

/** The closed island's size where there is nothing but Mochi, in CSS px: the
 *  Mac's resting island on a screen without a notch (IslandScreenGeometry). */
export const CLOSED_H = 24;
export const CLOSED_MIN_W = 80;
/** Mochi in it, as on that Mac: centred, a little smaller than the island is tall. */
export const CLOSED_BOT_D = 18;
/** Widest: a long song title is cut, the island doesn't run across the screen. */
export const CLOSED_MAX_W = 280;
/** Room on each side of the text. */
export const CLOSED_PAD = 16;

export interface ClosedContent {
  text: string;
  /** A coloured dot before the text (the plan's gauge colour). */
  dot: string | null;
  /** A note before the text (what plays). */
  note: boolean;
}

export interface ClosedInputs {
  now: Date;
  /** The interface's language, for the date and the time. */
  locale?: string;
  planUsage: PlanUsage | null;
  /** The song playing, if one plays on a declared music pill. */
  music: { title: string; artist: string } | null;
}

function time(now: Date, locale?: string): string {
  return now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

/**
 * What the closed island shows, or null when it shows nothing (the empty
 * shape, or no island at all). The Claude usage and the music fall back to
 * the time while there is nothing to show, so the island is never blank by
 * surprise.
 */
export function closedContent(style: ClosedIsland, input: ClosedInputs): ClosedContent | null {
  const plain = (text: string): ClosedContent => ({ text, dot: null, note: false });
  switch (style) {
    case "dot":
    case "hidden":
    case "empty":
    case "mochi":
      return null;
    case "time":
      return plain(time(input.now, input.locale));
    case "datetime": {
      const date = input.now.toLocaleDateString(input.locale, { weekday: "short", day: "numeric", month: "short" });
      return plain(`${date}  ${time(input.now, input.locale)}`);
    }
    case "claude": {
      const pct = dominantPct(input.planUsage, input.now.getTime());
      if (pct == null) return plain(time(input.now, input.locale));
      return { text: `Claude ${Math.round(pct)}%`, dot: planColor(pct), note: false };
    }
    case "music": {
      const m = input.music;
      if (!m || !m.title) return plain(time(input.now, input.locale));
      return { text: m.artist ? `${m.title} · ${m.artist}` : m.title, dot: null, note: true };
    }
  }
}

/** The closed island's width for a text `textWidth` px wide (0 for none). */
export function closedWidth(textWidth: number, extras = 0): number {
  if (!(textWidth > 0)) return CLOSED_MIN_W;
  const w = Math.ceil(textWidth + extras + CLOSED_PAD * 2);
  return Math.max(CLOSED_MIN_W, Math.min(CLOSED_MAX_W, w));
}
