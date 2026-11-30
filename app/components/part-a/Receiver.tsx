"use client";

import { useEffect, useState } from "react";
import { useSceneHints } from "./SceneHints";
import { lines, usePartAAudio } from "./audio";
import styles from "./Receiver.module.css";

type ReceiverProps = { muted: boolean; connected: boolean; onConnect: () => void };
const ELIAS_MESSAGE = lines.contact;

export default function Receiver({ muted, connected, onConnect }: ReceiverProps) {
  // Integer tenths avoid floating-point equality errors at 104.4 MHz.
  const [frequency, setFrequency] = useState(connected ? 1044 : 995);
  const [dialogueDone, setDialogueDone] = useState(false);
  const audio = usePartAAudio();
  const hints = useSceneHints({ tune: "Drag toward the strongest signal. Use arrows or ± for one small step." },
    connected ? "Frequency locked." : "Drag the needle. Tap ± to fine-tune.");

  const strength = Math.round(Math.max(0, 1 - Math.abs(frequency - 1044) / 35) * 100);

  useEffect(() => {
    audio?.static(muted || connected ? 0 : 1 - strength / 100);
    return () => audio?.static(0);
  }, [audio, strength, muted, connected]);
  useEffect(() => {
    if (!connected || dialogueDone) return;
    let live = true;
    if (muted) { const timer = window.setTimeout(() => { if (live) setDialogueDone(true); }, 3500); return () => { live = false; window.clearTimeout(timer); }; }
    void audio?.speak("contact").then(() => { if (live) setDialogueDone(true); });
    return () => { live = false; };
  }, [connected, dialogueDone, muted, audio]);
  function tune(value: number) {
    const next = Math.max(880, Math.min(1080, value));

    setFrequency(next);
    if (next === 1044 && !connected) onConnect();
  }

  return (
    <section className={styles.radio} aria-label="Analog emergency receiver">
      <div className={styles.heading}><span>FIELD RECEIVER / FM</span><span>{connected ? "LOCKED" : "SEARCH"}</span></div>
      <div className={styles.instrument}>
        <div className={styles.readout}>
          <output htmlFor="receiver-frequency">{(frequency / 10).toFixed(1)} <small>MHz</small></output>
          <label htmlFor="receiver-signal">SIGNAL {connected ? 100 : strength}%</label>
          <meter id="receiver-signal" min={0} max={100} value={connected ? 100 : strength}>{strength}%</meter>
        </div>
      </div>
      <label className={styles.label} htmlFor="receiver-frequency">Tuning frequency</label>
      <div className={styles.scale}>
        <div className={styles.markings} aria-hidden="true">
          {[88, 93, 98, 103, 108].map((mhz, index) => (
            <span key={mhz} style={{ left: `${index * 25}%` }}>{mhz}</span>
          ))}
        </div>
        <input
          {...hints.bind("tune", !connected)}
          className={styles.slider}
          id="receiver-frequency"
          type="range"
          min={880}
          max={1080}
          step={1}
          value={frequency}
          disabled={connected}
          onChange={(event) => tune(Number(event.target.value))}
          aria-valuetext={`${(frequency / 10).toFixed(1)} megahertz`}
          aria-describedby={connected ? "receiver-clue" : hints.bind("tune")["aria-describedby"] + " receiver-clue"}
        />
      </div>
      <div className={styles.adjust}>
        <button type="button" disabled={connected || frequency === 880} onClick={() => tune(frequency - 1)} aria-label="Tune down 0.1 megahertz">− 0.1</button>
        <span>MHz</span>
        <button type="button" disabled={connected || frequency === 1080} onClick={() => tune(frequency + 1)} aria-label="Tune up 0.1 megahertz">+ 0.1</button>
      </div>
      {!connected && hints.caption}
      <p id="receiver-clue" className={styles.clue}>A scratched service note: “Past one-oh-four. Four small clicks.”</p>
      <p className={styles.subtitle} role="status">{connected ? `Elias: “${ELIAS_MESSAGE}”` : strength > 85 ? "[Static fades] A voice is almost clear. Adjust by one small step." : strength > 40 ? "[Broken voice] …hear… me…? The signal is getting stronger." : "[Broadband static] No clear voice. Try a higher frequency."}</p>
      {connected && <p className={styles.clue}>The emergency door release is now available. Open the elevator doors, then enter the service corridor.</p>}
      {connected && !dialogueDone && <div className={styles.adjust}><button type="button" onClick={() => { /* The active recording finishes naturally. */ }}>Continue dialogue</button><button type="button" onClick={() => { audio?.stopSpeech(); setDialogueDone(true); }}>Skip dialogue</button></div>}
    </section>
  );
}
