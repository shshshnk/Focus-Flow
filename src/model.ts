export const modes = ["Focus", "Short break", "Long break"] as const;
export type Mode = (typeof modes)[number];
export const priorities = ["High", "Medium", "Low"];
export type Task = {
  id: string;
  title: string;
  subject: string;
  due: string;
  priority: string;
  done: string;
};
export type Session = {
  id: string;
  subject: string;
  title: string;
  date: string;
  minutes: number;
};
export function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function days(n: number, d = new Date()) {
  return Array.from({ length: n }, (_, i) =>
    day(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n + i + 1)),
  );
}
export function streak(dates: string[], today: string) {
  const set = new Set(dates),
    d = new Date(today + "T12:00");
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(day(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
export const timer = (mode: Mode, minutes: number, task = "") => ({
  mode,
  minutes,
  task,
  end: 0,
  left: minutes * 60000,
});
export function fresh() {
  return {
    version: 1,
    name: "Shashank",
    theme: "System",
    sound: true,
    goal: 120,
    durations: { Focus: 25, "Short break": 5, "Long break": 15 },
    round: 0,
    timer: timer("Focus", 25),
    tasks: [] as Task[],
    sessions: [] as Session[],
  };
}
export type State = ReturnType<typeof fresh>;
export function finish(s: State, now: number): State {
  const t = s.timer;
  if (!t.end || now < t.end) return s;
  const focus = t.mode === "Focus",
    round = focus ? (s.round + 1) % 4 : s.round;
  const next = focus ? (round === 0 ? "Long break" : "Short break") : "Focus";
  const task = s.tasks.find((x) => x.id === t.task);
  const session = {
    id: crypto.randomUUID(),
    date: day(new Date(t.end)),
    minutes: t.minutes,
    title: task?.title || "Focus session",
    subject: task?.subject || "General",
  };
  return {
    ...s,
    round,
    timer: timer(next, s.durations[next], t.task),
    sessions: focus ? [session, ...s.sessions] : s.sessions,
  };
}
export function read(raw: string): State {
  const s: State = JSON.parse(raw),
    t = s.timer;
  const str = (v: string) => typeof v === "string" && v.length <= 200;
  const required = (v: string) => str(v) && !!v.trim();
  const date = (v: string) =>
    str(v) && /^\d{4}-\d\d-\d\d$/.test(v) && day(new Date(v + "T12:00")) === v;
  const num = (v: number, max = 1440) =>
    Number.isInteger(v) && v > 0 && v <= max;
  const list = (a: { id: string }[]) =>
    Array.isArray(a) &&
    a.every((x) => required(x.id)) &&
    new Set(a.map((x) => x.id)).size === a.length;
  if (
    s.version !== 1 ||
    !required(s.name) ||
    !["Light", "Dark", "System"].includes(s.theme) ||
    typeof s.sound !== "boolean" ||
    !num(s.goal) ||
    !num(s.round + 1, 4) ||
    !modes.every((m) => num(s.durations[m], 180)) ||
    !modes.includes(t.mode) ||
    !num(t.minutes, 180) ||
    !num(t.left, t.minutes * 60000) ||
    !(t.end === 0 || num(t.end, Date.now() + 10800000)) ||
    !str(t.task) ||
    !list(s.tasks) ||
    !s.tasks.every(
      (x) =>
        required(x.title) &&
        required(x.subject) &&
        priorities.includes(x.priority) &&
        (!x.due ? x.due === "" : date(x.due)) &&
        (x.done === "" || date(x.done)),
    ) ||
    !list(s.sessions) ||
    !s.sessions.every(
      (x) =>
        required(x.title) &&
        required(x.subject) &&
        date(x.date) &&
        num(x.minutes),
    )
  )
    throw Error("Invalid backup");
  return s;
}
