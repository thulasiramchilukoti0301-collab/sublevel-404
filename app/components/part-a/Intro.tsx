"use client";

import { useEffect, useRef, useState } from "react";
import type { PartAAudio } from "./audio";
import styles from "./Intro.module.css";

type IntroProps = { audio: PartAAudio; onEnter: () => void };

const frames = [
  { label: "FACILITY RECORDING // 001", text: "Every destination was recorded. Every route was accounted for." },
  { label: "CRITICAL DIRECTORY FAILURE // 02:14 AM", text: "Until one night, an entire floor vanished from the system." },
  { label: "UNREGISTERED DESTINATION DETECTED", text: "Your request for a missing page has reopened the route. Something below is still transmitting." },
];

export default function Intro({ audio, onEnter }: IntroProps) {
  const [frame, setFrame] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    audio.setScene(["prologue", "failure", "prologue-signal", "prologue-title"][frame]);
    audio.static(frame === 2 ? .12 : 0);
    timers.current = frame < 3 ? [window.setTimeout(() => setFrame(value => Math.min(3, value + 1)), 4000)] : [];
    return () => { timers.current.forEach(window.clearTimeout); audio.static(0); };
  }, [audio, frame]);

  function advance() {
    timers.current.forEach(window.clearTimeout);
    setFrame(value => Math.min(3, value + 1));
  }

  function skip() {
    timers.current.forEach(window.clearTimeout);
    setFrame(3);
    audio.static(0);
    audio.setScene("prologue-title");
  }

  return (
    <section className={styles.intro} data-frame={frame} aria-label="Facility recording prologue">
      <div className={styles.backdrop} aria-hidden="true" />
      <div className={styles.texture} aria-hidden="true" />
      {frame < 3 && <button className={styles.advance} type="button" onClick={advance} aria-label="Continue to next recording frame" />}
      <div className={styles.panel} aria-live="polite">
        {frame < 3 ? (
          <>
            <p className={styles.label}>{frames[frame].label}</p>
            <p className={styles.story} key={frame}>{frames[frame].text}</p>
          </>
        ) : (
          <>
            <p className={styles.label}>UNKNOWN TRANSMISSION RECOVERED</p>
            <h1>SUBLEVEL <span>404</span></h1>
            <p className={styles.story}>Some things are lost. Others are waiting to be found.</p>
            <button className={styles.enter} type="button" onClick={onEnter}>Enter service elevator <span aria-hidden="true">→</span></button>
          </>
        )}
      </div>
      {frame < 3 && <button className={styles.skip} type="button" onClick={skip}>Skip intro</button>}
    </section>
  );
}
