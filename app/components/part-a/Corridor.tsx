"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import type { PartProps } from "../shared/types";
import { corridorReducer, initialCorridor, type CorridorAction } from "./corridor-state";
import styles from "./Corridor.module.css";

const descriptions = {
  threshold: { title: "Beyond the lift", text: "Cold air slips through the door. Ahead, a maintenance junction splits around a concrete column.", warning: "Keep the receiver close. And stay out of the bright light.", sound: "[Distant footsteps. Two slow impacts, then silence.]" },
  junction: { title: "The maintenance junction", text: "A loose steel brace rests beside a service trolley. Beyond it, a tall shape stands beneath a failing strip light.", warning: "Something is moving. That brace could hold a door shut. Take it if you plan to stand your ground.", sound: "[Metal scrapes against concrete.]" },
  encounter: { title: "It has seen you", text: "The shape unfolds into the corridor. Its shoulders catch the light; its arms hang too low. A fire door stands between you and it.", warning: "Don't try to overpower it. Brace the fire door—or run for the dark maintenance alcove.", sound: "[Footsteps grow closer. The strip light dims.]" },
  fleeing: { title: "Choose your cover", text: "You retreat around the column. A green EXIT lamp illuminates a locked grille. The unlit maintenance alcove is open.", warning: "Not the exit sign. The grille is locked. Get into the dark and stay low.", sound: "[Heavy steps follow. Your breathing fills the receiver.]" },
  safe: { title: "A moment of quiet", text: "", warning: "It's passed you. There's a maintenance tray nearby. Look for access credentials.", sound: "[The footsteps recede. A loose pipe ticks overhead.]" },
  failed: { title: "Cut off", text: "", warning: "Back to the junction. You can do this. Use the surroundings.", sound: "[A burst of static. The encounter resets when you are ready.]" },
  keycard: { title: "Maintenance access", text: "Under a folded inspection sheet lies a worn keycard. Turn it over to inspect its magnetic strip and access markings.", warning: "That's it. Take the card. You'll need it for the next door.", sound: "[The corridor is quiet.]" },
  collected: { title: "Keycard secured", text: "You slip the maintenance keycard into your pocket. The passage beyond the service bay is clear.", warning: "That card still works. There's a maintenance records room beyond the service corridor. I used to work there. Find it.", sound: "[104.4 MHz · signal stable]" },
};

