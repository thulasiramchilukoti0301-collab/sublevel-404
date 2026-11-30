"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import type { PartProps } from "../shared/types";
import { corridorReducer, initialCorridor, type CorridorAction } from "./corridor-state";
import { useSceneHints } from "./SceneHints";
import { lines, usePartAAudio } from "./audio";
import styles from "./Corridor.module.css";

const descriptions = {
  threshold: { title: "Beyond the lift", text: "Cold air slips through the door. Ahead, a maintenance junction splits around a concrete column.", warning: "Keep the receiver close. And stay out of the bright light.", sound: "[Distant footsteps. Two slow impacts, then silence.]" },
  junction: { title: "The maintenance junction", text: "A loose steel brace rests beside a service trolley. Beyond it, a tall shape stands beneath a failing strip light.", warning: "Something is moving. That brace could hold a door shut. Take it if you plan to stand your ground.", sound: "[Metal scrapes against concrete.]" },
  encounter: { title: "It has seen you", text: "The shape unfolds into the corridor. Its shoulders catch the light; its arms hang too low. A fire door stands between you and it.", warning: lines.warning, sound: "[Footsteps grow closer. The strip light dims.]" },
  fleeing: { title: "Choose your cover", text: "You retreat around the column. A green EXIT lamp illuminates a locked grille. The unlit maintenance alcove is open.", warning: "Not the exit sign. The grille is locked. Get into the dark and stay low.", sound: "[Heavy steps follow. Your breathing fills the receiver.]" },
  safe: { title: "A moment of quiet", text: "", warning: "It's passed you. There's a maintenance tray nearby. Look for access credentials.", sound: "[The footsteps recede. A loose pipe ticks overhead.]" },
  failed: { title: "Cut off", text: "", warning: "Back to the junction. You can do this. Use the surroundings.", sound: "[A burst of static. The encounter resets when you are ready.]" },
  keycard: { title: "Maintenance access", text: "Under a folded inspection sheet lies a worn keycard. Turn it over to inspect its magnetic strip and access markings.", warning: "That's it. Take the card. You'll need it for the next door.", sound: "[The corridor is quiet.]" },
  collected: { title: "Keycard secured", text: "You slip the maintenance keycard into your pocket. The passage beyond the service bay is clear.", warning: lines.keycard, sound: "[104.4 MHz · signal stable]" },
};

