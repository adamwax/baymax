// Cardio/steps accountability line printed after `plan eat` logs a meal for today.
// Adam asked for it (12/12/2026): the audit put his VO2 max (~38) around the 20th
// percentile and resting HR ~80th, against >95th-percentile strength. Goals: 2 zone-2
// sessions a week (>= 30 min) and >= 7,000 steps a day; an after-dinner walk covers most of it.
import { HealthClient, defaultDbPath } from "@baymax/core";
import { existsSync } from "node:fs";

export const CARDIO_PER_WEEK = 2;
export const CARDIO_MIN = 25; // 30-min sessions log as ~29.5 on the Watch
export const STEP_GOAL = 7000;
const NOT_CARDIO = /strength|core|flexibility|cooldown|yoga|pilates|mind_and_body|preparation/;

type W = { activity: string; durationMin: number; startTs: number };

/** Pure: the nag text from today's steps, the last 7 days of workouts, and the local hour. */
export function nagText(steps: number | null, workouts: W[], hour: number): string {
  const cardio = workouts.filter((w) => !NOT_CARDIO.test(w.activity) && w.durationMin >= CARDIO_MIN);
  const left = Math.max(0, CARDIO_PER_WEEK - cardio.length);
  const lines: string[] = [];
  if (left === 0) lines.push(`🫀 cardio: ${cardio.length}/${CARDIO_PER_WEEK} zone-2 sessions this week. The heart thanks you. Keep it.`);
  else if (cardio.length === 0)
    lines.push(`🫀 cardio: ZERO sessions in 7 days. You squat 1.6x bodyweight with the VO2 max of a guy who gets winded on stairs (~20th percentile). ${CARDIO_PER_WEEK} x ${CARDIO_MIN} min this week. Not optional.`);
  else lines.push(`🫀 cardio: ${cardio.length}/${CARDIO_PER_WEEK} this week. ${left} more ${CARDIO_MIN}-min zone-2 session to go: incline walk, bike, or rower.`);
  if (steps != null) {
    const short = STEP_GOAL - steps;
    if (short <= 0) lines.push(`🚶 steps: ${steps.toLocaleString()}. Goal hit. Look at you.`);
    else if (hour >= 18)
      lines.push(`🚶 steps: ${steps.toLocaleString()} / ${STEP_GOAL.toLocaleString()}. ${short.toLocaleString()} short and the day's almost over. Walk after this meal: ~${Math.ceil(short / 110)} min. Your resting HR is higher than ~80% of guys your age.`);
    else lines.push(`🚶 steps: ${steps.toLocaleString()} / ${STEP_GOAL.toLocaleString()} so far. Plan the after-dinner walk now.`);
  }
  return lines.join("\n");
}

/** Reads the DB; returns "" when there's no database (fixtures, tests, fresh clone). */
export function nag(nowMs = Date.now()): string {
  try {
    if (!existsSync(defaultDbPath())) return "";
    const c = new HealthClient();
    const buckets = c.trend({ metric: "steps", days: 1, now: nowMs }).buckets;
    const steps = buckets.at(-1)?.value ?? null;
    return nagText(steps == null ? null : Math.round(steps), c.workouts({ days: 7, now: nowMs }), new Date(nowMs).getHours());
  } catch {
    return "";
  }
}
