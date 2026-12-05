import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { db } from "./db.js";
import { todayString } from "../src/logic.js";
const email = "demo@example.test";
if (!db.prepare("SELECT id FROM users WHERE email=?").get(email)) {
  const id = randomUUID();
  db.prepare("INSERT INTO users VALUES(?,?,?,?)").run(
    id,
    email,
    "Demo Student",
    await bcrypt.hash("StudyFlowDemo!2026", 12),
  );
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  for (const [title, due, priority, duration, category] of [
    ["Prepare CS 360 presentation", todayString(), "High", 45, "School"],
    ["Review algorithms notes", todayString(yesterday), "Medium", 30, "School"],
    ["Organize study desk", todayString(), "Low", 15, "Personal"],
  ]) {
    const task = {
      id: randomUUID(),
      title,
      due,
      priority,
      duration,
      category,
      description: "Synthetic example for the class demonstration.",
      status: "Not Started",
      subtasks: [],
      postponements: 0,
    };
    db.prepare("INSERT INTO tasks VALUES(?,?,?,?)").run(
      task.id,
      id,
      title,
      JSON.stringify(task),
    );
  }
  console.info(
    "Local demo account created. See START_HERE.md for demo sign-in.",
  );
} else console.info("Demo account already exists; existing tasks preserved.");
db.close();
