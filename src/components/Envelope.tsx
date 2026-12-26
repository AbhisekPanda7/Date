import { useState } from "react";

export default function Envelope({ name, onOpen }: { name: string; onOpen: () => void }) {
  const [open, setOpen] = useState(false);

  const handle = () => {
    if (open) return;
    setOpen(true);
    window.setTimeout(onOpen, 1300);
  };

  return (
    <>
      <p className="eyebrow">A note for you</p>
      <button className={`envelope${open ? " open" : ""}`} onClick={handle} aria-label="Open the letter">
        <span className="env-back" />
        <span className="env-letter">
          <span className="letter-line">for</span>
          <span className="letter-name">{name}</span>
        </span>
        <span className="env-front" />
        <span className="env-flap" />
        <span className="env-seal">{name.charAt(0).toUpperCase()}</span>
      </button>
      <p className="hint">tap the envelope</p>
    </>
  );
}
