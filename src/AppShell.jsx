import React, { useRef, useState } from "react";
import Quest from "./Quest";
import "./shell.css";
import "./quizThemes.css";
import "./quizPolish.css";

const themes = [{id:"classic",label:"クラシック"},{id:"light",label:"ライト"},{id:"dark",label:"ダーク"}];
const themeKey = "chord-quiz-theme";
function readTheme() {
  try { const saved = localStorage.getItem(themeKey); return themes.some(t => t.id === saved) ? saved : "classic"; } catch { return "classic"; }
}

const modes = [
  { id: "quiz", label: "コードクイズ" },
  { id: "quest", label: "作曲クエスト" },
];

export default function AppShell({ QuizComponent }) {
  const [selected, setSelected] = useState("quiz");
  const tabs = useRef([]);
  const [theme, setTheme] = useState(readTheme);
  function changeTheme(value) {
    setTheme(value);
    try { localStorage.setItem(themeKey, value); } catch { /* Theme still works when storage is unavailable. */ }
  }
  function navigate(event, index) {
    const keys = { ArrowRight: (index + 1) % modes.length, ArrowLeft: (index + modes.length - 1) % modes.length, Home: 0, End: modes.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = keys[event.key];
    setSelected(modes[next].id);
    tabs.current[next]?.focus();
  }
  return (
    <div className="composition-app" data-quiz-theme={theme}>
      <header className="composition-switcher">
        <div className="quiz-theme-picker" hidden={selected !== "quiz"}>
          <span id="quiz-theme-label">テーマ</span>
          <div role="group" aria-labelledby="quiz-theme-label">
            {themes.map(item => <button key={item.id} type="button" aria-pressed={theme === item.id} onClick={() => changeTheme(item.id)}><span className={`theme-swatch theme-swatch-${item.id}`} aria-hidden="true" />{item.label}</button>)}
          </div>
        </div>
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
        <QuizComponent active={selected === "quiz"} theme={theme} />
      </section>
      <section id="mode-panel-quest" role="tabpanel" aria-labelledby="mode-tab-quest" hidden={selected !== "quest"} tabIndex={0}>
        <Quest active={selected === "quest"} />
      </section>
    </div>
  );
}
