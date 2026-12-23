import { it, expect } from "vitest";
import { fresh, read, finish, days, streak } from "./model";
it("credits expired focus exactly once across reloads", () => {
  const s = fresh();
  s.timer.end = 10000;
  expect(finish(s, 9999)).toBe(s);
  const done = finish(read(JSON.stringify(s)), 10001);
  expect(finish(done, 12345).sessions.map((x) => x.minutes)).toEqual([25]);
  expect(done.timer.mode).toBe("Short break");
});
it("rejects damaged backups", () => {
  expect(() => read("{}")).toThrow();
  expect(() => read(JSON.stringify({ ...fresh(), tasks: [{}] }))).toThrow();
});
it("counts consecutive local dates once across a year boundary", () => {
  const dates = days(4, new Date(2026, 0, 2));
  expect(dates[1]).toBe("2025-12-31");
  expect(streak([dates[1], dates[2], dates[2]], dates[3])).toBe(2);
});

it("takes a long break every fourth focus and excludes breaks from study minutes", () => {
  let state = fresh();
  for (let i = 1; i <= 4; i++) {
    state.timer.end = 1;
    state = finish(state, 2);
    expect(state.timer.mode).toBe(i === 4 ? "Long break" : "Short break");
    state.timer.end = 3;
    state = finish(state, 4);
    expect(state.sessions).toHaveLength(i);
    expect(state.timer.mode).toBe("Focus");
  }
});
