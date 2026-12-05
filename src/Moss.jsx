import React, { useState } from "react";

export function Berry({ kind = "berry" }) {
  return (
    <svg viewBox="0 0 60 60" width="43" height="43" aria-hidden="true">
      {kind === "berry" ? (
        <>
          <path
            d="M17 22Q30 10 43 22Q50 34 30 53Q10 34 17 22"
            fill="#c77257"
            stroke="#8a503e"
            strokeWidth="2"
          />
          <path
            d="M30 22Q12 16 21 10L30 16Q36 3 40 10L37 18L46 17Q43 27 30 22"
            fill="#638259"
          />
          {[
            [24, 29],
            [35, 29],
            [29, 38],
            [36, 37],
            [25, 43],
          ].map(([x, y]) => (
            <ellipse
              key={x + ":" + y}
              cx={x}
              cy={y}
              rx="1.2"
              ry="2"
              fill="#ffe6a3"
            />
          ))}
        </>
      ) : kind === "apple" ? (
        <>
          <path
            d="M30 17C4 5 4 43 24 51Q30 47 36 51C56 42 56 5 30 17"
            fill="#b4bd76"
            stroke="#6f874f"
            strokeWidth="2"
          />
          <path
            d="M30 20Q29 6 36 5M32 11Q45 0 48 10Q42 19 32 11"
            stroke="#56734b"
            fill="#77975d"
            strokeWidth="3"
          />
        </>
      ) : (
        <>
          <path
            d="M30 6L37 21L54 24L42 36L45 53L30 45L15 53L18 36L6 24L23 21Z"
            fill="#dfb677"
            stroke="#a67a48"
            strokeWidth="2"
          />
          <circle cx="24" cy="29" r="2" fill="#a67a48" />
          <circle cx="37" cy="35" r="2" fill="#a67a48" />
        </>
      )}
    </svg>
  );
}
export function MossArt({ state = "idle", grown = 0 }) {
  return (
    <svg
      className={`moss-art moss-${state}`}
      viewBox="0 0 320 290"
      role="img"
      aria-label={`Moss, your leafy study companion, ${state}`}
    >
      <ellipse cx="161" cy="269" rx="103" ry="12" fill="#334b3620" />
      <g className="moss-body">
        <g fill="#799860" stroke="#466247" strokeWidth="3">
          <path d="M99 105Q28 90 38 28Q104 32 117 100Z" />
          <path d="M216 109Q277 99 283 40Q224 39 204 96Z" />
        </g>
        <path
          d="M47 39L108 99M275 49L212 105"
          stroke="#bbcc93"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M157 82Q158 42 151 26"
          stroke="#537650"
          strokeWidth="5"
          fill="none"
        />
        <path
          d="M153 48Q109 49 120 18Q158 12 153 48M155 36Q157 4 184 10Q197 37 155 36"
          fill="#90ad69"
          stroke="#537650"
          strokeWidth="2.5"
        />
        <path
          d="M91 91Q109 66 137 76Q161 61 184 77Q215 67 231 96L242 109L239 122Q261 137 250 156Q269 178 252 193Q265 216 245 226Q250 250 223 253Q210 272 187 262Q162 277 140 263Q111 276 96 257Q67 260 68 237Q44 226 60 206Q44 187 59 170Q46 148 66 135Q59 111 82 106Z"
          fill="#91aa6c"
          stroke="#526e4d"
          strokeWidth="3"
        />
        <path
          d="M93 121Q96 89 126 98Q144 85 160 98Q180 84 196 99Q225 91 230 122Q246 145 228 168Q218 190 190 187Q160 204 137 188Q104 196 92 170Q74 143 93 121"
          fill="#f4eacb"
        />
        <path
          d="M76 171l23 13-18 8M233 175l-22 14 19 4M105 214l17 11-19 10M191 222l18-10 11 18"
          fill="#748f57"
        />
        <g className="moss-eyes" fill="#3e4330">
          <ellipse cx="125" cy="139" rx="10" ry="14" />
          <ellipse cx="193" cy="139" rx="10" ry="14" />
          <ellipse cx="122" cy="134" rx="3.5" ry="5" fill="#fffaf0" />
          <ellipse cx="190" cy="134" rx="3.5" ry="5" fill="#fffaf0" />
        </g>
        <ellipse
          cx="106"
          cy="157"
          rx="10"
          ry="5"
          fill="#d99b78"
          opacity=".65"
        />
        <ellipse
          cx="212"
          cy="157"
          rx="10"
          ry="5"
          fill="#d99b78"
          opacity=".65"
        />
        <path d="M155 151Q160 147 165 151L160 156Z" fill="#745443" />
        {state === "eating" ? (
          <ellipse cx="160" cy="169" rx="11" ry="13" fill="#785343" />
        ) : (
          <path
            d="M148 164Q160 179 173 163"
            stroke="#745443"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        )}
        <g fill="#76624a" stroke="#584e3b" strokeWidth="2">
          <ellipse
            cx="110"
            cy="251"
            rx="24"
            ry="14"
            transform="rotate(-12 110 251)"
          />
          <ellipse
            cx="207"
            cy="251"
            rx="24"
            ry="14"
            transform="rotate(12 207 251)"
          />
          <ellipse
            className="moss-hand left"
            cx="99"
            cy="202"
            rx="14"
            ry="19"
            transform="rotate(-25 99 202)"
          />
          <ellipse
            className="moss-hand right"
            cx="222"
            cy="202"
            rx="14"
            ry="19"
            transform="rotate(25 222 202)"
          />
        </g>
        <g fill="#f8edbc">
          <circle cx="76" cy="199" r="7" />
          <circle cx="84" cy="191" r="7" />
          <circle cx="92" cy="199" r="7" />
          <circle cx="84" cy="207" r="7" />
          <circle cx="84" cy="199" r="5" fill="#d8ac62" />
        </g>
        {grown > 0 && (
          <g transform="translate(220 94)">
            <path d="M0 20V0" stroke="#57764b" strokeWidth="3" />
            <path
              d="M0 8Q-23 10-18-5Q0-12 0 8M0 2Q0-18 18-13Q25 4 0 2"
              fill="#b1c58a"
            />
            {grown > 1 && <circle cy="-10" r="8" fill="#efcb90" />}
          </g>
        )}
        {state === "focusing" && (
          <g>
            <path
              d="M114 198Q140 187 160 201Q180 187 207 198V232Q180 221 160 235Q135 222 114 233Z"
              fill="#d7dfc5"
              stroke="#526e4d"
              strokeWidth="3"
            />
            <path d="M160 201V233" stroke="#526e4d" strokeWidth="2" />
          </g>
        )}
      </g>
    </svg>
  );
}
export default function Moss({ workspace, busy, onFeed, focusing = false }) {
  const [reaction, setReaction] = useState(""),
    [speech, setSpeech] = useState("Small steps count. I’m here with you."),
    [kind, setKind] = useState("berry"),
    [over, setOver] = useState(false);
  const fed = workspace?.fed || 0,
    snacks = workspace?.snacks || 0,
    level = Math.floor(fed / 3) + 1;
  async function feed() {
    if (busy || !snacks || reaction === "eating") return;
    setReaction("eating");
    try {
      const result = await onFeed();
      if (result === false) {
        setReaction("");
        return;
      }
      setSpeech("A little progress, a little snack. Thank you!");
    } finally {
      setTimeout(() => setReaction(""), 1700);
    }
  }
  return (
    <section className="moss-card" aria-label="Moss companion">
      <div className="moss-card-heading">
        <div>
          <h2>Moss</h2>
          <small>Your study companion</small>
        </div>
        <span className="level-pill">
          <span />
          Growth {level}
        </span>
      </div>
      <div
        className={`moss-habitat ${over ? "drop-ready" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (snacks) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (e.dataTransfer.getData("text/plain") === "moss-snack") feed();
        }}
      >
        <span className="habitat-leaf leaf-one" />
        <span className="habitat-leaf leaf-two" />
        <button
          className="moss-touch"
          aria-label="Say hello to Moss"
          onClick={() => {
            setReaction("happy");
            setSpeech(
              [
                "Glad you’re here. Pick one small thing.",
                "A fresh start can be ten minutes.",
                "You don’t have to finish everything today.",
              ][Math.floor(Math.random() * 3)],
            );
            setTimeout(() => setReaction(""), 1000);
          }}
        >
          <MossArt
            state={reaction || (focusing ? "focusing" : "idle")}
            grown={Math.min(2, level - 1)}
          />
        </button>
        {reaction === "eating" && (
          <span className="feeding-snack">
            <Berry kind={kind} />
          </span>
        )}
      </div>
      <p className="moss-speech" role="status">
        {speech}
      </p>
      <div className="snack-tray">
        <div>
          <strong>
            {snacks} {snacks === 1 ? "snack" : "snacks"}
          </strong>
          <small>Drag a treat, or click Feed Moss.</small>
        </div>
        <div className="snack-options">
          {["berry", "apple", "biscuit"].map((k) => (
            <button
              key={k}
              className={kind === k ? "selected" : ""}
              aria-label={`Select ${k}`}
              aria-pressed={kind === k}
              draggable={snacks > 0 && !busy}
              onClick={() => setKind(k)}
              onDragStart={(e) => {
                setKind(k);
                e.dataTransfer.setData("text/plain", "moss-snack");
                e.dataTransfer.effectAllowed = "move";
              }}
            >
              <Berry kind={k} />
            </button>
          ))}
        </div>
        <button
          className="primary-button"
          disabled={!snacks || busy || reaction === "eating"}
          onClick={feed}
        >
          Feed Moss
        </button>
      </div>
      <div
        className="growth-track"
        role="progressbar"
        aria-label="Snacks toward next growth"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={fed % 3}
      >
        <span style={{ width: `${((fed % 3) / 3) * 100}%` }} />
      </div>
      <small className="moss-footnote">
        {3 - (fed % 3)} feeds to the next growth. No rush.
      </small>
    </section>
  );
}