export default function Corridor({ onComplete, muted }: PartProps) {
  const [state, dispatch] = useReducer(corridorReducer, initialCorridor);
  const scene = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const audio = usePartAAudio();
  const [figureSrc, setFigureSrc] = useState("/assets/part-a/creature.png");
  const completed = useRef(false);
  const keycard = useRef<HTMLDivElement>(null);
  const [cardBack, setCardBack] = useState(false);
  const [dialogueDone, setDialogueDone] = useState(false);
  const { step, hasBrace, route } = state;
  const encounter = step === "encounter" || step === "fleeing";
  const safe = step === "safe" || step === "keycard" || step === "collected";
  const guidance: Record<string, string> = {};
  switch (step) {
    case "threshold": guidance.advance = "Follow the service passage to the column."; break;
    case "junction":
      guidance.brace = "Carry the loose brace to secure the fire door.";
      guidance.advance = "Leave the trolley and approach the column.";
      break;
    case "encounter":
      guidance.fight = hasBrace ? "Wedge the fire door with your brace." : "The door has no brace to hold it.";
      guidance.flee = "Break line of sight around the column.";
      break;
    case "fleeing":
      guidance.hide = "The alcove is beyond the reach of the light.";
      guidance.exit = "A locked grille blocks the illuminated exit.";
      break;
    case "safe": guidance.inspect = "Look beneath the folded inspection sheet."; break;
    case "keycard":
      guidance.flip = cardBack ? "Read the clearance on the front." : "Inspect the magnetic strip.";
      guidance.collect = "Pocket the card for the records room.";
      break;
    case "collected": guidance.proceed = "Carry your clearance into the lower level."; break;
  }
  const hints = useSceneHints(guidance, Object.values(guidance).join(" "));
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
    }, scene);
    return () => motion.revert();
  }, [step]);

  useEffect(() => {
    audio?.setScene(step);
    if (step !== "encounter" && step !== "collected") return;
    let live = true;
    const clip = step === "encounter" ? "warning" : "keycard";
    if (muted) { const timer = window.setTimeout(() => { if (live) setDialogueDone(true); }, 3500); return () => { live = false; window.clearTimeout(timer); }; }
    void audio?.speak(clip).then(() => { if (live) setDialogueDone(true); });
    return () => { live = false; };
  }, [audio, step, muted]);
  useEffect(() => { setDialogueDone(false); }, [step]);
  function act(action: CorridorAction) {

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
      <div className={styles.scene} ref={scene}>
        <div className={styles.depth} aria-hidden="true">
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
        {safe && <div className={styles.tray} aria-hidden="true"><span>MAINT. / 03</span>{step === "keycard" && <div className={styles.card}>03<br /><small>ACCESS</small></div>}</div>}
        {step === "safe" && <button type="button" className={styles.trayHotspot} {...hints.bind("inspect")} onClick={() => act("inspect")} aria-label="Inspect the maintenance tray" />}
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
          {step === "keycard" && <button type="button" {...hints.bind("flip")} className={styles.inspectButton} aria-pressed={cardBack} onClick={() => setCardBack((back) => !back)}>{cardBack ? "View card front" : "Turn card over"}</button>}
          {step === "collected" && <p className={styles.inventory} role="status">✓ Added to inventory: Maintenance Access — Clearance Level 03</p>}
        </section>}
        <div className={styles.receiver}><span>ELIAS / RECEIVER</span><p>“{copy.warning}”</p></div>
        <p className={styles.sound} role="status">{copy.sound}</p>
        {(step === "encounter" || step === "collected") && !dialogueDone && <div className={styles.choices}><button type="button" onClick={() => { /* Let the active clip finish. */ }}>Continue dialogue</button><button type="button" onClick={() => { audio?.stopSpeech(); setDialogueDone(true); }}>Skip dialogue</button></div>}
        <div className={styles.choices}>
          {step === "threshold" && <button {...hints.bind("advance")} onClick={() => act("advance")}>Walk to the junction</button>}
          {step === "junction" && <>
            <button disabled={hasBrace} {...hints.bind("brace")} onClick={() => act("take-brace")}>{hasBrace ? "Steel brace carried" : "Take the steel brace"}</button>
            <button {...hints.bind("advance")} onClick={() => act("advance")}>Move past the column</button>
          </>}
          {step === "encounter" && <>
            <button {...hints.bind("fight")} onClick={() => act("fight")}>Stand your ground — {hasBrace ? "brace the fire door" : "hold the door bare-handed"}</button>
            <button {...hints.bind("flee")} onClick={() => act("flee")}>Flee around the column</button>
          </>}
          {step === "fleeing" && <>
            <button {...hints.bind("hide")} onClick={() => act("hide")}>Hide in the dark alcove</button>
            <button {...hints.bind("exit")} onClick={() => act("exit")}>Try the illuminated exit</button>
          </>}
          {step === "failed" && <button onClick={() => act("retry")}>Retry from the junction</button>}
          {step === "safe" && <button {...hints.bind("inspect")} onClick={() => act("inspect")}>Search the maintenance tray</button>}
          {step === "keycard" && <button {...hints.bind("collect")} onClick={() => act("collect")}>Collect maintenance keycard</button>}
          {step === "collected" && <button {...hints.bind("proceed")} onClick={() => { if (!completed.current) { completed.current = true; onComplete(); } }}>Continue with the keycard</button>}
        </div>
        {hints.caption}
      </div>
    </section>
  );
}
