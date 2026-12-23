import { Countdown } from "./Countdown";
import { Books, Landscape } from "./Illustrations";
import { createRoot } from "react-dom/client";
import { HashRouter, NavLink, useLocation, Link } from "react-router-dom";
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  useRef,
} from "react";
import {
  LayoutDashboard,
  ListChecks,
  Timer,
  ChartNoAxesCombined,
  History,
  Settings,
  Sun,
  Moon,
  Plus,
  CalendarDays,
  Search,
  Clock3,
  Flame,
  CheckCheck,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Trash2,
  Pencil,
  X,
  ChevronDown,
  Menu,
  BookOpen,
} from "lucide-react";
import { lazy, Suspense } from "react";
const Chart = lazy(() => import("./Chart"));
import {
  fresh,
  finish,
  read,
  day,
  days,
  streak,
  timer,
  modes,
  priorities,
  type State,
  type Task,
  type Mode,
} from "./model";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";

const key = "focusflow.v1";
const routes = [
  ["", "Dashboard", LayoutDashboard],
  ["tasks", "My tasks", ListChecks],
  ["timer", "Focus timer", Timer],
  ["analytics", "Analytics", ChartNoAxesCombined],
  ["history", "History", History],
  ["settings", "Settings", Settings],
] as const;
function load() {
  try {
    const raw = localStorage.getItem(key);
    return { raw, data: raw ? read(raw) : fresh(), blocked: false };
  } catch {
    return { raw: null, data: fresh(), blocked: true };
  }
}
const initial = load();
type Modal = Task | "new" | "log" | null;
const context = createContext<{
  s: State;
  patch: (v: Partial<State>) => void;
  open: (m: Modal) => void;
  now: number;
}>(null!);
const useApp = () => useContext(context);
const time = (m: number) =>
  m >= 60 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : m + "m";
