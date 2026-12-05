import test from "node:test";
import assert from "node:assert/strict";
import {
  recommendTasks,
  makePlan,
  reminderFor,
  breakdown,
} from "../src/logic.js";
const t = (id, due, priority = "Medium", status = "Not Started") => ({
  id,
  title: id,
  due,
  priority,
  status,
  duration: 30,
});
test("deadline ranking, ties, completed exclusion and no mutation", () => {
  const a = [
    t("late", "2026-11-22", "High"),
    t("low", "2026-11-20", "Low"),
    t("high", "2026-11-20", "High"),
    t("done", "2020-01-01", "High", "Completed"),
    t("undated", ""),
  ];
  assert.deepEqual(
    recommendTasks(a).map((x) => x.id),
    ["high", "low", "late", "undated"],
  );
  assert.equal(a[0].id, "late");
});
test("plan caps budget, splits long task and defers others", () => {
  const p = makePlan(
    [t("a", "2026-11-20"), t("b", "2026-11-21"), t("c", "2026-11-22")],
    45,
  );
  assert.equal(p.blocks.length, 2);
  assert.equal(p.blocks[1].minutes, 20);
  assert.equal(p.blocks[1].partial, true);
  assert.equal(p.deferred.length, 1);
  assert.equal(p.remaining, 0);
  assert.equal(makePlan([], 90).remaining, 90);
});
test("reminders respect completion, off, mute, snooze, intensity and cooldown", () => {
  const now = new Date("2026-11-19T12:00:00");
  const a = t("a", "2026-11-19");
  assert.ok(reminderFor(a, { intensity: "Low" }, now));
  for (const patch of [
    { status: "Completed" },
    { reminderMuted: true },
    { snoozedUntil: "2026-11-20T12:00:00" },
    { lastReminderAt: "2026-11-19T11:00:00" },
  ])
    assert.equal(
      reminderFor({ ...a, ...patch }, { intensity: "High" }, now),
      null,
    );
  assert.equal(reminderFor(a, { intensity: "Off" }, now), null);
  assert.equal(
    reminderFor(t("b", "2026-11-25"), { intensity: "Low" }, now),
    null,
  );
  assert.ok(reminderFor(t("b", "2026-11-25"), { intensity: "High" }, now));
  assert.equal(reminderFor(t("x", ""), { intensity: "High" }, now), null);
});
test("review and generic breakdown templates", () => {
  assert.match(breakdown({ title: "Review calculus" })[0], /topics/);
  assert.equal(breakdown({ title: "Laundry" }).length, 4);
});

test("low energy prefers manageable effort after urgent deadlines; future work dates stay deferred", () => {
  const now = new Date("2026-12-01T12:00:00");
  const tasks = [
    { ...t("urgent", "2026-12-01", "High"), energy: "High" },
    { ...t("hard", "2026-12-05", "High"), energy: "High" },
    { ...t("gentle", "2026-12-06", "Low"), energy: "Low" },
    { ...t("tomorrow", "2026-12-01", "High"), workDate: "2026-12-02" },
  ];
  const low = makePlan(tasks, 15, "Low", now);
  assert.deepEqual(
    low.blocks.map((x) => x.task.id),
    ["urgent", "gentle"],
  );
  assert.equal(low.blocks[0].minutes, 10);
  assert.equal(low.blocks[1].minutes, 5);
  assert.equal(low.outsideMinutes, 105);
  assert.ok(low.deferred.some((t) => t.id === "tomorrow"));
  const high = makePlan(tasks, 15, "High", now);
  assert.equal(high.blocks[0].minutes, 15);
});
test("description changes relevant step suggestions; generic fallback does not pretend understanding", () => {
  const steps = breakdown({
    title: "Groceries",
    description: "high protein and fiber for the week",
  });
  assert.match(steps[0], /protein/);
  assert.match(steps[1], /protein/);
  assert.match(
    breakdown({
      title: "Friday",
      description: "review vectors and integrals for my exam",
    })[0],
    /vectors/,
  );
  assert.match(breakdown({ title: "Appointment" })[0], /finishing/);
});
