import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import { resolve } from "node:path";
import { db, listTasks } from "./db.js";
import { mountProgress, rewardTask } from "./progress.js";
import {
  categories,
  statuses,
  priorities,
  todayString,
  reminderFor,
} from "../src/logic.js";
export const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests":
          process.env.NODE_ENV === "production" ? [] : null,
      },
    },
  }),
);
app.use((req, res, next) => {
  if (req.path.startsWith("/api")) res.set("Cache-Control", "no-store");
  const origin = req.headers.origin;
  if (
    origin &&
    origin !== `${req.protocol}://${req.get("host")}` &&
    !(
      process.env.NODE_ENV !== "production" &&
      ["http://localhost:5173", "http://127.0.0.1:5173"].includes(origin)
    )
  )
    return res.status(403).json({ error: "Origin not allowed" });
  next();
});
app.use(express.json({ limit: "100kb" }));
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
const hash = (t) => createHash("sha256").update(t).digest("hex");
function session(req, res, user) {
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
    hash(token),
    user.id,
    Date.now() + 86400000,
  );
  res.cookie("studyflow_session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 86400000,
    path: "/",
  });
  return { id: user.id, name: user.name, email: user.email };
}
function auth(req, res, next) {
  const token = req.headers.cookie
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith("studyflow_session="))
    ?.split("=")[1];
  const user =
    token &&
    db
      .prepare(
        "SELECT users.id,users.name,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE token_hash=? AND expires>?",
      )
      .get(hash(token), Date.now());
  if (!user) return res.status(401).json({ error: "Please sign in" });
  req.user = user;
  next();
}
function event(userId, taskId, action) {
  db.prepare("INSERT INTO interactions VALUES(?,?,?,?,?)").run(
    randomUUID(),
    userId,
    taskId,
    action,
    new Date().toISOString(),
  );
}
app.post("/api/register", authLimiter, async (req, res, next) => {
  try {
    const { email, name, password } = req.body;
    if (
      typeof email !== "string" ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 80 ||
      typeof password !== "string" ||
      password.length < 10 ||
      password.length > 72
    )
      return res.status(400).json({
        error: "Enter a name, valid email, and password of 10–72 characters.",
      });
    if (
      db.prepare("SELECT id FROM users WHERE email=?").get(email.toLowerCase())
    )
      return res
        .status(409)
        .json({ error: "Account already exists. Please sign in." });
    const user = {
      id: randomUUID(),
      email: email.toLowerCase(),
      name: name.trim(),
    };
    db.prepare("INSERT INTO users VALUES(?,?,?,?)").run(
      user.id,
      user.email,
      user.name,
      await bcrypt.hash(password, 12),
    );
    res.status(201).json({ data: session(req, res, user) });
  } catch (e) {
    next(e);
  }
});
app.post("/api/login", authLimiter, async (req, res, next) => {
  try {
    const user =
      typeof req.body.email === "string" &&
      db
        .prepare("SELECT * FROM users WHERE email=?")
        .get(req.body.email.toLowerCase());
    if (
      !user ||
      typeof req.body.password !== "string" ||
      !(await bcrypt.compare(req.body.password, user.password_hash))
    )
      return res.status(401).json({ error: "Email or password is incorrect" });
    res.json({ data: session(req, res, user) });
  } catch (e) {
    next(e);
  }
});
app.post("/api/logout", auth, (req, res) => {
  const token = req.headers.cookie
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith("studyflow_session="))
    ?.split("=")[1];
  db.prepare("DELETE FROM sessions WHERE token_hash=?").run(hash(token));
  res.clearCookie("studyflow_session", { path: "/" });
  res.json({ data: true });
});
app.get("/api/me", auth, (req, res) => res.json({ data: req.user }));
app.get("/api/tasks", auth, (req, res) =>
  res.json({ data: listTasks(req.user.id) }),
);
function validateTask(t) {
  return (
    typeof t.title === "string" &&
    t.title.trim().length > 0 &&
    t.title.length <= 200 &&
    categories.includes(t.category) &&
    Object.hasOwn(priorities, t.priority) &&
    statuses.includes(t.status) &&
    Number.isInteger(Number(t.duration)) &&
    Number(t.duration) > 0 &&
    Number(t.duration) <= 1440 &&
    ["Low", "Medium", "High"].includes(t.energy) &&
    typeof t.workDate === "string" &&
    (!t.workDate ||
      (/^\d{4}-\d{2}-\d{2}$/.test(t.workDate) &&
        !isNaN(Date.parse(t.workDate)) &&
        new Date(t.workDate).toISOString().slice(0, 10) === t.workDate)) &&
    typeof t.description === "string" &&
    t.description.length <= 5000 &&
    typeof t.due === "string" &&
    (!t.due ||
      (/^\d{4}-\d{2}-\d{2}$/.test(t.due) &&
        !isNaN(new Date(t.due).valueOf()) &&
        new Date(t.due).toISOString().slice(0, 10) === t.due)) &&
    (!t.subtasks ||
      (Array.isArray(t.subtasks) &&
        t.subtasks.length <= 30 &&
        new Set(t.subtasks.map((s) => s?.id)).size === t.subtasks.length &&
        t.subtasks.every(
          (s) =>
            s &&
            typeof s.id === "string" &&
            s.id.length <= 100 &&
            typeof s.title === "string" &&
            s.title.trim().length > 0 &&
            s.title.length <= 200 &&
            typeof s.done === "boolean",
        )))
  );
}
function taskFields(body) {
  return {
    title: typeof body.title === "string" ? body.title.trim() : "",
    category: body.category,
    priority: body.priority,
    status: body.status || "Not Started",
    due: body.due || "",
    duration: Number(body.duration ?? 30),
    energy: body.energy || "Medium",
    workDate: body.workDate || "",
    description: body.description || "",
    subtasks: Array.isArray(body.subtasks)
      ? body.subtasks.map((s) =>
          s && typeof s === "object"
            ? { id: s.id || randomUUID(), title: s.title, done: s.done }
            : s,
        )
      : body.subtasks || [],
  };
}
app.post("/api/tasks", auth, (req, res) => {
  const task = { ...taskFields(req.body), id: randomUUID(), postponements: 0 };
  if (!validateTask(task))
    return res.status(400).json({
      error:
        "Check task title, category, date, priority and duration (1–1440 minutes).",
    });
  db.prepare("INSERT INTO tasks VALUES(?,?,?,?)").run(
    task.id,
    req.user.id,
    task.title,
    JSON.stringify(task),
  );
  rewardTask(req.user.id, null, task);
  event(req.user.id, task.id, "created");
  res.status(201).json({ data: task });
});
app.patch("/api/tasks/:id", auth, (req, res) => {
  const row = db
    .prepare("SELECT data FROM tasks WHERE id=? AND user_id=?")
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ error: "Task not found" });
  const old = JSON.parse(row.data);
  const allowed = taskFields({ ...old, ...req.body });
  const task = { ...old, ...allowed };
  const changedSteps = Object.hasOwn(req.body, "subtasks");
  if (
    changedSteps &&
    Array.isArray(task.subtasks) &&
    task.subtasks.some((s) => s?.done) &&
    task.status === "Not Started"
  )
    task.status = "In Progress";
  if (
    changedSteps &&
    old.status === "Completed" &&
    Array.isArray(task.subtasks) &&
    task.subtasks.some((s) => !s?.done) &&
    !Object.hasOwn(req.body, "status")
  )
    task.status = "In Progress";
  if (!validateTask(task))
    return res.status(400).json({ error: "Invalid task fields" });
  if (task.workDate !== old.workDate && task.workDate)
    task.postponements = (old.postponements || 0) + 1;
  if (task.due !== old.due) {
    task.postponements =
      (old.postponements || 0) + (old.due && task.due > old.due ? 1 : 0);
    task.lastReminderAt = null;
    task.snoozedUntil = null;
  }
  if (typeof req.body.reminderMuted === "boolean")
    task.reminderMuted = req.body.reminderMuted;
  if (Object.hasOwn(req.body, "snoozedUntil")) {
    if (
      req.body.snoozedUntil !== null &&
      (typeof req.body.snoozedUntil !== "string" ||
        isNaN(Date.parse(req.body.snoozedUntil)))
    )
      return res.status(400).json({ error: "Invalid snooze date" });
    task.snoozedUntil = req.body.snoozedUntil;
  }
  db.prepare("UPDATE tasks SET title=?,data=? WHERE id=? AND user_id=?").run(
    task.title,
    JSON.stringify(task),
    task.id,
    req.user.id,
  );
  rewardTask(req.user.id, old, task);
  event(
    req.user.id,
    task.id,
    task.workDate !== old.workDate
      ? "work_rescheduled"
      : task.due !== old.due
        ? "deadline_changed"
        : "updated",
  );
  res.json({ data: task });
});
app.delete("/api/tasks/:id", auth, (req, res) => {
  const r = db
    .prepare("DELETE FROM tasks WHERE id=? AND user_id=?")
    .run(req.params.id, req.user.id);
  if (!r.changes) return res.status(404).json({ error: "Task not found" });
  event(req.user.id, req.params.id, "deleted");
  res.json({ data: true });
});
const prefsFor = (id) =>
  JSON.parse(
    db.prepare("SELECT data FROM preferences WHERE user_id=?").get(id)?.data ||
      '{"intensity":"Medium","name":""}',
  );
