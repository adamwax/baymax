import { expect, test } from "bun:test";
import { nagText } from "./nag";

const w = (activity: string, durationMin: number) => ({ activity, durationMin, startTs: 0 });

test("zero cardio gets roasted, lifting doesn't count", () => {
  const t = nagText(3000, [w("traditional_strength_training", 70)], 20);
  expect(t).toContain("ZERO sessions");
  expect(t).toContain("4,000 short");
});

test("short walks don't count as cardio; 30+ min sessions do", () => {
  expect(nagText(null, [w("walking", 15)], 12)).toContain("ZERO");
  expect(nagText(null, [w("walking", 29.5)], 12)).toContain("1/2 this week");
  expect(nagText(null, [w("walking", 35)], 12)).toContain("1/2 this week");
  expect(nagText(9000, [w("cycling", 40), w("walking", 30)], 21)).toContain("Goal hit");
  expect(nagText(9000, [w("cycling", 40), w("walking", 30)], 21)).toContain("2/2");
});

test("before 6 PM it plans the walk instead of panicking", () => {
  expect(nagText(2000, [], 13)).toContain("Plan the after-dinner walk");
});
