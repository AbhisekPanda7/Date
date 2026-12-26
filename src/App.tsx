import { lazy, Suspense, useState, type ReactNode } from "react";
import { CONFIG } from "./config";
import Envelope from "./components/Envelope";
import Ask from "./components/Ask";
import { DayPicker, PlanPicker, TimePicker } from "./components/Pickers";
import Ticket from "./components/Ticket";

const HeartScene = lazy(() => import("./three/HeartScene"));

const STEPS = ["envelope", "ask", "day", "plan", "time", "done"] as const;
type Step = (typeof STEPS)[number];

export default function App() {
  const [step, setStep] = useState<Step>("envelope");
  const [burst, setBurst] = useState(0);
  const [nerves, setNerves] = useState(0);
  const [day, setDay] = useState<string | null>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const idx = STEPS.indexOf(step);

  const sayYes = () => {
    setBurst((b) => b + 1);
    setNerves(0);
    setStep("day");
  };

  const finish = () => {
    setBurst((b) => b + 1);
    setStep("done");
  };

  const section = (s: Step, children: ReactNode) => (
    <section className={`step${step === s ? " active" : ""}`} aria-hidden={step !== s} inert={step !== s}>
      {children}
    </section>
  );

  return (
    <>
      <Suspense fallback={null}>
        <HeartScene burst={burst} nerves={nerves} showHero={step !== "envelope"} />
      </Suspense>

      <main className="stage">
        {section("envelope", <Envelope name={CONFIG.to} onOpen={() => setStep("ask")} />)}
        {section("ask", <Ask name={CONFIG.to} active={step === "ask"} onYes={sayYes} onDodge={setNerves} />)}
        {section("day", <DayPicker value={day} onChange={setDay} onNext={() => setStep("plan")} />)}
        {section("plan", <PlanPicker value={plan} onChange={setPlan} onNext={() => setStep("time")} />)}
        {section("time", <TimePicker value={time} onChange={setTime} onNext={finish} note={note} onNote={setNote} />)}
        {section("done", <Ticket day={day ?? ""} plan={plan ?? ""} time={time ?? ""} note={note} />)}
      </main>

      <div className={`progress${idx > 0 ? " show" : ""}`} aria-hidden="true">
        {STEPS.slice(1).map((s, i) => (
          <span key={s} className={i + 1 <= idx ? "on" : ""} />
        ))}
      </div>
    </>
  );
}
