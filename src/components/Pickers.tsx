import { useMemo, useState } from "react";
import { CONFIG, PLANS, TIMES } from "../config";

type PickProps = { value: string | null; onChange: (v: string) => void; onNext: () => void };

export function DayPicker({ value, onChange, onNext }: PickProps) {
  const days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: CONFIG.daysToShow }, (_, k) => {
      const i = k + 1;
      const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      return {
        key: i,
        dow: i === 1 ? "Tmrw" : day.toLocaleDateString(undefined, { weekday: "short" }),
        num: day.getDate(),
        mon: day.toLocaleDateString(undefined, { month: "short" }),
        full: day.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }),
      };
    });
  }, []);

  return (
    <div className="card">
      <p className="eyebrow">Wait, really? ♥</p>
      <h2 className="title">
        Okay — <em>when</em> are you free?
      </h2>
      <div className="days">
        {days.map((d) => (
          <button key={d.key} className={`opt${value === d.full ? " selected" : ""}`} onClick={() => onChange(d.full)}>
            <span className="dow">{d.dow}</span>
            <span className="dnum">{d.num}</span>
            <span className="mon">{d.mon}</span>
          </button>
        ))}
      </div>
      <button className="btn btn-primary" disabled={!value} onClick={onNext}>
        Next
      </button>
    </div>
  );
}

export function PlanPicker({ value, onChange, onNext }: PickProps) {
  return (
    <div className="card">
      <p className="eyebrow">Your call</p>
      <h2 className="title">
        What sounds <em>fun</em>?
      </h2>
      <div className="plans">
        {PLANS.map((p) => (
          <button key={p.id} className={`opt${value === p.label ? " selected" : ""}`} onClick={() => onChange(p.label)}>
            <span className="emoji">{p.emoji}</span>
            <span className="label">{p.label}</span>
            <span className="desc">{p.desc}</span>
          </button>
        ))}
      </div>
      <button className="btn btn-primary" disabled={!value} onClick={onNext}>
        Next
      </button>
    </div>
  );
}

type TimeProps = PickProps & { note: string; onNote: (v: string) => void };

/** "17:45" -> "5:45 PM" */
function to12h(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function TimePicker({ value, onChange, onNext, note, onNote }: TimeProps) {
  const [custom, setCustom] = useState(false);
  const [raw, setRaw] = useState("18:30");

  const pickPreset = (t: string) => {
    setCustom(false);
    onChange(t);
  };
  const openCustom = () => {
    setCustom(true);
    onChange(to12h(raw));
  };
  const changeCustom = (v: string) => {
    if (!v) return;
    setRaw(v);
    onChange(to12h(v));
  };

  return (
    <div className="card">
      <p className="eyebrow">Almost there</p>
      <h2 className="title">
        What <em>time</em> works?
      </h2>
      <div className="times">
        {TIMES.map((t) => (
          <button key={t} className={`opt${!custom && value === t ? " selected" : ""}`} onClick={() => pickPreset(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className={`custom-time${custom ? " open selected" : ""}`}>
        {custom ? (
          <>
            <span className="ct-label">🕐 Your time</span>
            <input
              type="time"
              value={raw}
              onChange={(e) => changeCustom(e.target.value)}
              aria-label="Pick your own time"
              autoFocus
            />
          </>
        ) : (
          <button className="ct-trigger" onClick={openCustom}>
            🕐 None of these? <strong>Pick my own time</strong>
          </button>
        )}
      </div>
      <label className="note-label" htmlFor="note">
        Anything I should know? <span>(optional)</span>
      </label>
      <textarea
        id="note"
        rows={2}
        value={note}
        onChange={(e) => onNote(e.target.value)}
        placeholder="e.g. I don't like spicy food, pick me up at 7…"
      />
      <button className="btn btn-primary" disabled={!value} onClick={onNext}>
        It's a date
      </button>
    </div>
  );
}
