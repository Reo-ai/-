import React, { useRef, useState } from "react";
import Quest from "./Quest";
import "./shell.css";

const modes = [
  { id: "quiz", label: "コードクイズ" },
  { id: "quest", label: "作曲クエスト" },
];

export default function AppShell({ QuizComponent }) {
  const [selected, setSelected] = useState("quiz");
  const tabs = useRef([]);
  function navigate(event, index) {
    const keys = { ArrowRight: (index + 1) % modes.length, ArrowLeft: (index + modes.length - 1) % modes.length, Home: 0, End: modes.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = keys[event.key];
    setSelected(modes[next].id);
    tabs.current[next]?.focus();
  }
  return (
    <div className="composition-app">
      <header className="composition-switcher">
        <div className="composition-tabs" role="tablist" aria-label="遊び方を選ぶ">
          {modes.map((mode, index) => (
            <button key={mode.id} type="button" role="tab" id={`mode-tab-${mode.id}`}
              aria-controls={`mode-panel-${mode.id}`} aria-selected={selected === mode.id}
              tabIndex={selected === mode.id ? 0 : -1}
              ref={node => { tabs.current[index] = node; }}
              onClick={() => setSelected(mode.id)} onKeyDown={event => navigate(event, index)}>
              {mode.label}
            </button>
          ))}
        </div>
      </header>
      <section id="mode-panel-quiz" role="tabpanel" aria-labelledby="mode-tab-quiz" hidden={selected !== "quiz"} tabIndex={0}>
        <QuizComponent active={selected === "quiz"} />
      </section>
      <section id="mode-panel-quest" role="tabpanel" aria-labelledby="mode-tab-quest" hidden={selected !== "quest"} tabIndex={0}>
        <Quest active={selected === "quest"} />
      </section>
    </div>
  );
}
