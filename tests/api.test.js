import test, { after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const folder = mkdtempSync(join(tmpdir(), "studyflow-test-"));
process.env.DB_PATH = join(folder, "test.sqlite");
const { app } = await import("../server/app.js");
const { db } = await import("../server/db.js");
const server = app.listen(0);
await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}`;
after(async () => {
  await new Promise((r) => server.close(r));
  db.close();
  rmSync(folder, { recursive: true, force: true });
});
async function req(path, method = "GET", body, cookie) {
  const r = await fetch(base + "/api" + path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return {
    status: r.status,
    body: await r.json(),
    cookie: r.headers.get("set-cookie")?.split(";")[0],
  };
}
test("authenticated CRUD, isolation, validation, reminder lifecycle and logout", async () => {
  assert.equal((await req("/tasks")).status, 401);
  assert.equal(
    (
      await req("/register", "POST", {
        name: "a",
        email: "bad",
        password: "short",
      })
    ).status,
    400,
  );
  const a = await req("/register", "POST", {
    name: "Demo A",
    email: "a@example.test",
    password: "Test-password-123",
  });
  assert.equal(a.status, 201);
  const cookie = a.cookie;
  const b = await req("/register", "POST", {
    name: "Demo B",
    email: "b@example.test",
    password: "Test-password-456",
  });
  assert.equal(
    (
      await req("/login", "POST", {
        email: "a@example.test",
        password: "wrong",
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await req("/login", "POST", {
        email: "a@example.test",
        password: "Test-password-123",
      })
    ).status,
    200,
  );
  const made = await req(
    "/tasks",
    "POST",
    {
      title: "Demo task",
      category: "School",
      priority: "High",
      due: "2020-01-01",
      duration: 30,
    },
    cookie,
  );
  assert.equal(made.status, 201);
  const id = made.body.data.id;
  assert.equal(
    (await req("/tasks", "GET", null, b.cookie)).body.data.length,
    0,
  );
  assert.equal(
    (await req("/tasks/" + id, "PATCH", { title: "Stolen" }, b.cookie)).status,
    404,
  );
  assert.equal(
    (await req("/tasks/" + id, "DELETE", null, b.cookie)).status,
    404,
  );
  assert.equal(
    (
      await req(
        "/tasks",
        "POST",
        { title: "", category: "School", priority: "High" },
        cookie,
      )
    ).status,
    400,
  );
  assert.equal(
    (await req("/tasks/" + id, "PATCH", { due: "2026-02-30" }, cookie)).status,
    400,
  );
  assert.equal(
    (await req("/tasks/" + id, "PATCH", { snoozedUntil: "bad" }, cookie))
      .status,
    400,
  );
  assert.equal(
    (await req("/tasks", "GET", null, cookie)).body.data[0].title,
    "Demo task",
  );
  assert.equal(
    (
      await req(
        "/preferences",
        "PUT",
        { name: "Ava", intensity: "High" },
        cookie,
      )
    ).status,
    200,
  );
  assert.equal(
    (await req("/reminders/check", "POST", {}, cookie)).body.data.length,
    1,
  );
  assert.equal(
    (await req("/reminders/check", "POST", {}, cookie)).body.data.length,
    0,
  );
  const changed = await req(
    "/tasks/" + id,
    "PATCH",
    { due: "2020-01-02" },
    cookie,
  );
  assert.equal(changed.body.data.postponements, 1);
  assert.equal(
    (await req("/reminders/check", "POST", {}, cookie)).body.data.length,
    1,
  );
  await req("/tasks/" + id, "PATCH", { status: "Completed" }, cookie);
  assert.equal(
    (await req("/reminders/check", "POST", {}, cookie)).body.data.length,
    0,
  );
  assert.ok(
    (await req("/interactions", "GET", null, cookie)).body.data.length > 0,
  );
  assert.equal((await req("/tasks/" + id, "DELETE", null, cookie)).status, 200);
  assert.equal((await req("/tasks", "GET", null, cookie)).body.data.length, 0);
  assert.equal(
    (
      await req(
        "/tasks",
        "POST",
        { title: "'); DROP TABLE users;--", category: "Work", priority: "Low" },
        cookie,
      )
    ).status,
    201,
  );
  assert.equal((await req("/me", "GET", null, cookie)).status, 200);
  await req("/logout", "POST", {}, cookie);
  assert.equal((await req("/me", "GET", null, cookie)).status, 401);
});
