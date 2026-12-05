import React, { useState, useEffect } from "react";
import { MossArt } from "./Moss.jsx";
import { Icon } from "./UI.jsx";
export default function Focus({ workspace, tasks, busy, onStart, onAction }) {
  const focus = workspace.focus;
  const [taskId, setTaskId] = useState(""),
    [minutes, setMinutes] = useState(25),
    [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  const options = tasks.filter((t) => t.status !== "Completed");
  const task = tasks.find((t) => t.id === focus?.taskId);
  const elapsed = focus
    ? Math.min(
        focus.minutes * 60000,
        (focus.elapsed || 0) +
          (focus.running ? Math.max(0, now - focus.startedAt) : 0),
      )
    : 0;
  const seconds = focus
    ? Math.max(0, Math.ceil((focus.minutes * 60000 - elapsed) / 1000))
    : Number(minutes) * 60;
  const progress = focus ? 1 - seconds / (focus.minutes * 60) : 0;
  return (
    <section className="page-card focus-page">
      <header className="focus-heading">
        <h1>
          {focus
            ? task?.title || "Your focus session"
            : "A little room to focus."}
        </h1>
        <p className="muted">
          {focus
            ? task?.subtasks?.find((s) => !s.done)?.title ||
              "One concrete action. Your full attention."
            : "Choose one task. Give it a little uninterrupted time."}
        </p>
      </header>
      <div className="focus-layout">
        <div className="focus-stage">
          <div className="focus-dial">
            <svg viewBox="0 0 320 320" aria-hidden="true">
              <circle className="dial-track" cx="160" cy="160" r="143" />
              <circle
                className="dial-elapsed"
                cx="160"
                cy="160"
                r="143"
                strokeDasharray={2 * Math.PI * 143}
                strokeDashoffset={2 * Math.PI * 143 * (1 - progress)}
              />
            </svg>
            <div className="dial-center">
              <span
                className={`focus-state ${focus?.running ? "running" : ""}`}
              >
                <i />
                {focus
                  ? seconds
                    ? focus.running
                      ? "In focus"
                      : "Paused"
                    : "Block complete"
                  : "Ready when you are"}
              </span>
              <div
                className="timer"
                role="timer"
                aria-label="Focus time remaining"
              >
                {String(Math.floor(seconds / 60)).padStart(2, "0")}
                <span>:</span>
                {String(seconds % 60).padStart(2, "0")}
              </div>
              <small>MINUTES / SECONDS</small>
            </div>
          </div>
          {focus && (
            <div className="focus-action-buttons">
              <button
                className="primary-button"
                disabled={busy || !seconds}
                onClick={() => onAction(focus.running ? "pause" : "resume")}
              >
                <Icon name={focus.running ? "pause" : "play"} size={16} />
                {focus.running ? "Pause" : "Resume"}
              </button>
              <button
                className="secondary-button"
                disabled={busy}
                onClick={() => onAction("finish")}
              >
                <Icon name="check" size={16} />
                Save work
              </button>
              <button
                className="link-button danger"
                disabled={busy}
                onClick={() => {
                  if (
                    window.confirm(
                      "Discard this session without recording work?",
                    )
                  )
                    onAction("discard");
                }}
              >
                Discard session
              </button>
            </div>
          )}
          <p className="focus-caption">
            {focus
              ? !seconds
                ? "Your block is complete. Save your work and take a break."
                : "Only whole minutes actually focused are recorded."
              : "A starting point, not a race."}
          </p>
        </div>
        <div className="focus-details">
          {!focus ? (
            <form
              className="focus-setup"
              onSubmit={(e) => {
                e.preventDefault();
                onStart(taskId || options[0]?.id, Number(minutes));
              }}
            >
              <h2>Your focus session</h2>
              <label>
                Task
                <select
                  required
                  value={taskId || options[0]?.id || ""}
                  onChange={(e) => setTaskId(e.target.value)}
                >
                  <option value="" disabled>
                    Choose a task
                  </option>
                  {options.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Focus minutes
                <input
                  type="number"
                  required
                  min="1"
                  max="120"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                />
              </label>
              <div
                className="duration-presets"
                aria-label="Focus duration presets"
              >
                {[10, 25, 45].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={Number(minutes) === n}
                    className={Number(minutes) === n ? "selected" : ""}
                    onClick={() => setMinutes(n)}
                  >
                    {n} min
                  </button>
                ))}
              </div>
              <button
                className="primary-button"
                disabled={busy || !options.length}
              >
                <Icon name="play" size={15} />
                Start focus
              </button>
            </form>
          ) : (
            <div className="focus-session-info">
              <span className="session-tag">
                <Icon name="book" size={15} />
                Current session
              </span>
              <h2>{task?.title || "Your selected task"}</h2>
              <p>
                {task?.subtasks?.find((s) => !s.done)?.title ||
                  "Work on one small part, then check the result."}
              </p>
              <small>{focus.minutes}-minute block · Your plan is saved.</small>
            </div>
          )}
          {workspace.companionEnabled && (
            <div className="focus-companion">
              <MossArt
                state={focus?.running && seconds ? "focusing" : "idle"}
                grown={Math.floor((workspace.fed || 0) / 3)}
              />
              <div>
                <strong>A little company.</strong>
                <p>Moss is here with you.</p>
              </div>
            </div>
          )}
          <p className="reward-note">
            <Icon name="leaf" size={14} />
            Save at least one focused minute to earn a snack.
          </p>
        </div>
      </div>
      <section className="recent-sessions">
        <div className="card-heading">
          <h2>Recent focus</h2>
          <span className="small-print">Your saved sessions</span>
        </div>
        {workspace.sessions?.length ? (
          <ul className="session-list">
            {workspace.sessions.slice(0, 5).map((s) => (
              <li key={s.id}>
                <span className="session-icon">
                  <Icon name="focus" size={18} />
                </span>
                <strong>{s.title}</strong>
                <span>{s.minutes} min</span>
                <time>
                  {new Date(s.created).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-history">
            A little time adds up. Your saved sessions will appear here.
          </p>
        )}
      </section>
    </section>
  );
}
