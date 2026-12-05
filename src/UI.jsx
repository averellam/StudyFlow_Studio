import React, { useState, useEffect, useRef } from "react";

export function Icon({ name, size = 20, ...props }) {
  const paths = {
    home: (
      <>
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" />
      </>
    ),
    tasks: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="3" />
        <path d="m8 11 3 3 5-6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2" />
      </>
    ),
    planner: (
      <>
        <path d="M8 6h13M8 12h13M8 18h9" />
        <circle cx="3" cy="6" r="1" />
        <circle cx="3" cy="12" r="1" />
        <circle cx="3" cy="18" r="1" />
      </>
    ),
    focus: (
      <>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l3 2M9 2h6m-3 0v3m6 2 2-2" />
      </>
    ),
    settings: (
      <>
        <path d="M4 7h16M4 17h16" />
        <circle cx="9" cy="7" r="3" />
        <circle cx="16" cy="17" r="3" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    down: <path d="m6 9 6 6 6-6" />,
    more: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    edit: (
      <>
        <path d="m14 5 5 5M5 19l4-1L20 7a3 3 0 0 0-4-4L5 14Z" />
        <path d="M14 21H3V10" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    circle: <circle cx="12" cy="12" r="9" />,
    logout: (
      <>
        <path d="M9 3H4v18h5m5-5 4-4-4-4m-6 4h13" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .6-1.5 1-1.5 3m0 3h.01" />
      </>
    ),
    leaf: (
      <>
        <path d="M20 3C5 2 1 12 7 18S23 15 20 3Z" />
        <path d="M3 22 17 7" />
      </>
    ),
    book: (
      <>
        <path d="M12 5Q7 1 2 4v16q5-3 10 0 5-3 10 0V4q-5-3-10 1Z" />
        <path d="M12 5v15" />
      </>
    ),
    work: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V3h8v4M3 12q9 5 18 0m-9 2v3" />
      </>
    ),
    play: <path d="m8 5 11 7-11 7Z" />,
    pause: (
      <>
        <path d="M8 5v14M16 5v14" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    moon: <path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.leaf}
    </svg>
  );
}
export function EnergyChoice({ value, onChange, id = "energy-choice" }) {
  return (
    <fieldset className="energy-control" id={id}>
      <legend>Your energy</legend>
      <div className="segmented" role="group" aria-label="Your energy">
        {["Low", "Medium", "High"].map((x, i) => (
          <button
            key={x}
            type="button"
            aria-pressed={value === x}
            className={value === x ? "selected" : ""}
            onClick={() => onChange(x)}
          >
            <Icon name={["leaf", "sun", "focus"][i]} size={14} />
            {x}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
export function TaskMenu({ title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    function close(e) {
      if (!ref.current?.contains(e.target) || e.key === "Escape")
        ref.current?.removeAttribute("open");
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <details ref={ref} className="task-menu">
      <summary aria-label={`Actions for ${title}`}>
        <Icon name="more" />
      </summary>
      <div
        className="task-menu-items"
        onClick={() => ref.current?.removeAttribute("open")}
      >
        {children}
      </div>
    </details>
  );
}
export function WeekStrip({ date = new Date() }) {
  const monday = new Date(date);
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return (
    <div className="week-strip" aria-label="This week">
      <span className="week-month">
        {date.toLocaleDateString(undefined, { month: "long" })}
        <small>{date.getFullYear()}</small>
      </span>
      <div className="week-days">
        {Array.from({ length: 7 }, (_, i) => {
          const d = new Date(monday);
          d.setDate(monday.getDate() + i);
          const current = d.toDateString() === date.toDateString();
          return (
            <span
              key={i}
              className={current ? "current" : ""}
              aria-current={current ? "date" : undefined}
            >
              <small>
                {d.toLocaleDateString(undefined, { weekday: "short" })}
              </small>
              <strong>{d.getDate()}</strong>
              <i />
            </span>
          );
        })}
      </div>
      <span className="week-note">
        <Icon name="leaf" size={15} />
        One step at a time
      </span>
    </div>
  );
}
export function QuickTour({ onClose }) {
  const [step, setStep] = useState(0);
  const ref = useRef(null);
  const slides = [
    {
      title: "A little structure. Your own pace.",
      text: "Start with one task. Add a deadline, a time estimate, and small steps you can actually act on.",
      icon: "tasks",
      sample: "CS 312 project",
      detail: "Outline the board logic",
      tag: "Your next small step",
    },
    {
      title: "Make a plan that fits today.",
      text: "Choose your available time and energy. StudyFlow suggests a starting block and explains why it fits. You stay in control.",
      icon: "planner",
      sample: "15 minutes · Low energy",
      detail: "One manageable block, with the remaining work visible.",
      tag: "A plan you can adjust",
    },
    {
      title: "Give one thing your attention.",
      text: "Start a task-linked focus session. Pause or save your work whenever you need. Your plan and real deadline stay intact.",
      icon: "focus",
      sample: "10:00",
      detail: "One step. One focus session.",
      tag: "Room to focus",
    },
    {
      title: "Small progress feeds something good.",
      text: "Completed steps and saved focus work earn snacks for Moss. Feed your companion and watch it grow. No penalties for taking a break.",
      icon: "leaf",
      sample: "Meet Moss",
      detail: "Your progress, a little celebration.",
      tag: "Make yourself at home",
    },
  ];
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.querySelector("button")?.focus();
    function key(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const items = [...ref.current.querySelectorAll("button")].filter(
            (x) => !x.disabled,
          ),
          first = items[0],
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
      prev?.focus();
    };
  }, []);
  const s = slides[step];
  return (
    <div className="overlay tour-overlay">
      <section
        ref={ref}
        className="tour-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
      >
        <div className="tour-top">
          <span className="brand">StudyFlow</span>
          <button className="link-button" onClick={onClose}>
            Skip tour <Icon name="close" size={15} />
          </button>
        </div>
        <div className="tour-progress" aria-label={`Step ${step + 1} of 4`}>
          {slides.map((_, i) => (
            <span key={i} className={i <= step ? "done" : ""} />
          ))}
        </div>
        <div className="tour-body" key={step}>
          <span className="tour-icon">
            <Icon name={s.icon} size={30} />
          </span>
          <h2 id="tour-title">{s.title}</h2>
          <p>{s.text}</p>
          <div className="tour-sample">
            <span>{s.tag}</span>
            <strong>{s.sample}</strong>
            <small>{s.detail}</small>
          </div>
        </div>
        <div className="tour-footer">
          <button
            className="link-button"
            disabled={!step}
            onClick={() => setStep(step - 1)}
          >
            Back
          </button>
          <span>{step + 1} / 4</span>
          <button
            className="primary-button"
            onClick={() => (step === 3 ? onClose() : setStep(step + 1))}
          >
            {step === 3 ? "Let’s begin" : "Continue"}
            <Icon name="arrow" size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
