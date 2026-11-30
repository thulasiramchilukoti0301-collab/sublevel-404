"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { PartProps } from "../shared/types";
import styles from "./PartA.module.css";
import Receiver from "./Receiver";
import Corridor from "./Corridor";

type Phase = "boarding" | "descending" | "failure" | "stopped" | "receiver-ready";
type ReceiverState = "locked" | "available" | "lifted";

const narration: Record<Phase, string> = {
  boarding: "Service elevator. The doors are closing behind you.",
  descending: "Descending to the research levels.",
  failure: "Power interruption. Emergency brakes engaged.",
  stopped: "The elevator has stopped at an unlisted floor.",
  "receiver-ready": "Emergency power restored. The receiver beside the doors is now available.",
};

export default function PartA({ muted, onComplete }: PartProps) {
  const root = useRef<HTMLElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const leftDoor = useRef<HTMLDivElement>(null);
  const rightDoor = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const emergency = useRef<HTMLDivElement>(null);
  const sound = useRef<{ context: AudioContext; gain: GainNode; oscillator: OscillatorNode } | null>(null);
  const [phase, setPhase] = useState<Phase>("boarding");
  const [floor, setFloor] = useState("00");
  const [receiver, setReceiver] = useState<ReceiverState>("locked");
  const [notice, setNotice] = useState("");
  const [connected, setConnected] = useState(false);
  const [doors, setDoors] = useState<"closed" | "opening" | "open">("closed");
  const [inCorridor, setInCorridor] = useState(false);

  useEffect(() => {
    if (doors !== "opening") return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animation = gsap.timeline({ onComplete: () => setDoors("open") });
    animation.to(leftDoor.current, { xPercent: -100, duration: preference.matches ? 0 : 1.6, ease: "power2.inOut" })
      .to(rightDoor.current, { xPercent: 100, duration: preference.matches ? 0 : 1.9, ease: "power2.inOut" }, 0);
    const finish = () => { if (preference.matches) animation.progress(1); };
    preference.addEventListener("change", finish);
    return () => { animation.kill(); preference.removeEventListener("change", finish); };
  }, [doors]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = preference.matches;
    const context = gsap.context(() => {
      const timeline = gsap.timeline();
      timeline
        .fromTo(leftDoor.current, { xPercent: -95 }, { xPercent: 0, duration: reduced ? 0 : 1.8, ease: "power2.inOut" }, 0.5)
        .fromTo(rightDoor.current, { xPercent: 95 }, { xPercent: 0, duration: reduced ? 0 : 2, ease: "power2.inOut" }, 0.5)
        .call(() => setPhase("descending"))
        .call(() => setFloor("-01"), [], "+=0.8")
        .call(() => setFloor("-02"), [], "+=1")
        .call(() => setFloor("-03"), [], "+=1")
        .call(() => { setFloor("4_4"); setPhase("failure"); }, [], "+=1")
        .call(() => setFloor("E04"), [], "+=0.45")
        .call(() => setFloor("404"), [], "+=0.45")
        .to(light.current, { opacity: 0.08, duration: reduced ? 0 : 0.7 })
        .call(() => setPhase("stopped"))
        .to(emergency.current, { opacity: 1, duration: reduced ? 0 : 1.4 }, "+=0.7")
        .to(leftDoor.current, { xPercent: -7, duration: reduced ? 0 : 0.7, ease: "power3.out" })
        .to(rightDoor.current, { xPercent: 5, duration: reduced ? 0 : 0.9, ease: "power3.out" }, "<0.2")
        .call(() => { setReceiver("available"); setPhase("receiver-ready"); });

      if (!reduced) {
        timeline.to(camera.current, { y: 1.5, duration: 0.15, repeat: 17, yoyo: true, ease: "sine.inOut" }, 2.6);
        timeline.to(camera.current, { x: 3, y: -2, rotation: 0.15, duration: 0.09, repeat: 5, yoyo: true }, 6.5);
        timeline.to(camera.current, { x: 0, y: 0, rotation: 0, duration: 0.4 }, 7.1);
      }
      const onPreferenceChange = () => {
        if (preference.matches) {
          timeline.progress(1);
          gsap.set(camera.current, { x: 0, y: 0, rotation: 0 });
        }
      };
      preference.addEventListener("change", onPreferenceChange);
      return () => preference.removeEventListener("change", onPreferenceChange);
    }, root);
    return () => context.revert();
  }, []);

  useEffect(() => {
    const audio = sound.current;
    if (!audio) return;
    audio.gain.gain.setTargetAtTime(muted || inCorridor ? 0 : phase === "descending" ? 0.025 : 0.008, audio.context.currentTime, 0.15);
    audio.oscillator.frequency.setTargetAtTime(phase === "descending" ? 48 : 60, audio.context.currentTime, 0.2);
  }, [muted, phase, inCorridor]);

  useEffect(() => () => {
    sound.current?.oscillator.stop();
    void sound.current?.context.close();
    sound.current = null;
  }, []);

  // Browsers permit audio only after user input. The scene remains fully usable silently.
  function enableAudio() {
    if (muted) return;
    try {
      if (!sound.current) {
        const context = new AudioContext();
        const gain = context.createGain();
        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.value = phase === "descending" ? 48 : 60;
        gain.gain.value = 0.008;
        oscillator.connect(gain).connect(context.destination);
        oscillator.start();
        sound.current = { context, gain, oscillator };
      }
      void sound.current.context.resume().catch(() => {});
    } catch {
      // Audio is optional on devices that do not support Web Audio.
    }
  }

  function handleControl(action: "door" | "alarm") {
    enableAudio();
    if (action === "door" && connected) {
      if (doors === "closed") setDoors("opening");
      setNotice("Emergency release engaged. Enter the service corridor when the doors are open.");
      return;
    }
    setNotice(action === "door"
      ? phase === "boarding" || phase === "descending"
        ? "Door interlock active. Please wait until the elevator stops."
        : "Door release locked. Lift the emergency receiver and find a clear signal first."
      : "Emergency call registered. No response from the control room.");
  }

  function handleReceiver() {
    enableAudio();
    setReceiver((value) => value === "lifted" ? "available" : "lifted");
    setNotice(receiver === "lifted" ? "Receiver returned to its cradle." : "You lift the receiver. Only a low carrier tone answers.");
  }

  if (inCorridor) return <div className={styles.stage}><Corridor muted={muted} onComplete={onComplete} /></div>;

  return (
    <div className={styles.stage}>
    <section ref={root} className={styles.scene} data-phase={phase} data-receiver={receiver} aria-label="Part A: service elevator" onPointerDown={enableAudio}>
      <div className={styles.topline}><span>SERVICE LIFT / 04</span><span>CAPACITY 800 KG</span></div>
      <div ref={camera} className={styles.camera} aria-hidden="true">
        <div className={styles.ceiling} />
        <div className={styles.leftWall} />
        <div className={styles.rightWall} />
        <div className={styles.floor} />
        <div className={styles.backWall} />
        <div className={styles.doorFrame}>
          <div className={styles.corridor}><span>RESTRICTED<br />LEVEL 404</span></div>
          <div ref={leftDoor} className={styles.leftDoor}><span>STAND CLEAR</span></div>
          <div ref={rightDoor} className={styles.rightDoor}><span>OF DOORS</span></div>
        </div>
        <div className={styles.railLeft} /><div className={styles.railRight} />
        <div ref={light} className={styles.overhead} />
        <div ref={emergency} className={styles.emergency} />
        <div className={styles.vignette} />
      </div>
      <div className={styles.indicator} aria-label={phase === "failure" ? "Floor indicator malfunction" : `Floor ${floor}`}>
        <span className={styles.indicatorLabel}>LEVEL</span>
        <span className={styles.digits} aria-hidden="true">{floor}</span>
        <span className={styles.direction} aria-hidden="true">{phase === "descending" ? "▼" : "—"}</span>
      </div>
      <div className={styles.panel} aria-label="Elevator controls">
        <span className={styles.panelLabel}>SERVICE<br />CONTROL</span>
        <button type="button" className={styles.metalButton} onClick={() => handleControl("door")} aria-label="Open elevator doors"><span aria-hidden="true">◀ | ▶</span></button>
        <button type="button" className={styles.alarmButton} onClick={() => handleControl("alarm")} aria-label="Call emergency assistance"><span aria-hidden="true">◉</span><small>ALARM</small></button>
        <span className={styles.serial}>EL–04 / B</span>
      </div>
      <div className={styles.receiverPanel}>
        <span className={styles.panelLabel}>EMERGENCY<br />TELEPHONE</span>
        <button type="button" className={styles.receiver} disabled={receiver === "locked"} aria-label={receiver === "lifted" ? "Replace emergency receiver" : "Lift emergency receiver"} aria-pressed={receiver === "lifted"} onClick={handleReceiver}>
          <svg viewBox="0 0 64 140" aria-hidden="true"><path d="M21 9 Q5 9 5 28 L10 45 L24 41 L22 29 Q19 26 23 25 L31 25 L31 112 L23 112 Q19 111 22 108 L24 96 L10 92 L5 111 Q5 131 21 131 L40 131 Q53 131 53 116 L53 24 Q53 9 40 9 Z" fill="currentColor" stroke="#666d68" strokeWidth="2" /></svg>
        </button>
        <span className={styles.receiverLamp} data-ready={receiver !== "locked"} />
        <span className={styles.serial}>{receiver === "locked" ? "NO POWER" : receiver === "lifted" ? "LINE OPEN" : "LIFT TO CALL"}</span>
      </div>
      <div className={styles.caption}>
        <p className={styles.chapter}>01 / THE DESCENT</p>
        <p role="status" aria-live="polite">{narration[phase]}</p>
        <p role="status">{notice}</p><span className={styles.hint}>{receiver === "locked" ? "Automatic descent · controls respond to click, Enter or Space" : "Use the receiver beside the doors"} · {muted ? "Audio muted" : "Audio enabled"}</span>
        {connected && doors !== "open" && <button className={styles.proceed} type="button" disabled={doors === "opening"} onClick={() => handleControl("door")}>{doors === "opening" ? "Opening doors…" : "Open elevator doors"}</button>}
        {doors === "open" && <button className={styles.proceed} type="button" onClick={() => { setInCorridor(true); setReceiver("available"); }}>Enter the service corridor</button>}
      </div>
    </section>
    {receiver === "lifted" && !inCorridor && <Receiver muted={muted} connected={connected} onConnect={() => { setConnected(true); setNotice("Elias is connected. The emergency door release is available."); }} />}
    </div>
  );
}
