export const categories = ["School", "Work", "Personal"];
export const statuses = ["Not Started", "In Progress", "Completed"];
export const priorities = { High: 3, Medium: 2, Low: 1 };
export function todayString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function prettyDate(date) {
  return date
    ? new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : "No due date";
}
export function recommendTasks(tasks) {
  return tasks
    .filter((t) => t.status !== "Completed")
    .sort(
      (a, b) =>
        (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31") ||
        priorities[b.priority] - priorities[a.priority],
    );
}
export function reminderFor(task, prefs, now = new Date()) {
  if (
    task.status === "Completed" ||
    prefs.intensity === "Off" ||
    task.reminderMuted
  )
    return null;
  if (task.snoozedUntil && new Date(task.snoozedUntil) > now) return null;
  const due = task.due ? new Date(`${task.due}T23:59:59`) : null;
  if (!due) return null;
  const days = (due - now) / 86400000;
  const window = { Low: 1, Medium: 3, High: 7 }[prefs.intensity] ?? 3;
  if (days > window) return null;
  const hours = { Low: 24, Medium: 8, High: 2 }[prefs.intensity] ?? 8;
  if (
    task.lastReminderAt &&
    now - new Date(task.lastReminderAt) < hours * 3600000
  )
    return null;
  return {
    taskId: task.id,
    text: `${task.title}: ${days < 0 ? "overdue" : days < 1 ? "due today" : `due ${prettyDate(task.due)}`}${task.postponements > 1 ? " · postponed repeatedly; consider a smaller first step" : ""}.`,
    reason: days < 0 ? "Overdue" : "Deadline approaching",
  };
}
export function remainingMinutes(task) {
  return task.status === "Completed"
    ? 0
    : Math.max(
        0,
        Number(task.duration || 30) - Number(task.workedMinutes || 0),
      );
}
export function makePlan(tasks, minutes, energy = "Medium", now = new Date()) {
  let remaining = Math.max(0, Math.min(720, Number(minutes) || 0));
  const today = todayString(now);
  const eligible = recommendTasks(tasks).filter(
    (t) => !t.workDate || t.workDate <= today,
  );
  const ranked = [...eligible].sort((a, b) => {
    const urgentA = a.due && a.due <= today ? 0 : 1;
    const urgentB = b.due && b.due <= today ? 0 : 1;
    if (urgentA !== urgentB) return urgentA - urgentB;
    const deadlineOrder =
      (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31") ||
      priorities[b.priority] - priorities[a.priority];
    if (urgentA === 0) return deadlineOrder;
    if (energy === "Low" && a.energy !== b.energy) {
      const rank = { Low: 0, Medium: 1, High: 2 };
      return rank[a.energy || "Medium"] - rank[b.energy || "Medium"];
    }
    return deadlineOrder;
  });
  const blocks = [],
    deferred = [];
  const cap = { Low: 10, Medium: 25, High: 50 }[energy] || 25;
  for (const task of ranked) {
    const needed = remainingMinutes(task);
    if (!remaining || !needed) {
      deferred.push(task);
      continue;
    }
    const duration = Math.min(needed, remaining, cap);
    const step = task.subtasks?.find((s) => !s.done);
    const timing = task.due
      ? task.due < today
        ? "overdue; review whether the deadline is still valid"
        : task.due === today
          ? "due today"
          : `due ${prettyDate(task.due)}`
      : "no fixed deadline";
    blocks.push({
      task,
      minutes: duration,
      partial: duration < needed,
      remainingAfter: needed - duration,
      nextStep: step?.title || "Choose one concrete action before starting",
      reason: `${timing}; ${energy.toLowerCase()} energy uses blocks up to ${cap} minutes${task.energy === "Low" && energy === "Low" ? "; lower-effort work is preferred after urgent deadlines" : ""}.`,
    });
    remaining -= duration;
  }
  deferred.push(
    ...recommendTasks(tasks).filter((t) => t.workDate && t.workDate > today),
  );
  const outsideMinutes =
    tasks
      .filter((t) => t.status !== "Completed")
      .reduce((sum, t) => sum + remainingMinutes(t), 0) -
    blocks.reduce((sum, b) => sum + b.minutes, 0);
  return {
    blocks,
    deferred,
    remaining,
    outsideMinutes: Math.max(0, outsideMinutes),
    energy,
    createdDate: today,
  };
}
export function breakdown(task) {
  const title = String(task.title || "").trim();
  const description = String(task.description || "").trim();
  const text = `${title} ${description}`.toLowerCase();
  const context = description
    ? description
        .replace(/https?:\/\/\S+/g, "")
        .trim()
        .slice(0, 110)
    : "";
  if (/grocery|groceries|shopping|meal/.test(text))
    return [
      context
        ? `Make a shopping list for: ${context}`
        : "Check what food you already have and write a shopping list",
      /protein|fiber|fibre|healthy/.test(text)
        ? "Choose protein, produce, and fiber-rich staples from your list"
        : "Group the list by store section and set a budget",
      "Buy the items on your list",
      "Put groceries away and note anything still needed",
    ];
  if (/laundry|wash clothes/.test(text))
    return [
      "Collect and sort the clothes",
      "Start one load with the correct wash settings",
      "Dry the clothes",
      "Fold and put away that load",
    ];
  if (/exam|quiz|study|review/.test(text))
    return [
      context
        ? `List the topics to review: ${context}`
        : "List the topics you need to review",
      "Work through one practice problem per topic",
      "Check mistakes and revisit the hardest topic",
      "Record what still needs practice",
    ];
  if (/essay|paper|report|proposal|writing/.test(text))
    return [
      context
        ? `Read the requirements for: ${context}`
        : "Read the instructions and list required sections",
      "Draft an outline with one point per section",
      "Write one section of the first draft",
      "Review against the requirements and submit",
    ];
  if (/\b(code|project|app|website|program|game)\b/.test(text))
    return [
      context
        ? `Choose one small feature for: ${context}`
        : "Define one small feature and its expected behavior",
      "Implement that feature",
      "Test a normal case and an edge case",
      "Record the result and decide the next feature",
    ];
  if (/presentation|slides|present/.test(text))
    return [
      "List the audience and three main points",
      "Draft the slides or demonstration outline",
      "Rehearse the demonstration from start to finish",
      "Check the timing and prepare a backup",
    ];
  if (/budget|meeting/.test(text))
    return [
      "Write the purpose and desired outcome",
      "Gather the relevant notes or figures",
      "Prepare the main questions or decisions",
      "Record the outcome and follow-up actions",
    ];
  return [
    context
      ? `Define the next action for: ${context}`
      : `Write what finishing “${title || "this task"}” would look like`,
    "Gather the materials or information",
    "Complete one small part",
    "Check the result and decide the next action",
  ];
}