const pretty = (date: string) =>
  new Date(date + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
let audio: AudioContext | undefined;
function unlock() {
  if (window.AudioContext) {
    audio ??= new AudioContext();
    void audio.resume();
  }
}
function chime() {
  if (!audio) return;
  const wave = audio.createOscillator(),
    volume = audio.createGain();
  wave.frequency.value = 660;
  volume.gain.value = 0.15;
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 1);
  wave.connect(volume).connect(audio.destination);
  wave.start();
  wave.stop(audio.currentTime + 1);
}
function App() {
  const path = useLocation().pathname.slice(1);
  const [s, patch] = useReducer(
    (state: State, p: Partial<State>) => ({ ...state, ...p }),
    initial.data,
  );
  const [modal, open] = useState<Modal>(null),
    [menu, setMenu] = useState(false),
    [now, tick] = useState(Date.now);
  const [blocked, setBlocked] = useState(initial.blocked),
    [error, setError] = useState(false);
  const [dark, setDark] = useState(
    matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const theme = s.theme === "System" ? (dark ? "Dark" : "Light") : s.theme;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setDark(media.matches);
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const previous = useRef(initial.raw);
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key !== key || !e.newValue || e.newValue === previous.current)
        return;
      try {
        const next = read(e.newValue);
        previous.current = e.newValue;
        patch(next);
      } catch {
        setBlocked(true);
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (!menu) return;
    document.querySelector<HTMLElement>("aside .brand")?.focus();
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    const resize = () => {
      if (innerWidth > 980) setMenu(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("resize", resize);
      document.querySelector<HTMLElement>(".mobile")?.focus();
    };
  }, [menu]);
  useEffect(() => {
    if (!blocked)
      try {
        const current = localStorage.getItem(key);
        if (current !== previous.current) {
          setError(true);
          return;
        }
        const raw = JSON.stringify(s);
        if (current !== raw) localStorage.setItem(key, raw);
        previous.current = raw;
        setError(false);
      } catch {
        setError(true);
      }
  }, [s, blocked]);
  useEffect(() => {
    const update = () => tick(Date.now());
    const id = setInterval(update, s.timer.end ? 250 : 10000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, [s.timer.end]);
  useEffect(() => {
    const done = finish(s, now);
    if (done !== s) {
      patch(done);
      if (s.sound) chime();
    }
  }, [now, s]);
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [path]);
  const label = routes.find((r) => r[0] === path)?.[1] || "Dashboard";
  const today = new Date(now);
  return (
    <context.Provider value={{ s, patch, open, now }}>
      {menu && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={menu ? "shown" : ""}>
        <Link to="/" className="brand" onClick={() => setMenu(false)}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="currentColor">
            <path d="M2 18 13 5Q15 3 18 3H35L26 14H14L5 25Z" />
            <path opacity=".65" d="M6 28 16 17H29L16 32Q10 37 6 28" />
          </svg>
          FocusFlow
        </Link>
        <nav>
          {routes.map(([url, name, Icon]) => (
            <NavLink
              end
              key={url}
              to={"/" + url}
              onClick={() => setMenu(false)}
            >
              <Icon />
              {name}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="quote">
            <Landscape />
            <b>
              Small steps,
              <br />
              big progress.
            </b>
            <p>Keep showing up.</p>
          </div>
          <Link to="/settings" className="person">
            <span className="avatar">{s.name[0].toUpperCase()}</span>
            <div className="truncate">
              <b>{s.name}</b>
              <p>Student</p>
            </div>
            <Settings className="ml-auto" />
          </Link>
        </div>
      </aside>
      <main inert={menu}>
        <header>
          <button
            className="mobile"
            aria-label="Open navigation"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
          <b>{label}</b>
          <span className="grow" />
          <span className="date">
            <CalendarDays />
            {today.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
          <button
            aria-label="Toggle theme"
            className="icon"
            onClick={() =>
              patch({ theme: theme === "Light" ? "Dark" : "Light" })
            }
          >
            {theme === "Dark" ? <Sun /> : <Moon />}
          </button>
          <Link to="/settings" className="icon" aria-label="Preferences">
            <Settings />
          </Link>
        </header>
        <div className="content">
          {(blocked || error) && (
            <div role="alert">
              Changes are in memory only. Browser storage is unavailable or
              damaged. Export a backup in Settings.{" "}
              {blocked && (
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Replace unreadable saved data with this session?",
                      )
                    ) {
                      try {
                        previous.current = localStorage.getItem(key);
                        setBlocked(false);
                      } catch {
                        setError(true);
                      }
                    }
                  }}
                >
                  Replace stored data
                </button>
              )}
            </div>
          )}
          {path === "tasks" ? (
            <Tasks />
          ) : path === "timer" ? (
            <div className="max-w-xl mx-auto">
              <Focus />
            </div>
          ) : path === "history" ? (
            <Log />
          ) : path === "analytics" ? (
            <Analytics />
          ) : path === "settings" ? (
            <Preferences />
          ) : (
            <>
              <div className="row intro">
                <div>
                  <h1>
                    Good{" "}
                    {today.getHours() < 12
                      ? "morning"
                      : today.getHours() < 18
                        ? "afternoon"
                        : "evening"}
                    , {s.name}! <span>👋</span>
                  </h1>
                  <p>Here’s your study overview for today.</p>
                </div>
                <button className="primary" onClick={() => open("new")}>
                  <Plus />
                  New task
                </button>
              </div>
              <Stats />
              <div className="split">
                <Tasks compact />
                <Focus />
              </div>
              <Analytics compact />
            </>
          )}
        </div>
      </main>
      {modal && <Editor modal={modal} />}
    </context.Provider>
  );
}
function Stats() {
  const { s } = useApp(),
    today = day(),
    done = s.tasks.filter((t) => t.done === today).length;
  const total = done + s.tasks.filter((t) => !t.done && t.due <= today).length;
  const mins = s.sessions.reduce(
    (n, x) => n + (x.date === today ? x.minutes : 0),
    0,
  );
  const count = streak(
    s.sessions.map((x) => x.date),
    today,
  );
  return (
    <div className="stats">
      {(
        [
          [CheckCheck, "Tasks completed", done, " / " + total, "tasks", "mint"],
          [
            Clock3,
            "Study time",
            time(mins),
            " / " + time(s.goal),
            "analytics",
            "purple",
          ],
          [
            Flame,
            "Study streak",
            count,
            count === 1 ? " day" : " days",
            "history",
            "orange",
          ],
        ] as const
      ).map(([Icon, label, value, unit, url, color]) => (
        <Link key={label} to={"/" + url} className="card stat">
          <span className={"badge " + color}>
            <Icon />
          </span>
          <div>
            <p>{label}</p>
            <strong>{value}</strong>
            <span>{unit}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
function Tasks({ compact = false }) {
  const { s, patch, open } = useApp(),
    today = day();
  const [q, search] = useState(""),
    [filter, select] = useState("All"),
    [sort, order] = useState("Due date");
  const tasks = s.tasks.filter((t) =>
    compact
      ? t.done === today || (!t.done && t.due <= today)
      : (t.title + " " + t.subject).toLowerCase().includes(q.toLowerCase()) &&
        (filter === "All" ||
          (filter === "Completed"
            ? t.done
            : !t.done && (filter === "Pending" || (t.due && t.due < today)))),
  );
  tasks.sort(
    (a, b) =>
      Number(!!a.done) - Number(!!b.done) ||
      (sort === "Priority"
        ? priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
        : (a.due || "z").localeCompare(b.due || "z")),
  );
  return (
    <section className="card tasks">
      <div className="row">
        <h2>
          {compact ? "Today’s tasks" : "My tasks"} <small>{tasks.length}</small>
        </h2>
        {compact ? (
          <Link className="link" to="/tasks">
            View all <ArrowRight />
          </Link>
        ) : (
          <button className="primary" onClick={() => open("new")}>
            <Plus />
            New task
          </button>
        )}
      </div>
      {!compact && (
        <div className="filters">
          <label className="flex items-center gap-2 flex-1">
            <Search />
            <input
              aria-label="Search tasks"
              placeholder="Search tasks or subjects"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <select aria-label="Filter" onChange={(e) => select(e.target.value)}>
            {["All", "Pending", "Completed", "Overdue"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select aria-label="Sort" onChange={(e) => order(e.target.value)}>
            <option>Due date</option>
            <option>Priority</option>
          </select>
        </div>
      )}
      {!tasks.length && (
        <div className="empty">
          <Books />
          <h3>
            {compact
              ? "Your day is wide open"
              : s.tasks.length
                ? "No matching tasks"
                : "Plan your first study task"}
          </h3>
          <p>
            {compact
              ? "Add a task to get started."
              : s.tasks.length
                ? "Try a different search or filter."
                : "Start with one achievable goal."}
          </p>
        </div>
      )}
      {(compact ? tasks.slice(0, 4) : tasks).map((t) => (
        <div className="task" key={t.id}>
          <input
            aria-label={"Complete " + t.title}
            type="checkbox"
            checked={!!t.done}
            onChange={() =>
              patch({
                tasks: s.tasks.map((x) =>
                  x === t ? { ...t, done: t.done ? "" : today } : x,
                ),
              })
            }
          />
          <button className="grow text-left min-w-0" onClick={() => open(t)}>
            <b className={t.done ? "line-through muted" : ""}>{t.title}</b>
            <p>
              {t.subject}
              {t.due && (
                <span className={!t.done && t.due < today ? "danger" : ""}>
                  {" "}
                  · {t.due === today ? "Today" : pretty(t.due)}
                </span>
              )}
            </p>
          </button>
          <span className={"pill " + t.priority}>{t.priority}</span>
          <button aria-label={"Edit " + t.title} onClick={() => open(t)}>
            <Pencil />
          </button>
          <button
            aria-label={"Delete " + t.title}
            onClick={() => {
              if (confirm("Delete this task?"))
                patch({
                  tasks: s.tasks.filter((x) => x !== t),
                  timer:
                    s.timer.task === t.id ? { ...s.timer, task: "" } : s.timer,
                });
            }}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {compact && (
        <button className="add" onClick={() => open("new")}>
          <Plus />
          Add task
        </button>
      )}
    </section>
  );
}
function Editor({ modal }: { modal: NonNullable<Modal> }) {
  const { s, patch, open } = useApp(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const t = typeof modal === "object" ? modal : null,
    log = modal === "log";
  return (
    <dialog ref={ref} onCancel={() => open(null)} aria-label="Editor">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget),
            get = (k: string) => String(data.get(k) || "").trim();
          const id = t?.id || crypto.randomUUID(),
            title = get("title"),
            subject = get("subject") || "General";
          if (log)
            patch({
              sessions: [
                {
                  id,
                  title: "Manual session",
                  subject,
                  date: get("date"),
                  minutes: Number(get("minutes")),
                },
                ...s.sessions,
              ],
            });
          else {
            const task = {
              id,
              title,
              subject,
              priority: get("priority"),
              due: get("date"),
              done: t?.done || "",
            };
            patch({
              tasks: t
                ? s.tasks.map((x) => (x.id === t.id ? task : x))
                : [task, ...s.tasks],
            });
          }
          open(null);
        }}
      >
        <div className="row">
          <h2>{log ? "Log session" : t ? "Edit task" : "New task"}</h2>
          <button type="button" aria-label="Close" onClick={() => open(null)}>
            <X />
          </button>
        </div>
        {!log && (
          <label>
            Task title
            <input
              name="title"
              required
              pattern=".*\S.*"
              maxLength={100}
              defaultValue={t?.title}
            />
          </label>
        )}
        <label>
          Subject
          <input
            name="subject"
            placeholder="General"
            maxLength={50}
            defaultValue={t?.subject}
          />
        </label>
        <label>
          {log ? "Session date" : "Due date"}
          <input
            type="date"
            name="date"
            required={log}
            min="0001-01-01"
            max={log ? day() : "9999-12-31"}
            defaultValue={t?.due ?? day()}
          />
        </label>
        {log ? (
          <label>
            Minutes
            <input
              name="minutes"
              required
              type="number"
              min="1"
              max="1440"
              defaultValue="25"
            />
          </label>
        ) : (
          <label>
            Priority
            <select name="priority" defaultValue={t?.priority || "Medium"}>
              {priorities.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        )}
        <button className="primary">
          {log ? "Save session" : "Save task"}
        </button>
      </form>
    </dialog>
  );
}
function Focus() {
  const { s, patch, now } = useApp(),
    t = s.timer;
  const left = t.end ? Math.min(t.left, Math.max(0, t.end - now)) : t.left;
  const full = t.minutes * 60000,
    active = t.end || left < full;
  function reset(mode: Mode) {
    if (!active || confirm("Discard the current countdown?"))
      patch({ timer: timer(mode, s.durations[mode], t.task) });
  }
  return (
    <section className="card focus">
      <Landscape />
      <div className="row">
        <h2>Focus timer</h2>
        <Link to="/settings" aria-label="Timer settings">
          <Settings />
        </Link>
      </div>
      <div className="tabs">
        {modes.map((m) => (
          <button
            key={m}
            aria-pressed={m === t.mode}
            onClick={() => {
              if (t.mode !== m) reset(m);
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <Countdown left={left} full={full} round={s.round} />
      <div className="controls">
        <button aria-label="Reset timer" onClick={() => reset(t.mode)}>
          <RotateCcw />
        </button>
        <button
          className="primary"
          onClick={() => {
            if (s.sound) unlock();
            const stamp = Date.now();
            if (t.end && stamp >= t.end) patch(finish(s, stamp));
            else
              patch({
                timer: t.end
                  ? { ...t, end: 0, left: t.end - stamp }
                  : { ...t, end: stamp + t.left },
              });
          }}
        >
          {t.end ? (
            <>
              <Pause fill="currentColor" />
              Pause
            </>
          ) : (
            <>
              <Play fill="currentColor" />
              {active
                ? "Resume"
                : t.mode === "Focus"
                  ? "Start focus"
                  : "Start break"}
            </>
          )}
        </button>
        <button
          aria-label="Skip"
          onClick={() => reset(t.mode === "Focus" ? "Short break" : "Focus")}
        >
          <SkipForward />
        </button>
      </div>
      <label className="assign">
        <BookOpen />
        <select
          aria-label="Link task"
          disabled={!!active}
          value={t.task}
          onChange={(e) => patch({ timer: { ...t, task: e.target.value } })}
        >
          <option value="">Select a task</option>
          {s.tasks
            .filter((x) => !x.done || x.id === t.task)
            .map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
        </select>
        <ChevronDown />
      </label>
    </section>
  );
}
function Log() {
  const { s, patch, open } = useApp();
  return (
    <section className="card">
      <div className="row">
        <h2>Study history</h2>
        <button className="primary" onClick={() => open("log")}>
          <Plus />
          Log session
        </button>
      </div>
      {!s.sessions.length && (
        <div className="empty">
          <Books />
          Complete a focus session or log study time.
        </div>
      )}
      {[...s.sessions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((x) => (
          <div key={x.id} className="task">
            <div className="grow">
              <b>{x.title}</b>
              <p>
                {x.subject} · {pretty(x.date)}
              </p>
            </div>
            {time(x.minutes)}
            <button
              aria-label={"Delete session " + x.title}
              onClick={() => {
                if (confirm("Delete this session?"))
                  patch({ sessions: s.sessions.filter((y) => y !== x) });
              }}
            >
              <Trash2 />
            </button>
          </div>
        ))}
    </section>
  );
}
function Analytics({ compact = false }) {
  const { s } = useApp(),
    [period, set] = useState(7);
  const dates = days(period),
    sessions = s.sessions.filter((x) => dates.includes(x.date));
  const data = dates.map((date) => ({
    date,
    minutes: sessions.reduce(
      (n, x) => n + (x.date === date ? x.minutes : 0),
      0,
    ),
  }));
  const total = data.reduce((sum, x) => sum + x.minutes, 0);
  const tasks = s.tasks.filter(
    (x) => dates.includes(x.done) || (!x.done && dates.includes(x.due)),
  );
  const completed = tasks.filter((x) => x.done).length;
  const subjects = Array.from(new Set(sessions.map((x) => x.subject)));
  return (
    <>
      {!compact && <Stats />}
      <section className="card chart">
        <div className="row">
          <h2>Study activity</h2>
          <select
            aria-label="Reporting period"
            value={period}
            onChange={(e) => set(+e.target.value)}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
        </div>
        <p>
          <b>{time(total)}</b> studied · {sessions.length} sessions
        </p>
        <div className="h-48 mt-5" aria-label="Daily study minutes">
          <Suspense fallback={<p>Loading chart...</p>}>
            <Chart data={data} />
          </Suspense>
        </div>
        {!total && (
          <p className="text-center">Your chart will fill in as you study.</p>
        )}
      </section>
      {!compact && (
        <section className="card space-y-4">
          <h2>Task completion</h2>
          <p>
            {tasks.length
              ? Math.round((completed / tasks.length) * 100) +
                "% · " +
                completed +
                " completed out of " +
                tasks.length
              : "No tasks for this period."}
          </p>
          <p>
            Includes tasks completed in this period and unfinished tasks due
            during it.
          </p>
          <h2>Time by subject</h2>
          {!subjects.length && <p>No sessions in this period.</p>}
          {subjects.map((name) => {
            const n = sessions.reduce(
              (a, x) => a + (x.subject === name ? x.minutes : 0),
              0,
            );
            return (
              <div key={name}>
                <div className="row">
                  {name}
                  <b>{time(n)}</b>
                </div>
                <progress
                  aria-label={name}
                  className="w-full"
                  max={total}
                  value={n}
                />
              </div>
            );
          })}
          <details>
            <summary>Daily totals</summary>
            {data.map((x) => (
              <p key={x.date}>
                {pretty(x.date)} · {time(x.minutes)}
              </p>
            ))}
          </details>
        </section>
      )}
    </>
  );
}
function Preferences() {
  const { s, patch } = useApp();
  const [message, say] = useState("");
  return (
    <section className="card max-w-xl mx-auto">
      <form
        key={JSON.stringify([s.name, s.goal, s.durations, s.theme, s.sound])}
        onInput={() => say("")}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const durations = {
            Focus: Number(f.get("Focus")),
            "Short break": Number(f.get("Short break")),
            "Long break": Number(f.get("Long break")),
          };
          const t = s.timer;
          patch({
            name: String(f.get("name")).trim(),
            theme: String(f.get("theme")),
            goal: Number(f.get("goal")),
            sound: f.has("sound"),
            durations,
            timer:
              !t.end && t.left === t.minutes * 60000
                ? timer(t.mode, durations[t.mode], t.task)
                : t,
          });
          say("Preferences applied.");
        }}
      >
        <h2>Preferences</h2>
        <label>
          Display name
          <input
            name="name"
            defaultValue={s.name}
            required
            maxLength={30}
            pattern=".*\S.*"
          />
        </label>
        <label>
          Theme
          <select name="theme" defaultValue={s.theme}>
            <option>System</option>
            <option>Light</option>
            <option>Dark</option>
          </select>
        </label>
        <label>
          Daily goal (minutes)
          <input
            type="number"
            required
            name="goal"
            min="1"
            max="1440"
            defaultValue={s.goal}
          />
        </label>
        <h3>Timer durations in minutes</h3>
        <div className="grid grid-cols-3 gap-3">
          {modes.map((m) => (
            <label key={m}>
              {m}
              <input
                type="number"
                name={m}
                required
                min="1"
                max="180"
                defaultValue={s.durations[m]}
              />
            </label>
          ))}
        </div>
        <label>
          <input name="sound" type="checkbox" defaultChecked={s.sound} /> Play a
          sound at completion
        </label>
        <button className="primary">Save settings</button>
      </form>
      <h2 className="mt-8">Local data</h2>
      <p>Saved in this browser. Export before clearing site data.</p>
      <button
        className="link my-4"
        onClick={() => {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob([JSON.stringify(s)], { type: "application/json" }),
          );
          a.download = "focusflow-" + day() + ".json";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        }}
      >
        Export backup
      </button>
      <label>
        Import backup
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              const data = read(await file.text());
              if (confirm("Replace all current data with this backup?")) {
                patch(data);
                say("Backup imported.");
              }
            } catch {
              say("Invalid backup. Current data is unchanged.");
            }
          }}
        />
      </label>
      <p role="status">{message}</p>
    </section>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
