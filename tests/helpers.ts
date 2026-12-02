import { Clock, IdGenerator } from "../src/application";

export const TODAY = "2026-12-01";
export const fixedClock: Clock = { today: () => TODAY };
export function sequentialIds(): IdGenerator {
  let n = 0;
  return { next: () => `id-${++n}` };
}
