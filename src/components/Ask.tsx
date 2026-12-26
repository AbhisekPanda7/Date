import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NO_LINES, SUB_LINES } from "../config";

type Props = { name: string; active: boolean; onYes: () => void; onDodge: (n: number) => void };

export default function Ask({ name, active, onYes, onDodge }: Props) {
  const [tries, setTries] = useState(0);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);

  const dodge = (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    const w = noRef.current?.offsetWidth ?? 120;
    const h = noRef.current?.offsetHeight ?? 52;
    const pad = 16;
    const yes = yesRef.current?.getBoundingClientRect();
    let x = 0;
    let y = 0;
    // pick a random spot that doesn't land on top of the Yes button
    for (let i = 0; i < 20; i++) {
      x = pad + Math.random() * Math.max(0, window.innerWidth - w - pad * 2);
      y = pad + Math.random() * Math.max(0, window.innerHeight - h - pad * 2);
      if (!yes) break;
      const overlaps =
        x < yes.right + 20 && x + w > yes.left - 20 && y < yes.bottom + 20 && y + h > yes.top - 20;
      if (!overlaps) break;
    }
    const next = tries + 1;
    setPos({ x, y });
    setTries(next);
    onDodge(next);
  };

  const yesScale = Math.min(1 + tries * 0.08, 1.4);
  const noLabel = NO_LINES[Math.min(tries, NO_LINES.length - 1)];
  const sub = SUB_LINES[Math.min(Math.floor(tries / 2), SUB_LINES.length - 1)];

  const noButton = (
    <button
      ref={noRef}
      className={`btn btn-no${pos ? " loose" : ""}`}
      style={pos ? { left: pos.x, top: pos.y } : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && dodge()}
      onPointerDown={dodge}
      onClick={dodge}
      tabIndex={-1}
    >
      {noLabel}
    </button>
  );

  return (
    <div className="card">
      <div className="sticker">{name.charAt(0).toUpperCase()}</div>
      <p className="eyebrow">For {name}</p>
      <h1 className="question">
        Will you go <em>out</em> with me?
      </h1>
      <p className="sub">{sub}</p>
      <div className="choices">
        <button ref={yesRef} className="btn btn-yes" style={{ transform: `scale(${yesScale})` }} onClick={onYes}>
          Yes{tries > 2 ? " ♥" : ""}
        </button>
        {!pos && noButton}
      </div>
      {/* once it starts running, the No button lives on <body> so it can roam the whole screen */}
      {pos && active && createPortal(noButton, document.body)}
    </div>
  );
}
