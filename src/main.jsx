import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./api.js";
import {
  categories,
  statuses,
  priorities,
  todayString,
  prettyDate,
  recommendTasks,
  makePlan,
  breakdown,
} from "./logic.js";
import "./style.css";
import Moss, { MossArt } from "./Moss.jsx";
import { Icon, EnergyChoice, TaskMenu, WeekStrip, QuickTour } from "./UI.jsx";
import Focus from "./Focus.jsx";
import { remainingMinutes } from "./logic.js";
const emptyForm = {
  title: "",
  description: "",
  category: "School",
  due: "",
  duration: 30,
  priority: "Medium",
  status: "Not Started",
  subtasks: [],
  energy: "Medium",
  workDate: "",
};
function Robot({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M24 10V6"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="24" cy="5" r="3" fill="currentColor" />
      <rect
        x="7"
        y="12"
        width="34"
        height="27"
        rx="10"
        stroke="currentColor"
        strokeWidth="3.5"
      />
      <circle cx="18" cy="25" r="3.5" fill="currentColor" />
      <circle cx="30" cy="25" r="3.5" fill="currentColor" />
      <path
        d="M19 33Q24 36 29 33"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
function safeLinks(text) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">
        {part}
      </a>
    ) : (
      part
    ),
  );
}
function App() {
  const [workspace, setWorkspace] = useState({
    snacks: 0,
    fed: 0,
    companionEnabled: true,
    sessions: [],
  });
  const [energy, setEnergy] = useState("Medium");
  const [statusFilter, setStatusFilter] = useState("Active");
  const [completionPrompt, setCompletionPrompt] = useState(null);
  const [planNeedsUpdate, setPlanNeedsUpdate] = useState(false);

  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [tasks, setTasks] = useState([]),
    [prefs, setPrefs] = useState({ name: "", intensity: "Medium" }),
    [page, setPage] = useState(() => {
      const p = decodeURIComponent(window.location.hash.slice(1));
      return [
        "Home",
        "Tasks",
        "Deadlines",
        "Planner",
        "Study Tools",
        "Settings",
      ].includes(p)
        ? p
        : "Home";
    });
  const [form, setForm] = useState(emptyForm),
    [editing, setEditing] = useState(null),
    [showForm, setShowForm] = useState(false),
    [filter, setFilter] = useState("All");
  const [chatOpen, setChatOpen] = useState(false),
    [message, setMessage] = useState(""),
    [messages, setMessages] = useState([
      {
        role: "assistant",
        text: "Hi! Ask about deadlines, or open Planner to fit tasks into your available time.",
      },
    ]);
  const [reminders, setReminders] = useState([]),
    [minutes, setMinutes] = useState(90),
    [plan, setPlan] = useState(null),
    [mode, setMode] = useState("login"),
    [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [onboard, setOnboard] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const dialogRef = useRef(null),
    chatEnd = useRef(null),
    returnFocus = useRef(null);
  function hydratePlan(saved, nextTasks) {
    if (!saved) return null;
    const blocks = (saved.savedBlocks || saved.blocks || [])
      .map((b) => {
        const task = nextTasks.find((t) => t.id === (b.taskId || b.task?.id));
        if (
          !task ||
          task.status === "Completed" ||
          (task.workDate && task.workDate > todayString())
        )
          return null;
        const allocation = b.allocation ?? b.minutes;
        const used = Math.max(
          0,
          (task.workedMinutes || 0) - (b.workedAtPlan || 0),
        );
        const minutes = Math.min(
          Math.max(0, allocation - used),
          remainingMinutes(task),
        );
        if (!minutes) return null;
        return {
          ...b,
          task,
          allocation,
          minutes,
          partial: minutes < remainingMinutes(task),
          remainingAfter: Math.max(0, remainingMinutes(task) - minutes),
          nextStep:
            task.subtasks?.find((x) => !x.done)?.title ||
            "Choose one concrete action before starting",
        };
      })
      .filter(Boolean);
    const scheduled = blocks.reduce((sum, b) => sum + b.minutes, 0);
    const usedBudget = (saved.savedBlocks || saved.blocks || []).reduce(
      (sum, b) => {
        const t = nextTasks.find((t) => t.id === (b.taskId || b.task?.id));
        return (
          sum +
          (t
            ? Math.min(
                b.allocation ?? b.minutes,
                Math.max(0, (t.workedMinutes || 0) - (b.workedAtPlan || 0)),
              )
            : 0)
        );
      },
      0,
    );
    return {
      ...saved,
      usedBudget,
      blocks,
      savedBlocks: saved.savedBlocks || saved.blocks,
      remaining: Math.max(
        0,
        Number(saved.budget || 90) - scheduled - usedBudget,
      ),
      outsideMinutes: Math.max(
        0,
        nextTasks
          .filter((t) => t.status !== "Completed")
          .reduce((sum, t) => sum + remainingMinutes(t), 0) - scheduled,
      ),
      deferred: nextTasks.filter(
        (t) =>
          t.status !== "Completed" && !blocks.some((b) => b.task.id === t.id),
      ),
    };
  }
  async function refreshWorkspace(nextTasks) {
    const w = await api("/workspace");
    setWorkspace(w);
    if (nextTasks) setPlan(hydratePlan(w.plan, nextTasks));
    return w;
  }
  async function load() {
    const [t, p, w] = await Promise.all([
      api("/tasks"),
      api("/preferences"),
      api("/workspace"),
    ]);
    setTasks(t);
    setPrefs(p);
    setWorkspace(w);
    setMinutes(w.minutes);
    setEnergy(w.energy);
    setPlan(hydratePlan(w.plan, t));
    return t;
  }
  async function buildPlan(budget = minutes, effort = energy) {
    const draft = makePlan(tasks, budget, effort);
    const saved = {
      budget: Number(budget),
      energy: effort,
      createdDate: todayString(),
      blocks: draft.blocks.map((b) => ({
        taskId: b.task.id,
        minutes: b.minutes,
        workedAtPlan: b.task.workedMinutes || 0,
        reason: b.reason,
      })),
    };
    const w = await api("/workspace", "PUT", {
      minutes: Number(budget),
      energy: effort,
      plan: saved,
    });
    setWorkspace(w);
    setPlan(hydratePlan(saved, tasks));
    setPlanNeedsUpdate(false);
    setNotice("Your plan is saved. Deadlines are unchanged.");
  }
  async function startTask(taskId, duration = 25) {
    const w = await api("/focus/start", "POST", {
      taskId,
      minutes: Math.max(1, Math.min(120, Number(duration))),
    });
    setWorkspace(w);
    const t = await api("/tasks");
    setTasks(t);
    setPlan((old) => hydratePlan(old, t));
    setPage("Study Tools");
  }
  async function focusAction(type) {
    const w = await api(`/focus/${type}`, "POST");
    setWorkspace(w);
    const t = await api("/tasks");
    setTasks(t);
    setPlan((old) => hydratePlan(old, t));
    if (type === "finish")
      setNotice(
        "Session saved. Whole focus minutes count toward your estimate; sessions of at least one minute earn a snack.",
      );
  }
  useEffect(() => {
    window.history.replaceState(null, "", `#${encodeURIComponent(page)}`);
  }, [page]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(id);
  }, [notice]);
  async function checkReminders() {
    await api("/reminders/check", "POST");
    setReminders(await api("/reminders/current"));
  }
  useEffect(() => {
    api("/me")
      .then(async (u) => {
        setUser(u);
        await load();
      })
      .catch((e) => {
        if (e.message !== "Please sign in") setError(e.message);
      })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (!user) return;
    checkReminders().catch((e) => setError(e.message));
    const id = setInterval(() => checkReminders().catch(() => {}), 60000);
    return () => clearInterval(id);
  }, [user]);
  useEffect(() => {
    chatEnd.current?.scrollIntoView({ block: "nearest" });
  }, [messages, chatOpen]);
  useEffect(() => {
    if (!showForm) return;
    returnFocus.current = document.activeElement;
    const el = dialogRef.current;
    el?.querySelector("input")?.focus();
    function key(e) {
      if (e.key === "Escape") setShowForm(false);
      if (e.key === "Tab") {
        const items = [
          ...el.querySelectorAll("button,input,select,textarea"),
        ].filter((x) => !x.disabled);
        const first = items[0],
          last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      returnFocus.current?.focus();
    };
  }, [showForm]);
  const today = todayString(),
    recommended = recommendTasks(tasks),
    topTask = recommended[0],
    overdue = recommended.filter((t) => t.due && t.due < today).length;
  const activeReminders = reminders.filter((r) =>
    tasks.some(
      (t) =>
        t.id === r.taskId &&
        t.status !== "Completed" &&
        !t.reminderMuted &&
        (!t.snoozedUntil || new Date(t.snoozedUntil) <= new Date()),
    ),
  );
  async function action(work) {
    setBusy(true);
    setError("");
    try {
      return await work();
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  function openTask(t) {
    setEditing(t?.id || null);
    setForm(t ? { ...emptyForm, ...t } : emptyForm);
    setShowForm(true);
    setError("");
  }
  async function updateTask(id, patch) {
    const t = await api(`/tasks/${id}`, "PATCH", patch);
    const next = tasks.map((x) => (x.id === id ? t : x));
    setTasks(next);
    setPlan((old) => hydratePlan(old, next));
    const w = await refreshWorkspace();
    if (w.snacks > workspace.snacks)
      setNotice("Progress saved — a snack for Moss is ready!");
    if (
      Object.hasOwn(patch, "due") ||
      Object.hasOwn(patch, "duration") ||
      Object.hasOwn(patch, "priority") ||
      Object.hasOwn(patch, "workDate")
    )
      setPlanNeedsUpdate(true);
    if (
      patch.subtasks &&
      t.subtasks.length &&
      t.subtasks.every((x) => x.done) &&
      t.status !== "Completed"
    )
      setCompletionPrompt(t);
    return t;
  }
  function submitTask(e) {
    e.preventDefault();
    action(async () => {
      if (!form.title.trim()) throw new Error("Enter a task name");
      if (editing) await updateTask(editing, form);
      else {
        const t = await api("/tasks", "POST", form);
        setTasks((old) => [...old, t]);
        setPlanNeedsUpdate(true);
      }
      setShowForm(false);
      setNotice(editing ? "Task updated." : "Task saved.");
    });
  }
  function postpone(t) {
    const d = new Date(`${todayString()}T12:00:00`);
    d.setDate(d.getDate() + 1);
    return updateTask(t.id, { workDate: todayString(d) }).then(() =>
      setNotice("Planned for tomorrow. The deadline has not changed."),
    );
  }
  function sendMessage(text = message) {
    const q = text.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    let answer;
    if (/overdue/.test(lower))
      answer = overdue
        ? `You have ${overdue} overdue tasks. Start by checking whether their deadlines are still valid; review them in Tasks. Planning work for tomorrow does not change its deadline.`
        : "No overdue tasks right now.";
    else if (/break|overwhelm|start/.test(lower)) {
      answer = topTask
        ? `Suggested steps for ${topTask.title}:\n${breakdown(topTask)
            .map((s, i) => `${i + 1}. ${s}`)
            .join(
              "\n",
            )}\nOpen the task and choose “Suggest steps” to review and save them.`
        : "Add a task first, then I can suggest a starting point.";
    } else if (/plan/.test(lower)) {
      const p = makePlan(tasks, minutes, energy);
      answer = p.blocks.length
        ? `A ${minutes}-minute draft:\n${p.blocks.map((b) => `${b.minutes} min — ${b.task.title}${b.partial ? " (first work block)" : ""}`).join("\n")}\nOpen Planner to adjust your time budget. ${p.deferred.length} tasks remain outside this plan.`
        : "Your task list is clear. Add a task to begin.";
    } else if (/due|next/.test(lower))
      answer = topTask
        ? `Start with “${topTask.title}” (${prettyDate(topTask.due)}). Unfinished tasks are ordered by earliest deadline, with priority breaking ties.`
        : "You have no unfinished tasks.";
    else
      answer =
        "I use planning rules, not generative AI. Try “What is due next?”, “Help me plan”, or “Help me break down a task”. Use the actions below to change your actual plan.";
    setMessages((old) => [
      ...old,
      { role: "user", text: q },
      { role: "assistant", text: answer },
    ]);
    setMessage("");
    setChatOpen(true);
  }
  const nextBlock =
    plan?.blocks[0] || makePlan(tasks, minutes, energy).blocks[0];
  const completedCount = tasks.filter((t) => t.status === "Completed").length;
  const focusedToday = (workspace.sessions || [])
    .filter((s) => todayString(new Date(s.created)) === today)
    .reduce((sum, s) => sum + s.minutes, 0);
  function taskList(items, controls = true) {
    if (!items.length)
      return (
        <div className="empty-state">
          <span className="empty-icon">
            <Icon name="leaf" size={26} />
          </span>
          <strong>A little breathing room.</strong>
          <p>No tasks in this view. Add one when you’re ready.</p>
        </div>
      );
    return items.map((t) => {
      const stepDone = (t.subtasks || []).filter((x) => x.done).length;
      return (
        <article
          className={`task-row ${t.status === "Completed" ? "task-completed" : ""}`}
          key={t.id}
        >
          <button
            className={`complete-task ${t.status === "Completed" ? "is-complete" : ""}`}
            aria-label={`${t.status === "Completed" ? "Reopen" : "Complete"} ${t.title}`}
            disabled={busy}
            onClick={() =>
              action(() =>
                updateTask(t.id, {
                  status:
                    t.status === "Completed" ? "In Progress" : "Completed",
                }),
              )
            }
          >
            {t.status === "Completed" ? <Icon name="check" size={14} /> : null}
          </button>
          <div className="task-info">
            <div className="task-title-line">
              <strong>{t.title}</strong>
              <span className={`priority priority-${t.priority.toLowerCase()}`}>
                {t.priority}
              </span>
            </div>
            <small>
              <span
                className={`category-dot category-${t.category.toLowerCase()}`}
              />
              {t.category} <span className="meta-separator">/</span>{" "}
              {prettyDate(t.due)} <span className="meta-separator">/</span>{" "}
              {remainingMinutes(t)} min left
            </small>
            {t.due && t.due < today && t.status !== "Completed" && (
              <span className="task-badge overdue-badge">Overdue</span>
            )}
            {t.reminderMuted && (
              <span className="task-badge">Reminders muted</span>
            )}
            {t.snoozedUntil && new Date(t.snoozedUntil) > new Date() && (
              <span className="task-badge">Reminder snoozed</span>
            )}
            {t.workDate && (
              <span className="task-badge">
                Work planned: {prettyDate(t.workDate)}
              </span>
            )}
            {t.workedMinutes > 0 && (
              <span className="task-badge">{t.workedMinutes} min focused</span>
            )}
            {controls && t.description && (
              <p className="task-description">{safeLinks(t.description)}</p>
            )}
            {t.status !== "Completed" && remainingMinutes(t) === 0 && (
              <p className="gentle-note">
                Estimate reached. Mark complete, or update your estimate.
              </p>
            )}
            {!!t.subtasks?.length && (
              <details className="step-disclosure">
                <summary>
                  <span className="mini-progress">
                    <span
                      style={{
                        width: `${(stepDone / t.subtasks.length) * 100}%`,
                      }}
                    />
                  </span>
                  {stepDone}/{t.subtasks.length} steps completed{" "}
                  <Icon name="down" size={12} />
                </summary>
                {t.subtasks.map((step, i) => (
                  <label
                    className={`step ${step.done ? "is-done" : ""}`}
                    key={step.id || i}
                  >
                    <input
                      type="checkbox"
                      checked={step.done}
                      disabled={busy}
                      onChange={() =>
                        action(() =>
                          updateTask(t.id, {
                            subtasks: t.subtasks.map((x, j) =>
                              j === i ? { ...x, done: !x.done } : x,
                            ),
                          }),
                        )
                      }
                    />
                    <span>{step.title}</span>
                  </label>
                ))}
              </details>
            )}
          </div>
          {controls && (
            <div className="task-actions task-row-controls">
              <select
                disabled={busy}
                aria-label={`Status for ${t.title}`}
                value={t.status}
                onChange={(e) =>
                  action(() => updateTask(t.id, { status: e.target.value }))
                }
              >
                {statuses.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <TaskMenu title={t.title}>
                <button disabled={busy} onClick={() => openTask(t)}>
                  <Icon name="edit" size={16} />
                  Edit
                </button>
                {t.status !== "Completed" && (
                  <>
                    <button
                      disabled={busy || !!workspace.focus}
                      onClick={() =>
                        action(() =>
                          startTask(
                            t.id,
                            Math.min(25, remainingMinutes(t) || 25),
                          ),
                        )
                      }
                    >
                      <Icon name="play" size={16} />
                      Start focus
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => action(() => postpone(t))}
                    >
                      <Icon name="calendar" size={16} />
                      Work on tomorrow
                    </button>
                  </>
                )}
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`Delete “${t.title}”?`))
                      action(async () => {
                        await api(`/tasks/${t.id}`, "DELETE");
                        setTasks((old) => old.filter((x) => x.id !== t.id));
                        setPlan((old) =>
                          hydratePlan(
                            old,
                            tasks.filter((x) => x.id !== t.id),
                          ),
                        );
                      });
                  }}
                >
                  <Icon name="trash" size={16} />
                  Delete
                </button>
              </TaskMenu>
            </div>
          )}
        </article>
      );
    });
  }
  if (loading)
    return (
      <main className="auth-shell">
        <p role="status">Opening your workspace…</p>
      </main>
    );
  if (!user)
    return (
      <main className="auth-shell">
        <div className="auth-intro">
          <div className="brand">StudyFlow</div>
          <h2>
            A little structure.
            <br />A little more space.
          </h2>
          <p>
            Small steps, a manageable plan, and a companion for the journey.
          </p>
          <div className="auth-moss">
            <MossArt />
          </div>
          <span className="auth-bottom">Made for your pace.</span>
        </div>
        <section className="auth-card">
          <div className="auth-mobile-brand brand">StudyFlow</div>

          <h1>
            {mode === "login" ? "Welcome back." : "Make room for progress."}
          </h1>
          <p className="muted">
            Organize your responsibilities, choose your next step, and plan a
            manageable day.
          </p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              action(async () => {
                const u = await api(
                  mode === "login" ? "/login" : "/register",
                  "POST",
                  authForm,
                );
                setUser(u);
                await load();
                setAuthForm({ name: "", email: "", password: "" });
                setOnboard(mode === "register");
              });
            }}
          >
            {mode === "register" && (
              <label>
                Your name
                <input
                  required
                  maxLength={80}
                  autoComplete="name"
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, name: e.target.value })
                  }
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength={mode === "register" ? 10 : 1}
                maxLength={72}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
              />
            </label>
            {mode === "register" && (
              <p className="muted">Use 10–72 characters for your password.</p>
            )}
            <button className="primary-button" disabled={busy}>
              {busy
                ? "Please wait…"
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>
          <button
            className="link-button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login"
              ? "New here? Create an account"
              : "Already have an account? Sign in"}
          </button>
        </section>
      </main>
    );
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          StudyFlow<span className="brand-period">.</span>
        </div>
        <nav aria-label="Main navigation" className="navigation">
          {[
            ["Home", "home"],
            ["Tasks", "tasks"],
            ["Planner", "planner"],
            ["Deadlines", "calendar"],
            ["Study Tools", "focus"],
            ["Settings", "settings"],
          ].map(([name, icon]) => (
            <button
              className={`nav-link ${page === name ? "active" : ""}`}
              aria-current={page === name ? "page" : undefined}
              key={name}
              onClick={() => setPage(name)}
            >
              <Icon name={icon} size={19} />
              {name === "Study Tools" ? "Focus" : name}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            className="sidebar-help"
            onClick={() => setChatOpen(!chatOpen)}
            aria-expanded={chatOpen}
          >
            <Robot size={19} />
            Ask StudyFlow
            <Icon name="arrow" size={14} />
          </button>
          <div className="profile-summary">
            <span className="avatar">
              {(prefs.name || user.name || "S").slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{prefs.name || user.name}</strong>
              <small>Personal account</small>
            </div>
          </div>
          <button
            className="secondary-button"
            disabled={busy}
            onClick={() =>
              action(async () => {
                await api("/logout", "POST");
                setUser(null);
                setWorkspace({
                  snacks: 0,
                  fed: 0,
                  companionEnabled: true,
                  sessions: [],
                });
                setCompletionPrompt(null);
                setPlanNeedsUpdate(false);
                setTasks([]);
                setReminders([]);
                setMessages([
                  { role: "assistant", text: "Hi! How can I help you plan?" },
                ]);
                setChatOpen(false);
                setPage("Home");
                setPlan(null);

                setNotice("");
              })
            }
          >
            <Icon name="logout" size={17} />
            Sign out
          </button>
        </div>
      </aside>
      <main className="workspace">
        <div className="topbar">
          <span className="topbar-date">
            <Icon name="calendar" size={15} />
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </span>
          <div className="topbar-actions">
            <button
              className="quiet-button"
              onClick={() => {
                setChatOpen(false);
                setTourOpen(true);
              }}
            >
              <Icon name="help" size={16} />
              Quick tour
            </button>
            <button
              className="primary-button small-button"
              onClick={() => openTask()}
            >
              <Icon name="plus" size={16} />
              Add task
            </button>
          </div>
        </div>
        {error && (
          <div className="error" role="alert">
            {error}
            <button className="link-button" onClick={() => action(load)}>
              Retry connection
            </button>
          </div>
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
            <button
              aria-label="Dismiss message"
              className="link-button"
              onClick={() => setNotice("")}
            >
              ×
            </button>
          </p>
        )}
        {activeReminders.length > 0 && (
          <details
            className="content-card reminders"
            aria-label="Task reminders"
          >
            <summary>
              <span>
                <Icon name="calendar" size={16} />
                {activeReminders.length} deadline{" "}
                {activeReminders.length === 1 ? "reminder" : "reminders"}
              </span>
              <span>
                Review nudges <Icon name="down" size={14} />
              </span>
            </summary>
            {activeReminders.map((r) => (
              <article key={r.taskId} className="reminder">
                <p>{r.text}</p>
                <div className="task-actions">
                  <button
                    disabled={busy}
                    className="link-button"
                    onClick={() =>
                      openTask(tasks.find((t) => t.id === r.taskId))
                    }
                  >
                    Review task
                  </button>
                  <button
                    disabled={busy}
                    className="link-button"
                    onClick={() =>
                      action(async () => {
                        await updateTask(r.taskId, {
                          snoozedUntil: new Date(
                            Date.now() + 3600000,
                          ).toISOString(),
                        });
                        setReminders((old) =>
                          old.filter((x) => x.taskId !== r.taskId),
                        );
                      })
                    }
                  >
                    Snooze 1 hour
                  </button>
                  <button
                    disabled={busy}
                    className="link-button"
                    onClick={() =>
                      action(async () => {
                        await updateTask(r.taskId, { reminderMuted: true });
                        setReminders((old) =>
                          old.filter((x) => x.taskId !== r.taskId),
                        );
                      })
                    }
                  >
                    Mute task
                  </button>
                  <button
                    className="link-button"
                    disabled={busy}
                    onClick={() =>
                      action(async () => {
                        const t = await api(
                          `/reminders/${r.taskId}/dismiss`,
                          "POST",
                        );
                        setTasks((old) =>
                          old.map((x) => (x.id === t.id ? t : x)),
                        );
                        setReminders((old) =>
                          old.filter((x) => x.taskId !== r.taskId),
                        );
                      })
                    }
                  >
                    Dismiss
                  </button>
                </div>
              </article>
            ))}
          </details>
        )}
        {completionPrompt && (
          <section className="completion-prompt" role="status">
            <strong>
              All steps finished for “{completionPrompt.title}”. Is the task
              complete?
            </strong>
            <div className="task-actions">
              <button
                className="primary-button"
                disabled={busy}
                onClick={() =>
                  action(async () => {
                    await updateTask(completionPrompt.id, {
                      status: "Completed",
                    });
                    setCompletionPrompt(null);
                    setNotice("Task complete. A snack for Moss is ready!");
                  })
                }
              >
                Mark task complete
              </button>
              <button
                className="link-button"
                onClick={() => {
                  openTask(tasks.find((t) => t.id === completionPrompt.id));
                  setCompletionPrompt(null);
                }}
              >
                Add another step
              </button>
              <button
                className="link-button"
                onClick={() => setCompletionPrompt(null)}
              >
                Keep in progress
              </button>
            </div>
          </section>
        )}
        {onboard && (
          <section className="suggestion">
            <div>
              <h2>A little help getting started?</h2>
              <p>Take a quick tour, or jump straight into your tasks.</p>
            </div>
            <button
              className="secondary-button"
              onClick={() => {
                setOnboard(false);
                setTourOpen(true);
              }}
            >
              Show me around
            </button>
            <div className="task-actions">
              <button
                className="primary-button"
                onClick={() => {
                  setOnboard(false);
                  setPage("Planner");
                }}
              >
                Help me plan
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  setOnboard(false);
                  setPage("Tasks");
                }}
              >
                Plan myself
              </button>
            </div>
          </section>
        )}
        {page === "Home" && (
          <>
            <header className="welcome-heading">
              <div>
                <h1>Hey, {prefs.name || user.name}.</h1>
                <p>A little space for what matters today.</p>
              </div>
              <span className="home-active-count">
                <span />
                {recommended.length} active{" "}
                {recommended.length === 1 ? "task" : "tasks"}
              </span>
            </header>
            <WeekStrip />
            <div
              className={`dashboard-grid ${workspace.companionEnabled ? "" : "without-companion"}`}
            >
              <div className="dashboard-main">
                <section className="planning-bar" aria-label="Plan your time">
                  <div className="planning-bar-label">
                    <Icon name="planner" size={19} />
                    <strong>Make today manageable</strong>
                  </div>
                  <div className="planning-controls">
                    <label className="time-control">
                      Available minutes
                      <div>
                        <input
                          type="number"
                          min="5"
                          max="720"
                          aria-label="Available minutes"
                          value={minutes}
                          onChange={(e) => setMinutes(e.target.value)}
                        />
                        <span>min</span>
                      </div>
                    </label>
                    <EnergyChoice value={energy} onChange={setEnergy} />
                    <button
                      className="primary-button"
                      disabled={
                        busy ||
                        Number(minutes) < 5 ||
                        Number(minutes) > 720 ||
                        !Number.isInteger(Number(minutes))
                      }
                      onClick={() =>
                        action(async () => {
                          await buildPlan();
                          setPage("Planner");
                        })
                      }
                    >
                      Build my plan
                      <Icon name="arrow" size={16} />
                    </button>
                  </div>
                </section>
                <section
                  className="next-action-card"
                  aria-label="Your next action"
                >
                  <div className="next-action-top">
                    <span>
                      <i />
                      Next small step
                    </span>
                    <span className="next-duration">
                      <Icon name="focus" size={14} />
                      {nextBlock ? `${nextBlock.minutes} min` : "Your pace"}
                    </span>
                  </div>
                  {nextBlock ? (
                    <>
                      <p className="next-task-name">{nextBlock.task.title}</p>
                      <h2>
                        {nextBlock.nextStep ===
                        "Choose one concrete action before starting"
                          ? `Make a start on ${nextBlock.task.title}`
                          : nextBlock.nextStep}
                      </h2>
                      <div className="next-action-footer">
                        <span>
                          {prettyDate(nextBlock.task.due)}{" "}
                          <span className="meta-separator">/</span>{" "}
                          {nextBlock.task.priority} priority
                        </span>
                        <button
                          className="primary-button"
                          disabled={busy}
                          onClick={() =>
                            workspace.focus
                              ? setPage("Study Tools")
                              : action(() =>
                                  startTask(
                                    nextBlock.task.id,
                                    nextBlock.minutes,
                                  ),
                                )
                          }
                        >
                          <Icon name="play" size={15} />
                          {workspace.focus ? "Return to focus" : "Start focus"}
                        </button>
                      </div>
                      <details className="next-reason">
                        <summary>
                          Why this step? <Icon name="down" size={12} />
                        </summary>
                        <p>{nextBlock.reason}</p>
                      </details>
                    </>
                  ) : (
                    <>
                      <h2>
                        {recommended.length
                          ? "A fresh plan starts here."
                          : "Start with one small thing."}
                      </h2>
                      <p className="muted">
                        {recommended.length
                          ? "Review your work dates and estimates, then build a new plan."
                          : "Add a task and turn it into a manageable next step."}
                      </p>
                      <button
                        className="primary-button"
                        onClick={() => openTask()}
                      >
                        <Icon name="plus" size={15} />
                        Add your first task
                      </button>
                    </>
                  )}
                </section>
                <section className="content-card home-task-card">
                  <div className="card-heading">
                    <h2>
                      On your list{" "}
                      <span className="count-pill">{recommended.length}</span>
                    </h2>
                    <button
                      className="link-button"
                      onClick={() => setPage("Tasks")}
                    >
                      View all
                      <Icon name="arrow" size={14} />
                    </button>
                  </div>
                  {taskList(recommended.slice(0, 3), false)}
                  {overdue > 0 && (
                    <button
                      className="overdue-link"
                      onClick={() => setPage("Deadlines")}
                    >
                      {overdue} overdue{" "}
                      {overdue === 1 ? "deadline" : "deadlines"} to review
                      <Icon name="arrow" size={13} />
                    </button>
                  )}
                </section>
              </div>
              <aside className="companion-column">
                {workspace.companionEnabled && (
                  <Moss
                    workspace={workspace}
                    busy={busy}
                    focusing={!!workspace.focus?.running}
                    onFeed={() =>
                      action(async () => {
                        setWorkspace(await api("/companion/feed", "POST"));
                        return true;
                      })
                    }
                  />
                )}
                <section className="progress-card">
                  <div className="card-heading">
                    <h2>Your progress</h2>
                    <Icon name="leaf" size={17} />
                  </div>
                  <div className="progress-numbers">
                    <strong>
                      {completedCount}
                      <small> / {tasks.length}</small>
                    </strong>
                    <span>tasks completed</span>
                  </div>
                  <div
                    className="progress-line"
                    role="progressbar"
                    aria-label="Tasks completed"
                    aria-valuemin={0}
                    aria-valuemax={tasks.length || 1}
                    aria-valuenow={completedCount}
                  >
                    <span
                      style={{
                        width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <div className="focus-stat">
                    <Icon name="focus" size={16} />
                    <strong>{focusedToday} min</strong>
                    <span>focused today</span>
                  </div>
                </section>
                <button
                  className="companion-help"
                  onClick={() => setChatOpen(true)}
                >
                  <span className="help-icon">
                    <Robot size={19} />
                  </span>
                  <span>
                    <strong>Need a hand?</strong>
                    <small>Ask StudyFlow for a next step.</small>
                  </span>
                  <Icon name="arrow" size={16} />
                </button>
              </aside>
            </div>
            {!tasks.length && (
              <section className="demo-invite">
                <p>Just exploring? Try a few example tasks.</p>
                <button
                  className="link-button"
                  disabled={busy}
                  onClick={() =>
                    action(async () => {
                      setTasks(await api("/demo-seed", "POST"));
                      setNotice("Three example tasks added.");
                    })
                  }
                >
                  Add demonstration tasks
                  <Icon name="arrow" size={14} />
                </button>
              </section>
            )}
          </>
        )}
        {page === "Tasks" && (
          <section className="page-card">
            <div className="card-heading">
              <h1>My tasks</h1>
              <button className="primary-button" onClick={() => openTask()}>
                + Add Task
              </button>
            </div>
            <div className="filter-bar">
              <label htmlFor="filter">Category</label>
              <select
                id="filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                {["All", ...categories].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div
              className="status-tabs"
              role="group"
              aria-label="Filter tasks by status"
            >
              {["Active", "Not Started", "In Progress", "Completed", "All"].map(
                (x) => (
                  <button
                    key={x}
                    aria-pressed={statusFilter === x}
                    className={statusFilter === x ? "selected" : ""}
                    onClick={() => setStatusFilter(x)}
                  >
                    {x}
                  </button>
                ),
              )}
            </div>
            <p className="small-print">
              Sorted by deadline, then priority. Your completed work stays in
              its own view.
            </p>
            {taskList(
              tasks
                .filter(
                  (t) =>
                    (filter === "All" || t.category === filter) &&
                    (statusFilter === "All" ||
                      (statusFilter === "Active" && t.status !== "Completed") ||
                      t.status === statusFilter),
                )
                .sort(
                  (a, b) =>
                    (a.due || "9999").localeCompare(b.due || "9999") ||
                    priorities[b.priority] - priorities[a.priority],
                ),
            )}
          </section>
        )}
        {page === "Deadlines" && (
          <section className="page-card">
            <h1>Upcoming deadlines</h1>
            <p className="muted">
              Unfinished responsibilities in deadline order. Priority breaks
              ties.
            </p>
            {taskList(recommended)}
          </section>
        )}
        {page === "Planner" && (
          <section className="page-card">
            <h1>Make a manageable plan</h1>
            <p className="muted">
              A plan for your time and energy. Your real deadlines stay intact.
            </p>
            <form
              className="filter-bar planner-controls"
              onSubmit={(e) => {
                e.preventDefault();
                action(() => buildPlan());
              }}
            >
              <label htmlFor="budget">Available minutes</label>
              <input
                id="budget"
                type="number"
                min="5"
                max="720"
                required
                value={minutes}
                onChange={(e) => {
                  setMinutes(e.target.value);
                  setPlanNeedsUpdate(true);
                }}
              />
              <EnergyChoice
                value={energy}
                onChange={(value) => {
                  setEnergy(value);
                  setPlanNeedsUpdate(true);
                }}
              />
              <button className="primary-button" disabled={busy}>
                {plan ? "Rebuild my plan" : "Build my plan"}
              </button>
            </form>
            {workspace.focus && (
              <p className="gentle-note">
                You have a saved focus session.{" "}
                <button
                  className="link-button"
                  onClick={() => setPage("Study Tools")}
                >
                  Return to focus →
                </button>
              </p>
            )}
            {planNeedsUpdate && plan && (
              <p className="gentle-note">
                Your tasks or preferences changed. Your existing plan is
                preserved; rebuild when you’re ready.
              </p>
            )}
            {plan ? (
              <>
                <div className="card-heading">
                  <h2>Your saved plan</h2>
                  <span className="task-badge">
                    {plan.energy} energy ·{" "}
                    {plan.createdDate === today
                      ? "Today"
                      : `From ${plan.createdDate}`}
                  </span>
                </div>
                {plan.createdDate !== today && (
                  <p className="gentle-note">
                    This plan is from an earlier day. Rebuild to include
                    unfinished work and today’s deadlines.
                  </p>
                )}
                {!plan.blocks.length && (
                  <p>
                    No unfinished tasks in this plan. Rebuild to include new
                    work.
                  </p>
                )}
                {plan.blocks.map((b, i) => (
                  <article className="plan-block" key={b.task.id}>
                    <div className="block-number">{i + 1}</div>
                    <div className="block-copy">
                      <span className="eyebrow">
                        {b.minutes} minutes
                        {b.partial ? " · first work block" : ""}
                      </span>
                      <h3>{b.task.title}</h3>
                      <p>{b.nextStep}</p>
                      <p className="plan-reason">Why this fits: {b.reason}</p>
                      <small>
                        {b.remainingAfter} estimated minutes remain after this
                        block.
                      </small>
                      <div className="task-actions">
                        <button
                          className="primary-button"
                          disabled={busy || !!workspace.focus}
                          onClick={() =>
                            action(() => startTask(b.task.id, b.minutes))
                          }
                        >
                          Start task
                        </button>
                        <button
                          className="link-button"
                          onClick={() => openTask(b.task)}
                        >
                          Review steps
                        </button>
                        {i > 0 && (
                          <button
                            className="link-button"
                            disabled={busy}
                            onClick={() =>
                              action(async () => {
                                const blocks = [...plan.blocks];
                                [blocks[i - 1], blocks[i]] = [
                                  blocks[i],
                                  blocks[i - 1],
                                ];
                                const saved = {
                                  budget: plan.budget,
                                  energy: plan.energy,
                                  createdDate: plan.createdDate,
                                  blocks: blocks.map((x) => ({
                                    taskId: x.task.id,
                                    minutes: x.allocation ?? x.minutes,
                                    workedAtPlan: x.workedAtPlan || 0,
                                    reason: x.reason,
                                  })),
                                };
                                await api("/workspace", "PUT", { plan: saved });
                                setPlan(hydratePlan(saved, tasks));
                              })
                            }
                          >
                            Move earlier
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
                {plan.deferred.length > 0 && (
                  <details className="deferred-work">
                    <summary>
                      Work not scheduled ({plan.deferred.length})
                    </summary>
                    {plan.deferred.map((t) => (
                      <div key={t.id}>
                        <strong>{t.title}</strong>
                        <small>
                          {t.workDate && t.workDate > today
                            ? `Planned for ${prettyDate(t.workDate)}; deadline ${prettyDate(t.due)} is unchanged.`
                            : remainingMinutes(t) === 0
                              ? "Estimate reached: review completion or update the estimate."
                              : "Outside this starting plan; rebuild with more time or a different energy level."}
                        </small>
                        <button
                          className="link-button"
                          onClick={() => openTask(t)}
                        >
                          Review task
                        </button>
                      </div>
                    ))}
                  </details>
                )}
                <div className="plan-summary">
                  <strong>
                    {plan.remaining} minutes unallocated ·{" "}
                    {plan.usedBudget || 0} minutes already focused in this plan
                  </strong>
                  <span>
                    {plan.outsideMinutes} estimated minutes of unfinished work
                    outside these blocks · {plan.deferred.length} tasks not
                    scheduled.
                  </span>
                  <small>
                    One starting block per task. Breaks are extra. Estimates are
                    reduced only by saved focus time; checklists don’t guess
                    time spent.
                  </small>
                </div>
              </>
            ) : (
              <p className="empty-state">
                Choose your time and energy to build your first plan.
              </p>
            )}
          </section>
        )}
        {page === "Study Tools" && (
          <Focus
            workspace={workspace}
            tasks={tasks}
            busy={busy}
            onStart={(id, n) => action(() => startTask(id, n))}
            onAction={(type) => action(() => focusAction(type))}
          />
        )}
        {page === "Settings" && (
          <section className="page-card">
            <h1>Preferences</h1>
            <label className="step companion-toggle">
              <input
                type="checkbox"
                checked={workspace.companionEnabled}
                disabled={busy}
                onChange={(e) =>
                  action(async () =>
                    setWorkspace(
                      await api("/workspace", "PUT", {
                        companionEnabled: e.target.checked,
                      }),
                    ),
                  )
                }
              />
              Show Moss and rewards in my workspace
            </label>
            <form
              className="settings-form"
              onSubmit={(e) => {
                e.preventDefault();
                action(async () => {
                  await api("/preferences", "PUT", prefs);
                  await checkReminders();
                  setNotice("Preferences saved.");
                });
              }}
            >
              <label>
                Greeting name
                <input
                  maxLength={80}
                  value={prefs.name}
                  onChange={(e) => setPrefs({ ...prefs, name: e.target.value })}
                />
              </label>
              <label>
                Reminder intensity
                <select
                  value={prefs.intensity}
                  onChange={(e) =>
                    setPrefs({ ...prefs, intensity: e.target.value })
                  }
                >
                  {["Off", "Low", "Medium", "High"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <p className="muted">
                Low: due within 1 day, at most once per 24 hours. Medium: within
                3 days, every 8 hours. High: within 7 days, every 2 hours.
                Overdue tasks qualify at every intensity except Off. Reminders
                appear inside the app while it is open.
              </p>
              <button className="primary-button" disabled={busy}>
                Save preferences
              </button>
            </form>
            <hr />
            <h2>Bring over your earlier tasks</h2>
            <p className="muted">
              If this browser has tasks from the earlier prototype, import them
              once into this account. The original browser copy stays intact.
            </p>
            <button
              className="secondary-button"
              disabled={busy}
              onClick={() =>
                action(async () => {
                  let old;
                  try {
                    old = JSON.parse(
                      localStorage.getItem("planner-tasks") || "[]",
                    );
                  } catch {
                    throw new Error(
                      "The earlier browser data could not be read.",
                    );
                  }
                  if (!Array.isArray(old) || !old.length)
                    throw new Error("No earlier tasks found in this browser.");
                  if (
                    !window.confirm(
                      "Import earlier tasks? Importing again will create duplicates.",
                    )
                  )
                    return;
                  let count = 0;
                  for (const t of old) {
                    await api("/tasks", "POST", {
                      ...emptyForm,
                      ...t,
                      duration: Number(t.duration) || 30,
                    });
                    count++;
                  }
                  await load();
                  setNotice(`${count} earlier tasks imported.`);
                })
              }
            >
              Import earlier tasks
            </button>
          </section>
        )}
      </main>
      <div className="assistant-area">
        {chatOpen && (
          <section className="chat-panel" aria-label="StudyFlow assistant chat">
            <div className="chat-header">
              <div className="chat-identity">
                <Robot size={28} />
                <div>
                  <strong>StudyFlow Assistant</strong>
                  <small>Planning with simple rules</small>
                </div>
              </div>
              <button
                className="close-chat"
                aria-label="Close chat"
                onClick={() => setChatOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="chat-messages" role="log">
              {messages.map((m, i) => (
                <p key={i} className={`chat-bubble ${m.role}`}>
                  {m.text}
                </p>
              ))}
              <div ref={chatEnd} />
            </div>
            <div className="assistant-actions">
              <button
                className="secondary-button"
                onClick={() => {
                  setChatOpen(false);
                  setPage("Planner");
                }}
              >
                Adjust my time and energy
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  setChatOpen(false);
                  setPage("Tasks");
                }}
              >
                Choose a task to break down
              </button>
            </div>
            <div className="chat-suggestions">
              {["What is due next?", "Help me plan", "I feel overwhelmed"].map(
                (s) => (
                  <button key={s} onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ),
              )}
            </div>
            <form
              className="chat-input"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
            >
              <input
                aria-label="Ask StudyFlow"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask StudyFlow…"
              />
              <button aria-label="Send message">➤</button>
            </form>
          </section>
        )}
        <button
          className="robot-button"
          aria-label={chatOpen ? "Close assistant" : "Open assistant"}
          aria-expanded={chatOpen}
          onClick={() => setChatOpen(!chatOpen)}
        >
          <Robot />
        </button>
      </div>
      {tourOpen && <QuickTour onClose={() => setTourOpen(false)} />}
      {showForm && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowForm(false);
          }}
        >
          <form
            ref={dialogRef}
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-dialog-title"
            onSubmit={submitTask}
          >
            <div className="card-heading">
              <h2 id="task-dialog-title">
                {editing ? "Edit task" : "Add a task"}
              </h2>
              <button
                type="button"
                aria-label="Close task form"
                className="link-button"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <label>
              Task name
              <input
                required
                maxLength={200}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                maxLength={5000}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Due date
              <input
                type="date"
                value={form.due}
                onChange={(e) => setForm({ ...form, due: e.target.value })}
              />
            </label>
            <label>
              Planned work date (does not change deadline)
              <input
                type="date"
                value={form.workDate}
                onChange={(e) => setForm({ ...form, workDate: e.target.value })}
              />
            </label>
            <label>
              Task effort
              <select
                value={form.energy}
                onChange={(e) => setForm({ ...form, energy: e.target.value })}
              >
                {["Low", "Medium", "High"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Estimated minutes (total)
              <input
                type="number"
                min="1"
                max="1440"
                required
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
              />
            </label>
            <label>
              Priority
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {Object.keys(priorities).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <h3 className="editor-section-title">Small steps</h3>
            <p className="muted">
              Suggestions use title and description keywords, not generative AI.
              Edit them to fit your task. Existing steps and progress are kept.
            </p>
            <button
              type="button"
              className="secondary-button"
              disabled={!form.title.trim()}
              onClick={() =>
                setForm({
                  ...form,
                  subtasks: [
                    ...form.subtasks,
                    ...breakdown(form)
                      .filter(
                        (title) =>
                          !form.subtasks.some((x) => x.title === title),
                      )
                      .map((title) => ({
                        id: crypto.randomUUID(),
                        title,
                        done: false,
                      })),
                  ].slice(0, 30),
                })
              }
            >
              Suggest steps
            </button>
            <button
              type="button"
              className="link-button"
              disabled={form.subtasks.length >= 30}
              onClick={() =>
                setForm({
                  ...form,
                  subtasks: [
                    ...form.subtasks,
                    { id: crypto.randomUUID(), title: "", done: false },
                  ],
                })
              }
            >
              + Add my own step
            </button>
            {form.subtasks.map((s, i) => (
              <div
                className={`step-editor ${s.done ? "step-done" : ""}`}
                key={s.id || i}
              >
                {s.done && <span className="task-badge">Done</span>}
                <input
                  aria-label={`Step ${i + 1}`}
                  required
                  maxLength={200}
                  value={s.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      subtasks: form.subtasks.map((x, j) =>
                        j === i ? { ...x, title: e.target.value } : x,
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  aria-label={`Remove step ${i + 1}`}
                  className="link-button"
                  onClick={() =>
                    setForm({
                      ...form,
                      subtasks: form.subtasks.filter((_, j) => i !== j),
                    })
                  }
                >
                  ×
                </button>
              </div>
            ))}
            {editing && (
              <label className="step">
                <input
                  type="checkbox"
                  checked={!!form.reminderMuted}
                  onChange={(e) =>
                    setForm({ ...form, reminderMuted: e.target.checked })
                  }
                />
                Mute reminders for this task
              </label>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button className="primary-button" disabled={busy}>
                {busy ? "Saving…" : "Save Task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
