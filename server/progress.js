import { randomUUID } from "node:crypto";
import { db, listTasks } from "./db.js";

// Additive migration: existing accounts and task records stay in place.
db.exec(`CREATE TABLE IF NOT EXISTS workspaces (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS rewards (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, source TEXT NOT NULL, created TEXT NOT NULL, PRIMARY KEY(user_id,source));`);
for (const row of db.prepare("SELECT id,data FROM tasks").all()) {
  const task = JSON.parse(row.data);
  if (task.subtasks?.some((s) => !s.id)) {
    task.subtasks = task.subtasks.map((s) => ({
      ...s,
      id: s.id || randomUUID(),
    }));
    db.prepare("UPDATE tasks SET data=? WHERE id=?").run(
      JSON.stringify(task),
      row.id,
    );
  }
}
export function workspaceFor(id) {
  const saved = JSON.parse(
    db.prepare("SELECT data FROM workspaces WHERE user_id=?").get(id)?.data ||
      "{}",
  );
  return {
    snacks: 0,
    fed: 0,
    energy: "Medium",
    minutes: 90,
    plan: null,
    companionEnabled: true,
    focus: null,
    sessions: [],
    ...saved,
  };
}
export function saveWorkspace(id, state) {
  db.prepare(
    "INSERT INTO workspaces VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data",
  ).run(id, JSON.stringify(state));
  return state;
}
export function award(id, source) {
  const inserted = db
    .prepare("INSERT OR IGNORE INTO rewards VALUES(?,?,?)")
    .run(id, source, new Date().toISOString());
  if (inserted.changes) {
    const w = workspaceFor(id);
    w.snacks++;
    saveWorkspace(id, w);
  }
}
export function rewardTask(id, old, task) {
  for (const step of task.subtasks || []) {
    if (step.done && !old?.subtasks?.find((s) => s.id === step.id)?.done)
      award(id, `step:${task.id}:${step.id}`);
  }
  if (task.status === "Completed" && old?.status !== "Completed")
    award(id, `task:${task.id}`);
}
function focusElapsed(f) {
  return (
    (f.elapsed || 0) + (f.running ? Math.max(0, Date.now() - f.startedAt) : 0)
  );
}
export function mountProgress(app, auth) {
  app.get("/api/workspace", auth, (req, res) =>
    res.json({ data: workspaceFor(req.user.id) }),
  );
  app.put("/api/workspace", auth, (req, res) => {
    const patch = req.body;
    if (
      (patch.energy !== undefined &&
        !["Low", "Medium", "High"].includes(patch.energy)) ||
      (patch.minutes !== undefined &&
        (!Number.isInteger(Number(patch.minutes)) ||
          Number(patch.minutes) < 5 ||
          Number(patch.minutes) > 720)) ||
      (patch.plan !== undefined &&
        patch.plan !== null &&
        (!Array.isArray(patch.plan.blocks) || patch.plan.blocks.length > 500))
    )
      return res.status(400).json({ error: "Invalid planning preferences" });
    const w = workspaceFor(req.user.id);
    for (const key of ["energy", "minutes", "plan", "companionEnabled"])
      if (Object.hasOwn(patch, key)) w[key] = patch[key];
    if (typeof w.companionEnabled !== "boolean")
      return res.status(400).json({ error: "Invalid companion preference" });
    // Store references only: never persist task descriptions from a different account.
    if (w.plan) {
      const owned = new Set(listTasks(req.user.id).map((t) => t.id));
      if (!Object.hasOwn(patch, "plan"))
        w.plan.blocks = w.plan.blocks.filter((b) => owned.has(b.taskId));
      if (
        w.plan.blocks.some(
          (b) =>
            !owned.has(b?.taskId) ||
            !Number.isInteger(b.minutes) ||
            b.minutes < 1 ||
            b.minutes > 720,
        )
      )
        return res.status(400).json({ error: "Invalid plan blocks" });
      w.plan = {
        budget: Math.max(
          5,
          Math.min(720, Number(w.plan.budget) || Number(w.minutes) || 90),
        ),
        energy: ["Low", "Medium", "High"].includes(w.plan.energy)
          ? w.plan.energy
          : w.energy,
        createdDate: /^\d{4}-\d{2}-\d{2}$/.test(w.plan.createdDate)
          ? w.plan.createdDate
          : new Date().toISOString().slice(0, 10),
        blocks: w.plan.blocks.map((b) => ({
          taskId: b.taskId,
          minutes: b.minutes,
          workedAtPlan: Math.max(0, Number(b.workedAtPlan) || 0),
          reason: String(b.reason || "").slice(0, 500),
        })),
      };
    }
    res.json({ data: saveWorkspace(req.user.id, w) });
  });
  app.post("/api/companion/feed", auth, (req, res) => {
    const w = workspaceFor(req.user.id);
    if (w.snacks < 1)
      return res
        .status(409)
        .json({ error: "Complete a small step to earn your first snack." });
    w.snacks--;
    w.fed++;
    res.json({ data: saveWorkspace(req.user.id, w) });
  });
  app.post("/api/focus/start", auth, (req, res) => {
    const { taskId, minutes } = req.body;
    if (!Number.isInteger(Number(minutes)) || minutes < 1 || minutes > 120)
      return res.status(400).json({ error: "Choose 1–120 focus minutes" });
    const task = listTasks(req.user.id).find(
      (t) => t.id === taskId && t.status !== "Completed",
    );
    if (!task)
      return res.status(404).json({ error: "Choose an unfinished task" });
    const w = workspaceFor(req.user.id);
    if (w.focus)
      return res
        .status(409)
        .json({ error: "Save or discard your current focus session first." });
    w.focus = {
      id: randomUUID(),
      taskId,
      minutes: Number(minutes),
      elapsed: 0,
      startedAt: Date.now(),
      running: true,
    };
    task.status = "In Progress";
    db.prepare("UPDATE tasks SET data=? WHERE id=? AND user_id=?").run(
      JSON.stringify(task),
      task.id,
      req.user.id,
    );
    res.json({ data: saveWorkspace(req.user.id, w) });
  });
  app.post("/api/focus/:action", auth, (req, res) => {
    const w = workspaceFor(req.user.id),
      f = w.focus;
    if (!f) return res.status(409).json({ error: "No active focus session" });
    const action = req.params.action;
    if (!["pause", "resume", "finish", "discard"].includes(action))
      return res.status(400).json({ error: "Unknown focus action" });
    f.elapsed = Math.min(f.minutes * 60000, focusElapsed(f));
    f.startedAt = Date.now();
    if (action === "pause" || action === "resume") {
      f.running = action === "resume";
      return res.json({ data: saveWorkspace(req.user.id, w) });
    }
    w.focus = null;
    if (action === "finish") {
      const spent = Math.floor(f.elapsed / 60000);
      const task = listTasks(req.user.id).find((t) => t.id === f.taskId);
      if (task && spent > 0) {
        task.workedMinutes = (task.workedMinutes || 0) + spent;
        db.prepare("UPDATE tasks SET data=? WHERE id=? AND user_id=?").run(
          JSON.stringify(task),
          task.id,
          req.user.id,
        );
      }
      w.sessions = [
        {
          id: f.id,
          taskId: f.taskId,
          title: task?.title || "Deleted task",
          minutes: spent,
          created: new Date().toISOString(),
        },
        ...w.sessions,
      ].slice(0, 100);
      saveWorkspace(req.user.id, w);
      if (spent >= 1) award(req.user.id, `focus:${f.id}`);
      return res.json({ data: workspaceFor(req.user.id) });
    }
    res.json({ data: saveWorkspace(req.user.id, w) });
  });
}