export default function Corridor({ muted, onComplete }: PartProps) {
  const [state, dispatch] = useReducer(corridorReducer, initialCorridor);
  const scene = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const [figureSrc, setFigureSrc] = useState("/assets/part-a/creature.png");
  const completed = useRef(false);
  const keycard = useRef<HTMLDivElement>(null);
  const [cardBack, setCardBack] = useState(false);
  const { step, hasBrace, route } = state;
  const encounter = step === "encounter" || step === "fleeing";
  const safe = step === "safe" || step === "keycard" || step === "collected";
  const copy = descriptions[step];

  useEffect(() => {
    if (step !== "collected") return;
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(keycard.current, { y: -18, scale: 1.06, rotation: -3 }, { y: 0, scale: 1, rotation: 0, duration: 0.7, ease: "power2.out" });
    });
    return () => motion.revert();
  }, [step]);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(scene.current, { scale: 1.035, x: step === "fleeing" ? -12 : 0 }, { scale: 1, x: 0, duration: 0.8, ease: "power2.out" });
      if (step === "encounter") {
        gsap.fromTo("[data-creature]", { scale: 0.55, opacity: 0.3 }, { scale: 1, opacity: 1, duration: 5, ease: "power1.inOut" });
      }
    }, scene);
    return () => motion.revert();
  }, [step]);

  useEffect(() => {
    if (muted || step === "failed" || step === "keycard" || step === "collected") return;
    let context: AudioContext | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    const voices = new Set<OscillatorNode>();
    try {
      context = new AudioContext();
      audio.current = context;
      const current = context;
      const footstep = () => {
        if (current.state !== "running") return;
        const oscillator = current.createOscillator();
        const volume = current.createGain();
        oscillator.frequency.setValueAtTime(encounter ? 64 : 44, current.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(25, current.currentTime + 0.18);
        volume.gain.setValueAtTime(0.001, current.currentTime);
        volume.gain.linearRampToValueAtTime(encounter ? 0.065 : 0.025, current.currentTime + 0.025);
        volume.gain.exponentialRampToValueAtTime(0.001, current.currentTime + 0.22);
        oscillator.connect(volume).connect(current.destination);
        voices.add(oscillator);
        oscillator.onended = () => { voices.delete(oscillator); oscillator.disconnect(); volume.disconnect(); };
        oscillator.start();
        oscillator.stop(current.currentTime + 0.25);
      };
      void current.resume().catch(() => {});
      timer = setInterval(footstep, encounter ? 850 : 2200);
    } catch {
      // Subtitles communicate every audio cue on silent or unsupported devices.
    }
    return () => {
      if (timer) clearInterval(timer);
      for (const voice of voices) voice.stop();
      void context?.close().catch(() => {});
      audio.current = null;
    };
  }, [muted, step, encounter]);

  function act(action: CorridorAction) {
    if (!muted) void audio.current?.resume().catch(() => {});
    dispatch(action);
  }

  const text = step === "safe"
    ? route === "fight"
      ? "You jam the steel brace beneath the fire-door handle. The frame shudders once, then holds. You slip into the maintenance bay. A paper corner protrudes from a tray."
      : "You crouch behind the maintenance cabinet. The silhouette passes the alcove without turning. When its steps fade, you notice a paper-filled tray beside you."
    : step === "failed"
      ? route === "fight"
        ? "Without a brace, the fire door swings inward. You stumble back before the shape reaches you. The junction is your last safe point."
        : "The exit grille will not move. You are trapped in its pool of light. Retreat to the junction and choose another route."
      : copy.text;

  return (
    <section className={styles.corridor} data-step={step} aria-label="Service corridor encounter">
      <div className={styles.scene} ref={scene} aria-hidden="true">
        <div className={styles.depth}>
          <div className={styles.ceiling} /><div className={styles.floor} />
          <div className={styles.wallLeft} /><div className={styles.wallRight} />
          <div className={styles.frameOne} /><div className={styles.frameTwo} /><div className={styles.frameThree} />
          <div className={styles.pipes} /><div className={styles.light} />
          <div className={styles.exit}>EXIT →<br /><small>GRILLE LOCKED</small></div>
          <div className={styles.alcove}>MAINTENANCE</div>
          <div className={styles.backplate} />
          {(step === "junction" || encounter) && (
            <div data-creature className={styles.creature}>
              <Image src={figureSrc} alt="" fill unoptimized className={styles.figureArt}
                onError={() => setFigureSrc("/assets/part-a/corridor-figure.svg")} />
            </div>
          )}
          <div className={styles.mist} /><div className={styles.shade} />
        </div>
        {safe && <div className={styles.tray}><span>MAINT. / 03</span>{step === "keycard" && <div className={styles.card}>03<br /><small>ACCESS</small></div>}</div>}
      </div>
      <div className={styles.topbar}><span>02 / SERVICE CORRIDOR</span><span>104.4 MHz</span></div>
      <div className={styles.story}>
        <p className={styles.location}>{safe ? "MAINTENANCE BAY" : step === "threshold" ? "LIFT THRESHOLD" : "JUNCTION C–04"}{hasBrace && !safe ? " · STEEL BRACE CARRIED" : ""}</p>
        <h2 tabIndex={-1} ref={heading}>{copy.title}</h2>
        <p>{text}</p>
        {(step === "keycard" || step === "collected") && <section className={styles.inspection} aria-label="Maintenance keycard inspection">
          <div ref={keycard} className={styles.physicalCard} data-back={cardBack}>
            <span className={styles.cardIssuer}>SUBLEVEL / FACILITIES</span>
            {cardBack ? <><div className={styles.magneticStrip} /><p>Magnetic strip intact</p><small>AUTHORIZED ACCESS: MAINTENANCE RECORDS<br />RETURN TO FACILITIES CONTROL</small></> : <><span className={styles.cardChip} aria-hidden="true" /><h3>Maintenance Access</h3><p>Clearance Level <strong>03</strong></p><span className={styles.cardSerial}>MA–03 / 1044 / FACILITY USE ONLY</span></>}
          </div>
          {step === "keycard" && <button type="button" className={styles.inspectButton} aria-pressed={cardBack} onClick={() => setCardBack((back) => !back)}>{cardBack ? "View card front" : "Turn card over"}</button>}
          {step === "collected" && <p className={styles.inventory} role="status">✓ Added to inventory: Maintenance Access — Clearance Level 03</p>}
        </section>}
        <div className={styles.receiver}><span>ELIAS / RECEIVER</span><p>“{copy.warning}”</p></div>
        <p className={styles.sound} role="status">{copy.sound}</p>
        <div className={styles.choices}>
          {step === "threshold" && <button onClick={() => act("advance")}>Walk to the junction</button>}
          {step === "junction" && <>
            <button disabled={hasBrace} onClick={() => act("take-brace")}>{hasBrace ? "Steel brace carried" : "Take the steel brace"}</button>
            <button onClick={() => act("advance")}>Move past the column</button>
          </>}
          {step === "encounter" && <>
            <button onClick={() => act("fight")}>Stand your ground — {hasBrace ? "brace the fire door" : "hold the door bare-handed"}</button>
            <button onClick={() => act("flee")}>Flee around the column</button>
          </>}
          {step === "fleeing" && <>
            <button onClick={() => act("hide")}>Hide in the dark alcove</button>
            <button onClick={() => act("exit")}>Try the illuminated exit</button>
          </>}
          {step === "failed" && <button onClick={() => act("retry")}>Retry from the junction</button>}
          {step === "safe" && <button onClick={() => act("inspect")}>Search the maintenance tray</button>}
          {step === "keycard" && <button onClick={() => act("collect")}>Collect maintenance keycard</button>}
          {step === "collected" && <button onClick={() => { if (!completed.current) { completed.current = true; onComplete(); } }}>Continue with the keycard</button>}
        </div>
        <p className={styles.hint}>Choose at your own pace · Tab to select · Enter or Space to act</p>
      </div>
    </section>
  );
}
