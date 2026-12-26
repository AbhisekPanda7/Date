import { useState } from "react";
import { CONFIG } from "../config";

type Props = { day: string; plan: string; time: string; note: string };

export default function Ticket({ day, plan, time, note }: Props) {
  const [copied, setCopied] = useState("");
  const cleanNote = note.trim();

  const message =
    `Yes! I'd love to go out with you 💕\n\n📅 ${day}\n✨ ${plan}\n⏰ ${time}` + (cleanNote ? `\n📝 ${cleanNote}` : "");

  const wa = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied("Copied — now paste it to me 😊");
    } catch {
      setCopied("Couldn't copy — a screenshot works too!");
    }
  };

  return (
    <div className="card ticket">
      <p className="eyebrow">It's official</p>
      <h2 className="title big">
        It's a <em>date!</em>
      </h2>
      <div className="ticket-body">
        <Row k="When" v={day} />
        <Row k="What" v={plan} />
        <Row k="Time" v={time} />
        {cleanNote && <Row k="Note" v={cleanNote} />}
      </div>
      <p className="signoff">can't wait ♥ — {CONFIG.from}</p>
      <div className="share">
        <a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer">
          Send it to me on WhatsApp
        </a>
        <button className="btn btn-ghost" onClick={copy}>
          Copy message
        </button>
      </div>
      <p className="tiny" aria-live="polite">
        {copied}
      </p>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="ticket-row">
      <span>{k}</span>
      <strong>{v}</strong>
    </div>
  );
}
