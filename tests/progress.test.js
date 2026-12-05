import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const folder = mkdtempSync(join(tmpdir(), "moss-test-"));
process.env.DB_PATH = join(folder, "progress.sqlite");
const { app } = await import("../server/app.js");
const { db } = await import("../server/db.js");
const server = app.listen(0);
await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}/api`;
after(async () => {
  await new Promise((r) => server.close(r));
  db.close();
  rmSync(folder, { recursive: true, force: true });
});
async function req(path, method = "GET", body, cookie) {
  const r = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { "content-type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return {
    status: r.status,
    data: (await r.json()).data,
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
}
const a = await req("/register", "POST", {
  name: "Moss A",
  email: "moss-a@example.test",
  password: "Moss-test-123!",
});
const b = await req("/register", "POST", {
  name: "Moss B",
  email: "moss-b@example.test",
  password: "Moss-test-123!",
});
const own = (p, m = "GET", body) => req(p, m, body, a.cookie);
const task = (
  await own("/tasks", "POST", {
    title: "Build a chess game",
    category: "School",
    priority: "High",
    duration: 45,
    due: "2026-12-10",
    subtasks: [
      { id: "board", title: "Draw the board", done: false },
      { id: "moves", title: "Implement a legal move", done: false },
    ],
  })
).data;
test("step progress starts task; rewards are once per step across uncheck/recheck, editing and feed", async () => {
  let changed = await own(`/tasks/${task.id}`, "PATCH", {
    subtasks: task.subtasks.map((s, i) => ({ ...s, done: i === 0 })),
  });
  assert.equal(changed.data.status, "In Progress");
  assert.equal((await own("/workspace")).data.snacks, 1);
  await own(`/tasks/${task.id}`, "PATCH", { subtasks: task.subtasks });
  await own(`/tasks/${task.id}`, "PATCH", {
    subtasks: task.subtasks.map((s, i) => ({ ...s, done: i === 0 })),
  });
  assert.equal((await own("/workspace")).data.snacks, 1);
  const fed = await own("/companion/feed", "POST", {});
  assert.equal(fed.data.fed, 1);
  assert.equal(fed.data.snacks, 0);
  assert.equal((await own("/companion/feed", "POST", {})).status, 409);
  assert.equal((await req("/workspace", "GET", null, b.cookie)).data.fed, 0);
});
test("work date changes preserve deadline, saved plan and state are private and durable", async () => {
  const plan = {
    budget: 15,
    energy: "Low",
    createdDate: "2026-12-01",
    blocks: [
      {
        taskId: task.id,
        minutes: 10,
        workedAtPlan: 0,
        reason: "Due Dec 10; low energy.",
      },
    ],
  };
  assert.equal(
    (await own("/workspace", "PUT", { minutes: 15, energy: "Low", plan }))
      .status,
    200,
  );
  const shifted = await own(`/tasks/${task.id}`, "PATCH", {
    workDate: "2026-12-02",
  });
  assert.equal(shifted.data.due, "2026-12-10");
  assert.equal((await own("/workspace")).data.plan.blocks[0].taskId, task.id);
  assert.equal(
    (await req("/workspace", "PUT", { plan }, b.cookie)).status,
    400,
  );
  assert.equal((await own("/workspace", "PUT", { minutes: 0 })).status, 400);
  assert.equal(
    (await own("/workspace", "PUT", { snacks: 999 })).data.snacks,
    0,
  );
});
test("focus is bound to owned task, survives reload, records elapsed time once and protects plan", async () => {
  assert.equal(
    (
      await req(
        "/focus/start",
        "POST",
        { taskId: task.id, minutes: 5 },
        b.cookie,
      )
    ).status,
    404,
  );
  const begun = await own("/focus/start", "POST", {
    taskId: task.id,
    minutes: 5,
  });
  assert.equal(begun.status, 200);
  assert.equal(
    (await own("/focus/start", "POST", { taskId: task.id, minutes: 5 })).status,
    409,
  );
  let w = (await own("/workspace")).data;
  assert.equal(w.focus.taskId, task.id);
  assert.ok(w.plan);
  // Advance the persisted clock instead of slowing the suite with a real wait.
  const userId = db
    .prepare("SELECT id FROM users WHERE email=?")
    .get("moss-a@example.test").id;
  w.focus.startedAt = Date.now() - 125000;
  db.prepare("UPDATE workspaces SET data=? WHERE user_id=?").run(
    JSON.stringify(w),
    userId,
  );
  const paused = await own("/focus/pause", "POST", {});
  assert.equal(paused.data.focus.running, false);
  const saved = await own("/focus/finish", "POST", {});
  assert.equal(saved.data.focus, null);
  assert.equal(saved.data.sessions[0].minutes, 2);
  assert.equal(saved.data.snacks, 1);
  assert.ok(saved.data.plan);
  assert.equal((await own("/tasks")).data[0].workedMinutes, 2);
  assert.equal((await own("/focus/finish", "POST", {})).status, 409);
  assert.equal((await own("/workspace")).data.snacks, 1);
});
test("completion rewards do not duplicate; invalid steps and zero duration are rejected", async () => {
  await own(`/tasks/${task.id}`, "PATCH", { status: "Completed" });
  assert.equal((await own("/workspace")).data.snacks, 2);
  await own(`/tasks/${task.id}`, "PATCH", { status: "In Progress" });
  await own(`/tasks/${task.id}`, "PATCH", { status: "Completed" });
  assert.equal((await own("/workspace")).data.snacks, 2);
  for (const patch of [
    { duration: 0 },
    { subtasks: [null] },
    { subtasks: "invalid" },
    { workDate: "2026-02-30" },
  ])
    assert.equal((await own(`/tasks/${task.id}`, "PATCH", patch)).status, 400);
});

test("eligible reminders survive refresh; dismissal suppresses them and is account restricted", async () => {
  await own(`/tasks/${task.id}`, "PATCH", {
    status: "In Progress",
    due: "2020-01-01",
    reminderMuted: false,
    snoozedUntil: null,
  });
  await own("/reminders/check", "POST", {});
  assert.equal((await own("/reminders/current")).data.length, 1);
  assert.equal(
    (await req(`/reminders/${task.id}/dismiss`, "POST", {}, b.cookie)).status,
    404,
  );
  assert.equal(
    (await own(`/reminders/${task.id}/dismiss`, "POST", {})).status,
    200,
  );
  assert.equal((await own("/reminders/current")).data.length, 0);
  assert.ok(
    (await own("/interactions")).data.some(
      (x) => x.action === "reminder_dismissed",
    ),
  );
});

test("deleting a planned task does not break workspace preferences", async () => {
  assert.equal((await own(`/tasks/${task.id}`, "DELETE")).status, 200);
  const changed = await own("/workspace", "PUT", { companionEnabled: false });
  assert.equal(changed.status, 200);
  assert.equal(changed.data.companionEnabled, false);
  assert.equal(changed.data.plan.blocks.length, 0);
});
