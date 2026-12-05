import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { buildSync } from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const code = buildSync({
  entryPoints: ["src/main.jsx"],
  bundle: true,
  format: "iife",
  write: false,
  loader: { ".css": "empty" },
  define: { "process.env.NODE_ENV": '"test"' },
}).outputFiles[0].text;
const pause = () => new Promise((r) => setTimeout(r, 25));
async function until(fn) {
  for (let i = 0; i < 160; i++) {
    const r = fn();
    if (r) return r;
    await pause();
  }
  throw Error("UI condition timed out");
}
test("React DOM end-to-end: login, create, restore, edit, plan, steps and reminders", async () => {
  const folder = mkdtempSync(join(tmpdir(), "studyflow-ui-"));
  process.env.DB_PATH = join(folder, "ui.sqlite");
  const { app } = await import("../server/app.js");
  const { db } = await import("../server/db.js");
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  let cookie = "";
  let dom;
  const errors = [];
  function mount(url = base) {
    dom = new JSDOM('<!doctype html><div id="root"></div>', {
      url,
      runScripts: "outside-only",
      pretendToBeVisual: true,
    });
    const w = dom.window;
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.confirm = () => true;
    w.fetch = async (path, opts = {}) => {
      const r = await fetch(base + path, {
        ...opts,
        headers: { ...opts.headers, ...(cookie ? { cookie } : {}) },
      });
      const c = r.headers.get("set-cookie");
      if (c) cookie = c.split(";")[0];
      return r;
    };
    w.addEventListener("error", (e) => errors.push(e.message));
    w.eval(code);
  }
  const text = () => dom.window.document.body.textContent;
  const button = (name) =>
    [...dom.window.document.querySelectorAll("button")].find(
      (b) => b.textContent.trim() === name,
    );
  async function click(name) {
    const target = await until(() => button(name));
    const details = target.closest("details");
    if (details) details.open = true;
    target.click();
    await pause();
  }
  async function fill(label, value) {
    const el = [...dom.window.document.querySelectorAll("label")]
      .find((l) => l.firstChild?.textContent.trim() === label)
      ?.querySelector("input,textarea,select");
    assert.ok(el, `Missing ${label}`);
    const proto =
      el.tagName === "SELECT"
        ? dom.window.HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA"
          ? dom.window.HTMLTextAreaElement.prototype
          : dom.window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
    el.dispatchEvent(
      new dom.window.Event(el.tagName === "SELECT" ? "change" : "input", {
        bubbles: true,
      }),
    );
    await pause();
  }
  async function submit(form) {
    form.dispatchEvent(
      new dom.window.Event("submit", { bubbles: true, cancelable: true }),
    );
    await pause();
  }
  try {
    mount();
    await until(() => button("New here? Create an account"));
    await click("New here? Create an account");
    await fill("Your name", "Test Student");
    await fill("Email", "ui@example.test");
    await fill("Password", "Test-password-123");
    await submit(dom.window.document.querySelector("form"));
    await until(() => button("Plan myself"));
    await click("Plan myself");
    await click("Quick tour");
    assert.ok(dom.window.document.querySelector('[aria-label="Step 1 of 4"]'));
    await click("Continue");
    await click("Continue");
    await click("Continue");
    assert.ok(dom.window.document.querySelector('[aria-label="Step 4 of 4"]'));
    await click("Let’s begin");
    assert.equal(dom.window.document.querySelector(".tour-dialog"), null);
    await click("+ Add Task");
    await fill("Task name", "Prepare presentation");
    await fill("Due date", "2020-01-01");
    await click("Suggest steps");
    await submit(dom.window.document.querySelector('[role="dialog"]'));
    await until(() => text().includes("Task saved."));
    assert.ok(text().includes("Prepare presentation"));
    dom.window.close();
    mount();
    await until(() => text().includes("Hey, Test Student."));
    await click("Tasks");
    await until(() => button("Edit"));
    await click("Edit");
    await fill("Task name", "Updated presentation");
    await submit(dom.window.document.querySelector('[role="dialog"]'));
    await until(() => text().includes("Task updated."));
    await click("Planner");
    const budget = dom.window.document.querySelector("#budget");
    Object.getOwnPropertyDescriptor(
      dom.window.HTMLInputElement.prototype,
      "value",
    ).set.call(budget, "20");
    budget.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    await pause();
    await submit(dom.window.document.querySelector(".filter-bar"));
    await until(() => text().includes("20 minutes"));
    assert.ok(text().includes("first work block"));
    assert.ok(text().includes("Updated presentation"));
    await click("Settings");
    await fill("Reminder intensity", "High");
    await submit(dom.window.document.querySelector(".settings-form"));
    await until(() => text().includes("Preferences saved."));
    await click("Tasks");
    const stepBox = dom.window.document.querySelector(
      'details input[type="checkbox"]',
    );
    assert.ok(stepBox);
    stepBox.click();
    await until(() => text().includes("1/4 steps completed"));
    await click("Edit");
    await click("+ Add my own step");
    const custom = dom.window.document.querySelector('[aria-label="Step 5"]');
    Object.getOwnPropertyDescriptor(
      dom.window.HTMLInputElement.prototype,
      "value",
    ).set.call(custom, "Rehearse once aloud");
    custom.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    await pause();
    await click("Suggest steps");
    assert.equal(
      dom.window.document.querySelectorAll(".step-editor").length,
      5,
      "Suggestions must keep existing steps without duplicates",
    );
    await submit(dom.window.document.querySelector('[role="dialog"]'));
    await until(() => text().includes("1/5 steps completed"));
    assert.equal(
      dom.window.document.querySelector('details input[type="checkbox"]')
        .checked,
      true,
      "Editing preserves completed steps",
    );
    dom.window.document
      .querySelectorAll('details input[type="checkbox"]')[4]
      .click();
    await until(() => text().includes("2/5 steps completed"));
    await click("Home");
    await until(() => text().includes("2 snacks"));
    const drop = new dom.window.Event("drop", {
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(drop, "dataTransfer", {
      value: { getData: () => "moss-snack" },
    });
    dom.window.document.querySelector(".moss-habitat").dispatchEvent(drop);
    await until(() => text().includes("1 snack"));
    await until(() => button("Feed Moss") && !button("Feed Moss").disabled);
    await click("Feed Moss");
    await until(() => text().includes("0 snacks"));
    await click("Planner");
    assert.ok(text().includes("Your saved plan"));
    await click("Start task");
    await until(() => text().includes("Save work"));
    assert.ok(
      dom.window.document
        .querySelector(".focus-page h1")
        .textContent.includes("Updated presentation"),
    );
    await until(() => dom.window.location.hash === "#Study%20Tools");
    const focusUrl = dom.window.location.href;
    dom.window.close();
    mount(focusUrl);
    await until(() => button("Save work"));
    assert.equal(dom.window.location.hash, "#Study%20Tools");
    await click("Planner");
    await until(() => text().includes("Your saved plan"));
    assert.ok(text().includes("Updated presentation"));
    await click("Focus");
    await click("Discard session");
    await click("Tasks");
    await click("Work on tomorrow");
    await click("Settings");
    await submit(dom.window.document.querySelector(".settings-form"));
    await until(() => button("Snooze 1 hour"));
    await click("Snooze 1 hour");
    await until(() => !button("Snooze 1 hour"));
    await click("Tasks");
    const status = dom.window.document.querySelector(".task-actions select");
    Object.getOwnPropertyDescriptor(
      dom.window.HTMLSelectElement.prototype,
      "value",
    ).set.call(status, "Completed");
    status.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    await until(() => !dom.window.document.querySelector(".task-row"));
    await click("Completed");
    await until(
      () =>
        dom.window.document.querySelector(".task-actions select")?.value ===
        "Completed",
    );
    await click("Planner");
    await submit(dom.window.document.querySelector(".filter-bar"));
    await until(() => text().includes("No unfinished tasks in this plan."));
    assert.equal(errors.length, 0, errors.join("\n"));
  } finally {
    dom?.window.close();
    await new Promise((r) => server.close(r));
    db.close();
    rmSync(folder, { recursive: true, force: true });
  }
});