app.get("/api/preferences", auth, (req, res) =>
  res.json({ data: prefsFor(req.user.id) }),
);
app.put("/api/preferences", auth, (req, res) => {
  if (
    !["Off", "Low", "Medium", "High"].includes(req.body.intensity) ||
    typeof req.body.name !== "string" ||
    req.body.name.length > 80
  )
    return res.status(400).json({ error: "Invalid preferences" });
  const p = { intensity: req.body.intensity, name: req.body.name };
  db.prepare(
    "INSERT INTO preferences VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data",
  ).run(req.user.id, JSON.stringify(p));
  res.json({ data: p });
});
app.post("/api/reminders/check", auth, (req, res) => {
  const prefs = prefsFor(req.user.id),
    now = new Date();
  const reminders = [];
  for (const t of listTasks(req.user.id)) {
    const r = reminderFor(t, prefs, now);
    if (r) {
      reminders.push(r);
      t.lastReminderAt = now.toISOString();
      db.prepare("UPDATE tasks SET data=? WHERE id=? AND user_id=?").run(
        JSON.stringify(t),
        t.id,
        req.user.id,
      );
      event(req.user.id, t.id, "reminder_shown");
    }
  }
  res.json({ data: reminders });
});
// Current visible nudges survive reload without resetting the delivery cooldown.
app.get("/api/reminders/current", auth, (req, res) => {
  const prefs = prefsFor(req.user.id);
  res.json({
    data: listTasks(req.user.id)
      .map((t) =>
        reminderFor({ ...t, lastReminderAt: null }, prefs, new Date()),
      )
      .filter(Boolean),
  });
});
app.post("/api/reminders/:id/dismiss", auth, (req, res) => {
  const row = db
    .prepare("SELECT data FROM tasks WHERE id=? AND user_id=?")
    .get(req.params.id, req.user.id);
  if (!row) return res.status(404).json({ error: "Task not found" });
  const t = JSON.parse(row.data);
  const hours =
    { Low: 24, Medium: 8, High: 2 }[prefsFor(req.user.id).intensity] || 8;
  t.snoozedUntil = new Date(Date.now() + hours * 3600000).toISOString();
  db.prepare("UPDATE tasks SET data=? WHERE id=? AND user_id=?").run(
    JSON.stringify(t),
    t.id,
    req.user.id,
  );
  event(req.user.id, t.id, "reminder_dismissed");
  res.json({ data: t });
});
app.get("/api/interactions", auth, (req, res) =>
  res.json({
    data: db
      .prepare(
        "SELECT task_id,action,created FROM interactions WHERE user_id=? ORDER BY created DESC LIMIT 50",
      )
      .all(req.user.id),
  }),
);
app.post("/api/demo-seed", auth, (req, res) => {
  if (listTasks(req.user.id).length)
    return res
      .status(409)
      .json({ error: "Demo data can only be added to an empty account" });
  for (const [title, duration, priority] of [
    ["Prepare CS 360 presentation", 45, "High"],
    ["Review algorithms notes", 30, "Medium"],
    ["Organize study desk", 15, "Low"],
  ]) {
    const t = {
      id: randomUUID(),
      title,
      description: "Synthetic demonstration task",
      duration,
      priority,
      category: "School",
      due: todayString(),
      status: "Not Started",
      subtasks: [],
      postponements: 0,
    };
    db.prepare("INSERT INTO tasks VALUES(?,?,?,?)").run(
      t.id,
      req.user.id,
      t.title,
      JSON.stringify(t),
    );
  }
  res.status(201).json({ data: listTasks(req.user.id) });
});
mountProgress(app, auth);
app.use("/api", (req, res) =>
  res.status(404).json({ error: "Endpoint not found" }),
);
app.get("/robots.txt", (req, res) => {
  const root = process.env.PUBLIC_URL;
  res
    .type("text/plain")
    .send(
      `User-agent: *\nDisallow: /api/\n\nUser-agent: GPTBot\nUser-agent: ClaudeBot\nUser-agent: Google-Extended\nDisallow: /\n\nUser-agent: OAI-SearchBot\nUser-agent: PerplexityBot\nDisallow: /api/\n${root && /^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(root) ? `Sitemap: ${root}/sitemap.xml\n` : ""}`,
    );
});
app.get("/sitemap.xml", (req, res) => {
  const root = process.env.PUBLIC_URL;
  if (!root || !/^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(root))
    return res
      .status(503)
      .type("text/plain")
      .send("Configure PUBLIC_URL after HTTPS deployment.");
  res
    .type("application/xml")
    .send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${root}/about.html</loc></url></urlset>`,
    );
});
app.get("/help", (req, res) => res.redirect(301, "/growth-help.html"));
app.use(express.static(resolve("dist")));
app.get("/{*path}", (req, res) => {
  res.set("X-Robots-Tag", "noindex, follow");
  res.sendFile(resolve("dist/index.html"));
});
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Request failed:", err.code || err.name);
  res.status(err.status === 400 ? 400 : 500).json({
    error:
      err.status === 400
        ? "Invalid JSON request"
        : "Something went wrong. Please try again.",
  });
});
