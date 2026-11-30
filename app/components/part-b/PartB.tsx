"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import type { PartProps } from "../shared/types";
import elevatorStyles from "../part-a/PartA.module.css";
import styles from "./PartB.module.css";

const dialogue = ["You found the card? Good.", "Listen carefully. There's a maintenance records room beyond the service corridor.", "I used to work there.", "You'll find something that can help us."];
const mapDialogue = ["You found the schematic. Good.", "The archive terminal... that's our way out.", "But it hasn't had power in years.", "Look at the map. There should be an auxiliary control room connected to the archive.", "If we can restore its power, we might finally have a way out of here."];
const controlDialogue = ["You're in the auxiliary control room.", "That panel controls what's left of the emergency power supply.", "Don't activate everything. The system won't hold.", "Check the schematic. Find the circuit connected to the archive.", "That's the only one we need."];
const restoredDialogue = ["That's it...", "I can feel it.", "The archive is awake again.", "Go there. Everything we need should still be inside."];
const personnelDialogue = ["You found my record.", "I didn't think any of those files would still exist."];
const archiveDialogue = ["I remember the alarms.", "Everyone was trying to get out.", "I thought I could repair the directory before the system collapsed.", "I told them I'd follow.", "But I never did.", "I don't know how long I've been here."];
const revelationDialogue: Record<number, string> = {
  3: "Please...", 4: "Don't be afraid.", 5: "I know what I look like.",
  9: "When the system collapsed, I was still connected to the directory.",
  10: "Everything around me disappeared.", 11: "But somehow... I remained.",
  12: "I tried to find a way out.", 13: "Every time someone came here, I tried to reach them.",
  14: "But they only saw what the system had turned me into.",
  15: "I wasn't trying to hurt you.", 16: "I was trying to show you the way.",
  17: "The directory isn't the only thing that's broken.", 18: "My record is still here.",
  19: "Unresolved. Incomplete.", 20: "Maybe that's why I can't leave.",
  22: "Maybe you can finish what I started.",
};
const recoveryMessages = ["RECOVERY AUTHORIZED", "ESTABLISHING SYSTEM CONNECTION...", "RECONSTRUCTING DIRECTORY INDEX...", "RESTORING MISSING ROUTES...", "RESOLVING PERSONNEL SIGNATURE...", "RECOVERING PERSONNEL RECORD: ELIAS..."];
const farewellDialogue = ["All these years, I thought I was waiting for someone to find their way out.", "I think I was waiting for someone to find me.", "Thank you."];
const incidentEntries = [
  ["ENTRY 01 — SYSTEM FAILURE", "The central navigation directory suffered a catastrophic corruption event. Multiple access routes became disconnected from the main system."],
  ["ENTRY 02 — EVACUATION", "Emergency evacuation was initiated. All personnel were instructed to leave the affected sublevel."],
  ["ENTRY 03 — FINAL MAINTENANCE LOG", "Maintenance engineer Elias remained behind to attempt manual directory recovery."],
  ["ENTRY 04 — CONNECTION LOST", "Recovery attempt interrupted. Communication with the engineer was lost.", "No confirmed evacuation record exists."],
];
type Inspection = "photo" | "notice" | "map" | null;
type Location = "records" | "corridor" | "aux-door" | "aux-room" | "archive-corridor" | "archive-door" | "archive-room" | "return-corridor" | "return-door" | "elevator-inside" | "ending";
type Circuit = "A" | "B" | "C";
type TerminalView = "menu" | "personnel" | "incident" | "recovery";

export default function PartB({ muted, onComplete }: PartProps) {
  const [frequency, setFrequency] = useState(995);
  const [radioOpen, setRadioOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [line, setLine] = useState(-1);
  const [finished, setFinished] = useState(false);
  const [atDoor, setAtDoor] = useState(false);
  const [hint, setHint] = useState(false);
  const [accessStep, setAccessStep] = useState(-1);
  const [inside, setInside] = useState(false);
  const [inspection, setInspection] = useState<Inspection>(null);
  const [mapOwned, setMapOwned] = useState(false);
  const [secondSignal, setSecondSignal] = useState(false);
  const [secondLocked, setSecondLocked] = useState(false);
  const [secondLine, setSecondLine] = useState(-1);
  const [secondFinished, setSecondFinished] = useState(false);
  const [location, setLocation] = useState<Location>("records");
  const [archivePower, setArchivePower] = useState(false);
  const [archiveWarning, setArchiveWarning] = useState(false);
  const [creatureVisible, setCreatureVisible] = useState(false);
  const [passageReady, setPassageReady] = useState(false);
  const [thirdSignal, setThirdSignal] = useState(false);
  const [thirdLocked, setThirdLocked] = useState(false);
  const [thirdLine, setThirdLine] = useState(-1);
  const [thirdFinished, setThirdFinished] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeCircuit, setActiveCircuit] = useState<Circuit | null>(null);
  const [circuitWarning, setCircuitWarning] = useState(false);
  const [restorationStep, setRestorationStep] = useState(-1);
  const [restoredLine, setRestoredLine] = useState(-1);
  const [restoredFinished, setRestoredFinished] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [bootStep, setBootStep] = useState(-1);
  const [terminalView, setTerminalView] = useState<TerminalView>("menu");
  const [personnelViewed, setPersonnelViewed] = useState(false);
  const [personnelLine, setPersonnelLine] = useState(-1);
  const [personnelReplyFinished, setPersonnelReplyFinished] = useState(false);
  const [incidentEntry, setIncidentEntry] = useState(-1);
  const [incidentViewed, setIncidentViewed] = useState(false);
  const [archiveSignal, setArchiveSignal] = useState(false);
  const [archiveLocked, setArchiveLocked] = useState(false);
  const [archiveLine, setArchiveLine] = useState(-1);
  const [archiveFinished, setArchiveFinished] = useState(false);
  const [suspenseStep, setSuspenseStep] = useState(-1);
  const [revelationPhase, setRevelationPhase] = useState(-1);
  const [revelationSkipped, setRevelationSkipped] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [directorySelected, setDirectorySelected] = useState(false);
  const [eliasSelected, setEliasSelected] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState(-1);
  const [directoryRestored, setDirectoryRestored] = useState(false);
  const [personnelRecovered, setPersonnelRecovered] = useState(false);
  const [eliasReleased, setEliasReleased] = useState(false);
  const [recoveryComplete, setRecoveryComplete] = useState(false);
  const [returnRouteUnlocked, setReturnRouteUnlocked] = useState(false);
  const [farewellLine, setFarewellLine] = useState(-1);
  const [farewellFinished, setFarewellFinished] = useState(false);
  const [elevatorCall, setElevatorCall] = useState<"idle" | "called" | "arrived" | "open">("idle");
  const [ascentStep, setAscentStep] = useState(-1);
  const [endingBeat, setEndingBeat] = useState(0);
  const [endingSkipped, setEndingSkipped] = useState(false);
  const depth = useRef<HTMLDivElement>(null);
  const passage = useRef<HTMLDivElement>(null);
  const revealedCreature = useRef<SVGSVGElement>(null);
  const audio = useRef<{ context: AudioContext; source: AudioBufferSourceNode; gain: GainNode } | null>(null);
  const completed = useRef(false);
  const tuningLocked = archiveSignal ? archiveLocked : thirdSignal ? thirdLocked : secondSignal ? secondLocked : locked;
  const strength = tuningLocked ? 100 : Math.round(Math.max(0, 1 - Math.abs(frequency - 1044) / 35) * 100);
  const recoveryRunning = recoveryStep >= 0 && !recoveryComplete;
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (location !== "return-door" || elevatorCall !== "called") return;
    const arrival = window.setTimeout(() => setElevatorCall("arrived"), reducedMotion() ? 250 : 1700);
    return () => window.clearTimeout(arrival);
  }, [location, elevatorCall]);
  useEffect(() => {
    if (location !== "return-door" || elevatorCall !== "arrived") return;
    const opening = window.setTimeout(() => setElevatorCall("open"), reducedMotion() ? 200 : 850);
    return () => window.clearTimeout(opening);
  }, [location, elevatorCall]);
  useEffect(() => {
    if (location !== "elevator-inside" || ascentStep < 0) return;
    if (ascentStep >= 8) { const end = window.setTimeout(() => setLocation("ending"), reducedMotion() ? 400 : 1800); return () => window.clearTimeout(end); }
    const durations = [1100, 950, 950, 1100, 1800, 2200, 1300, 2100];
    const next = window.setTimeout(() => setAscentStep(step => step + 1), reducedMotion() ? 250 : durations[ascentStep]);
    return () => window.clearTimeout(next);
  }, [location, ascentStep]);
  useEffect(() => {
    if (location !== "elevator-inside" || ascentStep < 1 || ascentStep > 5 || muted) return;
    let context: AudioContext | undefined; let oscillator: OscillatorNode | undefined;
    try { context = new AudioContext(); oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.type = "sine"; oscillator.frequency.value = 68; gain.gain.value = 0.009; oscillator.connect(gain).connect(context.destination); oscillator.start(); void context.resume().catch(() => {}); } catch { /* Captions and motion carry the ascent. */ }
    return () => { try { oscillator?.stop(); } catch { /* Audio may already have stopped. */ } void context?.close().catch(() => {}); };
  }, [location, ascentStep, muted]);
  useEffect(() => {
    if (location !== "ending" || endingBeat >= 4) return;
    const next = window.setTimeout(() => setEndingBeat(beat => beat + 1), reducedMotion() ? 100 : 480);
    return () => window.clearTimeout(next);
  }, [location, endingBeat]);

  useEffect(() => {
    if (!radioOpen || tuningLocked) return;
    const timer = window.setTimeout(() => setHint(true), 10000);
    return () => window.clearTimeout(timer);
  }, [radioOpen, tuningLocked]);
  useEffect(() => {
    if (!locked || finished) return;
    const timer = window.setTimeout(() => line < dialogue.length - 1 ? setLine(line + 1) : setFinished(true), line < 0 ? 900 : line === 1 ? 4400 : 3100);
    return () => window.clearTimeout(timer);
  }, [locked, line, finished]);
  useEffect(() => {
    if (!secondSignal || !secondLocked || secondFinished) return;
    const timer = window.setTimeout(() => secondLine < mapDialogue.length - 1 ? setSecondLine(secondLine + 1) : setSecondFinished(true), secondLine < 0 ? 900 : secondLine === 3 ? 4700 : 3200);
    return () => window.clearTimeout(timer);
  }, [secondSignal, secondLocked, secondLine, secondFinished]);
  useEffect(() => {
    if (!thirdSignal || !thirdLocked || thirdFinished) return;
    const timer = window.setTimeout(() => thirdLine < controlDialogue.length - 1 ? setThirdLine(thirdLine + 1) : setThirdFinished(true), thirdLine < 0 ? 900 : thirdLine === 1 ? 4300 : 3100);
    return () => window.clearTimeout(timer);
  }, [thirdSignal, thirdLocked, thirdLine, thirdFinished]);
  useEffect(() => {
    if (restorationStep < 0 || restorationStep >= 3) return;
    const timer = window.setTimeout(() => setRestorationStep(restorationStep + 1), restorationStep === 0 ? 1400 : 1700);
    return () => window.clearTimeout(timer);
  }, [restorationStep]);
  useEffect(() => {
    if (restorationStep !== 3 || archivePower) return;
    const timer = window.setTimeout(() => { setArchivePower(true); setRestoredLine(0); setPanelOpen(false); setRadioOpen(true); }, 1600);
    return () => window.clearTimeout(timer);
  }, [restorationStep, archivePower]);
  useEffect(() => {
    if (!archivePower || restoredFinished || restoredLine < 0) return;
    const timer = window.setTimeout(() => restoredLine < restoredDialogue.length - 1 ? setRestoredLine(restoredLine + 1) : setRestoredFinished(true), restoredLine === 1 ? 2400 : 3100);
    return () => window.clearTimeout(timer);
  }, [archivePower, restoredLine, restoredFinished]);
  useEffect(() => {
    if (!terminalOpen || bootStep < 0 || bootStep >= 4) return;
    const timer = window.setTimeout(() => setBootStep(bootStep + 1), 650);
    return () => window.clearTimeout(timer);
  }, [terminalOpen, bootStep]);
  useEffect(() => {
    if (!personnelViewed || personnelReplyFinished || personnelLine < 0) return;
    const timer = window.setTimeout(() => personnelLine < personnelDialogue.length - 1 ? setPersonnelLine(personnelLine + 1) : setPersonnelReplyFinished(true), personnelLine === 0 ? 2800 : 3600);
    return () => window.clearTimeout(timer);
  }, [personnelViewed, personnelLine, personnelReplyFinished]);
  useEffect(() => {
    if (terminalView !== "incident" || incidentEntry < 0 || incidentEntry >= incidentEntries.length) return;
    const timer = window.setTimeout(() => setIncidentEntry(incidentEntry + 1), 2400);
    return () => window.clearTimeout(timer);
  }, [terminalView, incidentEntry]);
  useEffect(() => {
    if (incidentEntry === incidentEntries.length) {
      const timer = window.setTimeout(() => setIncidentViewed(true), 0);
      return () => window.clearTimeout(timer);
    }
  }, [incidentEntry]);
  useEffect(() => {
    if (!personnelViewed || !incidentViewed || !personnelReplyFinished || archiveSignal) return;
    const timer = window.setTimeout(() => { setArchiveSignal(true); setArchiveLocked(false); setArchiveLine(-1); setFrequency(1007); setHint(false); setRadioOpen(true); }, 800);
    return () => window.clearTimeout(timer);
  }, [personnelViewed, incidentViewed, personnelReplyFinished, archiveSignal]);
  useEffect(() => {
    if (!archiveSignal || !archiveLocked || archiveFinished) return;
    const timer = window.setTimeout(() => archiveLine < archiveDialogue.length - 1 ? setArchiveLine(archiveLine + 1) : setArchiveFinished(true), archiveLine < 0 ? 900 : archiveLine === 3 ? 4600 : 3200);
    return () => window.clearTimeout(timer);
  }, [archiveSignal, archiveLocked, archiveLine, archiveFinished]);
  useEffect(() => {
    if (terminalView !== "recovery" || suspenseStep < 0 || suspenseStep >= 3) return;
    const timer = window.setTimeout(() => setSuspenseStep(suspenseStep + 1), suspenseStep === 0 ? 1900 : 2600);
    return () => window.clearTimeout(timer);
  }, [terminalView, suspenseStep]);
  useEffect(() => {
    if (suspenseStep !== 1) return;
    const timer = window.setTimeout(() => setRadioOpen(true), 600);
    if (!muted) {
      try {
        const context = new AudioContext(); const oscillator = context.createOscillator(); const gain = context.createGain();
        oscillator.type = "sine"; oscillator.frequency.value = 55; gain.gain.value = 0.012;
        oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.3);
        oscillator.onended = () => { void context.close().catch(() => {}); };
        void context.resume().catch(() => {});
      } catch { /* Visual and subtitle cues remain available. */ }
    }
    return () => window.clearTimeout(timer);
  }, [suspenseStep, muted]);
  useEffect(() => {
    if (suspenseStep !== 3 || revelationPhase >= 0 || location !== "archive-room") return;
    const timer = window.setTimeout(() => { setRevelationPhase(0); setTerminalOpen(false); setRadioOpen(true); }, 900);
    return () => window.clearTimeout(timer);
  }, [suspenseStep, revelationPhase, location]);
  useEffect(() => {
    if (revelationPhase < 0 || revelationPhase >= 22) return;
    const duration = revelationPhase === 5 || revelationPhase === 8 || revelationPhase === 20 ? 3600 : revelationPhase < 3 || (revelationPhase >= 6 && revelationPhase <= 7) || revelationPhase === 21 ? 1500 : 2600;
    const timer = window.setTimeout(() => setRevelationPhase(revelationPhase + 1), duration);
    return () => window.clearTimeout(timer);
  }, [revelationPhase]);
  useEffect(() => {
    if (revelationPhase !== 2 || !revealedCreature.current || revelationSkipped) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tween = gsap.fromTo(revealedCreature.current, { x: -25, scale: 0.7, opacity: 0.2 }, { x: 0, scale: 1, opacity: 1, duration: reduced ? 0 : 4, ease: "power1.out" });
    return () => { tween.kill(); };
  }, [revelationPhase, revelationSkipped]);
  useEffect(() => {
    if (muted || !radioOpen || revelationPhase < 0 || revelationPhase >= 9) return;
    let context: AudioContext | undefined; let source: AudioBufferSourceNode | undefined;
    try {
      context = new AudioContext(); const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const data = buffer.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
      const gain = context.createGain(); gain.gain.value = Math.max(0.003, 0.017 - revelationPhase * 0.0015);
      source.connect(gain).connect(context.destination); source.start(); void context.resume().catch(() => {});
    } catch { /* Subtitles carry every line. */ }
    return () => { source?.stop(); source?.disconnect(); void context?.close().catch(() => {}); };
  }, [muted, radioOpen, revelationPhase]);
  useEffect(() => {
    if (muted || revelationPhase !== 1) return;
    let context: AudioContext | undefined; let oscillator: OscillatorNode | undefined;
    try {
      context = new AudioContext(); oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = "triangle"; oscillator.frequency.setValueAtTime(155, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(48, context.currentTime + 0.4);
      gain.gain.setValueAtTime(0.014, context.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.45);
      oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.5);
      oscillator.onended = () => { void context?.close().catch(() => {}); };
      void context.resume().catch(() => {});
    } catch { /* The doorway and captions carry the cue silently. */ }
    return () => { try { oscillator?.stop(); } catch { /* Already stopped. */ } void context?.close().catch(() => {}); };
  }, [muted, revelationPhase]);
  useEffect(() => {
    if (recoveryStep < 0 || recoveryStep >= recoveryMessages.length - 1) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setRecoveryStep(recoveryStep + 1), reduced ? 180 : 1100);
    return () => window.clearTimeout(timer);
  }, [recoveryStep]);
  useEffect(() => {
    if (recoveryStep !== 4) return;
    const timer = window.setTimeout(() => { setTerminalOpen(false); setRadioOpen(true); }, 180);
    return () => window.clearTimeout(timer);
  }, [recoveryStep]);
  useEffect(() => {
    if (recoveryStep !== 5 || recoveryComplete) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => { setDirectoryRestored(true); setPersonnelRecovered(true); setEliasReleased(true); setRecoveryComplete(true); setReturnRouteUnlocked(true); setFarewellLine(0); setRadioOpen(true); }, reduced ? 180 : 1100);
    return () => window.clearTimeout(timer);
  }, [recoveryStep, recoveryComplete]);
  useEffect(() => {
    if (!recoveryComplete || farewellFinished || farewellLine < 0) return;
    const timer = window.setTimeout(() => farewellLine < farewellDialogue.length - 1 ? setFarewellLine(farewellLine + 1) : setFarewellFinished(true), farewellLine === 0 ? 4200 : 3300);
    return () => window.clearTimeout(timer);
  }, [recoveryComplete, farewellLine, farewellFinished]);
  useEffect(() => {
    if (muted || !recoveryRunning) return;
    let context: AudioContext | undefined; let oscillator: OscillatorNode | undefined;
    try {
      context = new AudioContext(); oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = "sine"; oscillator.frequency.value = 73; gain.gain.value = 0.007;
      oscillator.connect(gain).connect(context.destination); oscillator.start(); void context.resume().catch(() => {});
    } catch { /* Recovery status remains readable without sound. */ }
    return () => { oscillator?.stop(); void context?.close().catch(() => {}); };
  }, [muted, recoveryRunning]);
  useEffect(() => {
    if (!circuitWarning) return;
    const timer = window.setTimeout(() => { setActiveCircuit(null); setCircuitWarning(false); }, 2200);
    return () => window.clearTimeout(timer);
  }, [circuitWarning]);
  useEffect(() => {
    if (!archivePower || muted || location === "archive-room" || location === "elevator-inside" || location === "ending") return;
    let context: AudioContext | undefined;
    let oscillator: OscillatorNode | undefined;
    try {
      context = new AudioContext(); oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = "sine"; oscillator.frequency.value = 59; gain.gain.value = 0.006;
      oscillator.connect(gain).connect(context.destination); oscillator.start();
      void context.resume().catch(() => {});
    } catch { /* The visual state remains authoritative. */ }
    return () => { oscillator?.stop(); void context?.close().catch(() => {}); };
  }, [archivePower, muted, location]);
  useEffect(() => {
    if (accessStep < 0 || accessStep >= 4) return;
    const timer = window.setTimeout(() => setAccessStep(accessStep + 1), accessStep === 0 ? 1100 : 850);
    return () => window.clearTimeout(timer);
  }, [accessStep]);
  useEffect(() => {
    if (accessStep !== 4 || muted) return;
    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = "sawtooth"; oscillator.frequency.value = 58; gain.gain.value = 0.025;
      oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.45);
      oscillator.onended = () => { void context?.close().catch(() => {}); };
    } catch { void context?.close().catch(() => {}); }
    return () => { void context?.close().catch(() => {}); };
  }, [accessStep, muted]);
  useEffect(() => {
    if (muted || !radioOpen || tuningLocked) return;
    let context: AudioContext | undefined;
    let source: AudioBufferSourceNode | undefined;
    try {
      context = new AudioContext();
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
      const filter = context.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 1600;
      const gain = context.createGain(); gain.gain.value = 0.035;
      source.connect(filter).connect(gain).connect(context.destination); source.start();
      audio.current = { context, source, gain }; void context.resume().catch(() => {});
    } catch { /* Subtitles keep the scene usable without audio. */ }
    return () => { source?.stop(); source?.disconnect(); audio.current = null; void context?.close().catch(() => {}); };
  }, [muted, radioOpen, tuningLocked]);
  useEffect(() => { const node = audio.current?.gain; if (node) node.gain.setTargetAtTime((1 - strength / 100) * 0.035, node.context.currentTime, 0.08); }, [strength]);
  useEffect(() => {
    if (!atDoor || !depth.current) return;
    const tween = gsap.to(depth.current, { scale: 1.7, y: "8%", duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2.1, ease: "power2.inOut" });
    return () => { tween.kill(); };
  }, [atDoor]);
  useEffect(() => {
    if (location !== "corridor" && location !== "archive-corridor" && location !== "return-corridor") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tween = passage.current ? gsap.fromTo(passage.current, { scale: 1, y: 0 }, { scale: 1.16, y: "3%", duration: reduced ? 0 : 3.6, ease: "sine.inOut" }) : null;
    const reveal = location === "corridor" ? window.setTimeout(() => setCreatureVisible(true), reduced ? 100 : 900) : undefined;
    const vanish = location === "corridor" ? window.setTimeout(() => setCreatureVisible(false), reduced ? 900 : 2700) : undefined;
    const ready = window.setTimeout(() => setPassageReady(true), reduced ? 1200 : 3500);
    return () => { tween?.kill(); window.clearTimeout(reveal); window.clearTimeout(vanish); window.clearTimeout(ready); };
  }, [location]);
  function tune(value: number) {
    if (tuningLocked) return;
    const next = Math.max(880, Math.min(1080, value)); setFrequency(next);
    if (next === 1044) {
      if (archiveSignal) setArchiveLocked(true);
      else if (thirdSignal) setThirdLocked(true);
      else if (secondSignal) setSecondLocked(true);
      else setLocked(true);
    }
  }
  function collectMap() {
    if (mapOwned) return;
    setMapOwned(true); setInspection(null); setSecondSignal(true); setSecondLocked(false); setSecondLine(-1); setFrequency(1008); setHint(false); setRadioOpen(true);
  }
  function selectDestination(destination: "records" | "aux" | "archive" | "elevator") {
    if (destination === "elevator") {
      if (returnRouteUnlocked && farewellFinished && location === "archive-room") { setInspection(null); setTerminalOpen(false); setRadioOpen(false); setPassageReady(false); setLocation("return-corridor"); }
      return;
    }
    if (destination === "archive") {
      if (!archivePower || !restoredFinished) { setArchiveWarning(true); return; }
      if (location === "aux-room") { setInspection(null); setPanelOpen(false); setRadioOpen(false); setPassageReady(false); setLocation("archive-corridor"); }
      return;
    }
    setArchiveWarning(false);
    if (destination === "aux" && secondFinished && location === "records") {
      setInspection(null); setRadioOpen(false); setInventoryOpen(false); setPassageReady(false); setLocation("corridor");
    }
    if (destination === "records") setInspection(null);
  }
  function enterAuxiliary() {
    setLocation("aux-room"); setThirdSignal(true); setThirdLocked(false); setThirdLine(-1); setFrequency(1012); setHint(false); setRadioOpen(true);
  }
  function playSwitch(warning: boolean) {
    if (muted) return;
    try {
      const context = new AudioContext(); const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = warning ? "sawtooth" : "triangle";
      oscillator.frequency.setValueAtTime(warning ? 180 : 75, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(warning ? 80 : 140, context.currentTime + 0.25);
      gain.gain.setValueAtTime(0.025, context.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.28);
      oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.3);
      oscillator.onended = () => { void context.close().catch(() => {}); };
      void context.resume().catch(() => {});
    } catch { /* Visual feedback remains available. */ }
  }
  function activateCircuit(circuit: Circuit) {
    if (activeCircuit || archivePower || restorationStep >= 0) return;
    setActiveCircuit(circuit);
    if (circuit === "C") { setCircuitWarning(false); setRestorationStep(0); playSwitch(false); }
    else { setCircuitWarning(true); playSwitch(true); }
  }
  function openTerminalView(view: TerminalView) {
    setTerminalView(view);
    if (view === "incident" && incidentEntry < 0) setIncidentEntry(0);
    if (view === "recovery" && personnelViewed && incidentViewed && archiveFinished && suspenseStep < 0) setSuspenseStep(0);
  }
  function leavePersonnelRecord() {
    setTerminalView("menu");
    if (!personnelViewed) { setPersonnelViewed(true); setPersonnelLine(0); setRadioOpen(true); }
  }
  function skipRevelationMotion() {
    setRevelationSkipped(true); setRevelationPhase(22); setShowTranscript(true); setTerminalOpen(false); setRadioOpen(true);
  }
  function executeRecovery() {
    if (!directorySelected || !eliasSelected || revelationPhase < 22 || recoveryStep >= 0 || recoveryComplete) return;
    setRecoveryStep(0); setRadioOpen(false); playSwitch(false);
  }

  function completeOnce() { if (completed.current) return; completed.current = true; onComplete(); }
  function skipAscent() { setEndingSkipped(true); setEndingBeat(4); setLocation("ending"); }

  if (location === "ending") return <section className={styles.ending} aria-label="Recovery complete">
    <div className={styles.endingSun} aria-hidden="true" /><div className={styles.endingDust} aria-hidden="true" />
    <div className={styles.endingContent}>
      {endingBeat >= 0 && <p className={styles.endingKicker}>SUBLEVEL 404</p>}
      {endingBeat >= 1 && <p className={styles.endingStatus}>RECOVERY COMPLETE<br /><span>200 — ROUTE RESTORED</span></p>}
      {endingBeat >= 2 && <h1>Not everything lost stays lost.</h1>}
      {endingBeat >= 3 && <p className={styles.endingCopy}>The page you were looking for couldn&apos;t be found. But we found something else along the way.</p>}
      {endingSkipped && <p className={styles.endingFarewell}>ELIAS: “You can go home now.”<br />“So can I.”<br /><small>TRANSMISSION ENDED</small></p>}
      {endingBeat >= 4 && <><p className={styles.endingSystem}>NAVIGATION DIRECTORY — RESTORED<br />ELIAS — RELEASED<br />RETURN ROUTE — AVAILABLE</p><div className={styles.endingActions}><Link href="/" onClick={completeOnce}>RETURN TO HOMEPAGE</Link><button type="button" onClick={completeOnce}>REPLAY EXPERIENCE</button></div></>}
    </div>
  </section>;

  return <section className={styles.stage} aria-label={location === "archive-room" ? "Powered system archive" : location === "aux-room" ? "Auxiliary power control room" : inside ? "Maintenance records room" : "Service corridor after the encounter"} data-door={atDoor} data-inside={inside} data-access={accessStep} data-location={location} data-powered={archivePower} data-reveal={revelationPhase >= 0} data-recovery-step={recoveryStep} data-recovered={recoveryComplete}>
    <div className={styles.world}>
      <div ref={depth} className={styles.depth} aria-hidden="true">
        <div className={styles.ceiling} /><div className={styles.floor} /><div className={styles.leftWall} /><div className={styles.rightWall} />
        <div className={styles.frameOuter} /><div className={styles.frameMiddle} /><div className={styles.frameInner} />
        <div className={styles.pipes} /><div className={styles.light} /><div className={styles.emergency} />
        <div className={styles.farDoor}><span>MAINTENANCE<br />RECORDS</span></div><div className={styles.fog} /><div className={styles.vignette} />
      </div>
      {inside && location === "records" && <div className={styles.room} aria-label="Aged maintenance records room">
        <div className={styles.roomCeiling} /><div className={styles.roomFloor} /><div className={styles.roomBack} />
        <div className={styles.cabinets}><i /><i /><i /><i /></div><div className={styles.clock}>04:04</div>
        <div className={styles.photoWall}>MAINTENANCE<br />DIVISION</div><div className={styles.noticeWall}>SYSTEM NOTICE<br />04 / ARCHIVE</div>
        <div className={styles.cables} /><div className={styles.desk}><div className={styles.lamp} /><div className={styles.paper} /><div className={styles.foldedMap}>B–04<br />SCHEMATIC</div></div>
        <div className={styles.roomShade} />
        <button className={`${styles.roomHotspot} ${styles.photoSpot}`} type="button" aria-label="Inspect employee photograph" onClick={() => setInspection("photo")}>Inspect photograph</button>
        <button className={`${styles.roomHotspot} ${styles.noticeSpot}`} type="button" aria-label="Inspect maintenance notice" onClick={() => setInspection("notice")}>Inspect notice</button>
        <button className={`${styles.roomHotspot} ${styles.mapSpot}`} type="button" aria-label="Inspect folded building map" onClick={() => setInspection("map")}>Inspect folded map</button>
      </div>}
      {(location === "corridor" || location === "aux-door" || location === "archive-corridor" || location === "archive-door" || location === "return-corridor" || location === "return-door") && <div className={styles.passage} aria-label={location.startsWith("return") ? "Restored route to the service elevator" : location.startsWith("archive") ? "Powered passage to system archive" : "Narrow passage to auxiliary control"} data-powered={location.startsWith("archive") || location.startsWith("return")} data-return={location.startsWith("return")}>
        <div ref={passage} className={styles.passageDepth} aria-hidden="true"><div className={styles.passageCeiling} /><div className={styles.passageFloor} /><div className={styles.passageLeft} /><div className={styles.passageRight} /><div className={styles.passageFrame} /><div className={styles.passagePipes} /><div className={styles.passageVent} /><div className={styles.passageLight} /><div className={styles.passageEmergency} /><div className={styles.auxDoor} /><div className={styles.passageFog} />{creatureVisible && <svg className={styles.passageCreature} viewBox="0 0 160 420"><path d="M77 9 C106 -3 106 40 94 55 L113 86 L119 175 L151 284 L140 301 L99 198 L97 268 L125 399 L104 412 L74 293 L59 409 L35 414 L50 261 L51 164 L21 279 L9 271 L33 132 L47 78 L67 55 C48 36 54 13 77 9Z" /><path d="M80 67 L92 163 L68 248" className={styles.creatureSeam} /></svg>}<div className={styles.passageShade} /></div>
        <div className={styles.passageSign}>{location.startsWith("return") ? <>SERVICE ELEVATOR<br />RETURN ROUTE<br /><small>SYSTEM ACCESS RESTORED</small></> : location.startsWith("archive") ? <>SYSTEM ARCHIVE<br />SECTOR C<br /><small>AUTHORIZED PERSONNEL ONLY</small></> : <>AUXILIARY CONTROL<br />SECTOR C<br /><small>AUTHORIZED PERSONNEL ONLY</small></>}</div>
        {location === "corridor" && passageReady && <button className={styles.passageHotspot} type="button" onClick={() => setLocation("aux-door")}>Approach auxiliary control door</button>}
        {location === "aux-door" && <><div className={styles.auxPlate}>AUXILIARY POWER CONTROL<br /><span>HIGH VOLTAGE</span><br /><small>AUTHORIZED MAINTENANCE PERSONNEL ONLY</small></div><button className={styles.auxEnter} type="button" onClick={enterAuxiliary}>Enter auxiliary power control room</button></>}
        {location === "archive-corridor" && passageReady && <button className={styles.passageHotspot} type="button" onClick={() => setLocation("archive-door")}>Approach system archive</button>}
        {location === "archive-door" && <><div className={styles.auxPlate}>SYSTEM ARCHIVE<br /><span>DIRECTORY RECOVERY TERMINAL</span><br /><small>AUTHORIZED PERSONNEL ONLY</small></div><button className={styles.auxEnter} type="button" onClick={() => setLocation("archive-room")}>Enter system archive</button></>}
        {location === "return-corridor" && passageReady && <button className={styles.passageHotspot} type="button" onClick={() => setLocation("return-door")}>Approach service elevator</button>}
        {location === "return-door" && <div className={styles.returnLift}><div className={styles.auxPlate}>SERVICE ELEVATOR<br /><span>RETURN ROUTE ESTABLISHED</span><br /><small>SERVICE ELEVATOR OPERATIONAL</small></div><div className={styles.returnLiftFrame}><div className={styles.returnLiftIndicator}>{elevatorCall === "idle" ? "404" : elevatorCall === "called" ? "▴" : "404"}</div><div className={styles.returnLiftOpening} data-open={elevatorCall === "open"}><div /><div /></div></div><button className={styles.returnCall} type="button" disabled={elevatorCall !== "idle"} onClick={() => { setElevatorCall("called"); playSwitch(false); }} aria-label="Call service elevator">{elevatorCall === "idle" ? "CALL ELEVATOR" : elevatorCall === "called" ? "ELEVATOR CALLED" : "ELEVATOR ARRIVED"}<i /></button>{elevatorCall === "open" && <button className={styles.returnEnter} type="button" onClick={() => setLocation("elevator-inside")}>Enter service elevator</button>}</div>}
      </div>}
      {location === "elevator-inside" && <div className={`${elevatorStyles.scene} ${styles.returnInterior}`} data-ascent={ascentStep} aria-label="Service elevator interior"><div className={elevatorStyles.camera}><div className={elevatorStyles.ceiling} /><div className={elevatorStyles.leftWall} /><div className={elevatorStyles.rightWall} /><div className={elevatorStyles.floor} /><div className={elevatorStyles.backWall} /><div className={elevatorStyles.doorFrame}><div className={styles.daylight} data-open={ascentStep >= 7} /><div className={elevatorStyles.leftDoor} /><div className={elevatorStyles.rightDoor} /></div><div className={elevatorStyles.railLeft} /><div className={elevatorStyles.railRight} /><div className={elevatorStyles.overhead} /><div className={elevatorStyles.vignette} /></div><div className={elevatorStyles.indicator}><span className={elevatorStyles.indicatorLabel}>FLOOR</span><strong className={elevatorStyles.digits}>{ascentStep >= 4 ? "200" : ascentStep === 3 ? "4_4" : "404"}</strong><span className={elevatorStyles.direction}>{ascentStep >= 4 ? "ARRIVED" : ascentStep >= 0 ? "▲" : "STANDBY"}</span></div><div className={elevatorStyles.panel}><span className={elevatorStyles.panelLabel}>SERVICE LIFT / CONTROL</span><button type="button" className={`${elevatorStyles.metalButton} ${styles.surfaceButton}`} disabled={ascentStep >= 0} onClick={() => { setAscentStep(0); playSwitch(false); }}>200 <small>SURFACE LEVEL</small></button><span className={elevatorStyles.serial}>DESTINATION AVAILABLE<br />SURFACE LEVEL</span></div><div className={styles.liftNarration} role="status" aria-live="polite">{ascentStep < 0 ? "The familiar elevator waits. The surface button is illuminated." : ascentStep < 3 ? "The doors close. The elevator begins to rise." : ascentStep < 5 ? "The floor indicator steadies. 404 becomes 200." : ascentStep === 5 ? <>SIGNAL CLEAR<br />ELIAS: “You can go home now.”</> : ascentStep === 6 ? <>SIGNAL CLEAR<br />ELIAS: “So can I.”</> : ascentStep === 7 ? "TRANSMISSION ENDED" : "Daylight enters as the doors open."}</div>{ascentStep >= 0 && <button type="button" className={styles.skipAscent} onClick={skipAscent}>Skip cinematic / read ending</button>}</div>}
      {location === "aux-room" && <div className={styles.controlRoom} aria-label="Auxiliary electrical control room"><div className={styles.controlCeiling} /><div className={styles.controlFloor} /><div className={styles.controlBack} /><div className={styles.switchboards}><i /><i /><i /><i /></div><div className={styles.electricalCabinet} /><div className={styles.deadCables} /><div className={styles.controlLamp} /><div className={styles.controlFan} /><div className={styles.hazardSign}>HIGH VOLTAGE<br />EMERGENCY SUPPLY</div><div className={styles.controlShade} /><div className={styles.discovered}><strong>LOCATION DISCOVERED</strong><span>Auxiliary Power Control Room</span><small>{archivePower ? "ARCHIVE CONNECTION ACTIVE" : thirdFinished ? "OBJECTIVE UPDATED / Identify and restore the archive power circuit." : "OBJECTIVE UPDATED / Restore power to the archive terminal."}</small></div>{thirdFinished && <button className={styles.panelHotspot} type="button" onClick={() => { setPanelOpen(true); setRadioOpen(false); }} aria-label="Inspect auxiliary power distribution panel">Inspect power distribution panel</button>}</div>}
      {location === "archive-room" && <div className={styles.archiveRoom} aria-label="Powered system archive room" data-suspense={suspenseStep >= 1}><div className={styles.archiveCeiling} /><div className={styles.archiveFloor} /><div className={styles.archiveBack} /><div className={styles.archiveRacks}><i /><i /><i /></div><div className={styles.archiveStorage}><i /><i /><i /></div><div className={styles.archiveFiles} /><div className={styles.archiveCables} /><div className={styles.archiveLight} /><div className={styles.archiveDoorway} /><div className={styles.archiveDesk}><div className={styles.archiveTerminal}><span>DIRECTORY RECOVERY</span><small>STANDBY / AUTHORIZED ACCESS</small></div><div className={styles.archiveKeyboard} /></div><div className={styles.archiveDust} /><div className={styles.archiveShade} /><div className={styles.discovered}><strong>LOCATION DISCOVERED</strong><span>System Archive</span><small>{farewellFinished ? "OBJECTIVE UPDATED / Return to the service elevator." : revelationPhase >= 22 ? "OBJECTIVE UPDATED / Restore the directory. Recover Elias." : suspenseStep >= 1 ? "SIGNAL INTERFERENCE DETECTED / UNKNOWN PRESENCE NEARBY" : "The directory recovery terminal is powered. Its records remain sealed."}</small></div><button type="button" className={styles.terminalHotspot} disabled={(revelationPhase >= 0 && revelationPhase < 22) || (recoveryStep >= 0 && !farewellFinished)} onClick={() => { setTerminalOpen(true); if (bootStep < 0) { setBootStep(0); playSwitch(false); } }} aria-label={farewellFinished ? "View recovery confirmation" : revelationPhase >= 22 ? "Approach recovery interface" : "Approach archive terminal"}>{farewellFinished ? "View recovery confirmation" : revelationPhase >= 22 ? "Approach recovery interface" : "Inspect archive terminal"}</button></div>}
      {location === "archive-room" && revelationPhase >= 0 && <div className={styles.revelationLayer} data-phase={revelationPhase} data-hand={revelationPhase >= 4} data-soft={revelationPhase >= 14} data-point={revelationPhase >= 17} data-release={recoveryStep >= 4 || eliasReleased} aria-label="Creature at the archive doorway">
        <div className={styles.revelationDoor} aria-hidden="true" />
        {revelationPhase >= 2 && !farewellFinished && <div className={styles.creaturePose}><svg ref={revealedCreature} className={styles.revealedCreature} viewBox="0 0 160 420" aria-hidden="true"><path d="M77 9 C106 -3 106 40 94 55 L113 86 L119 175 L151 284 L140 301 L99 198 L97 268 L125 399 L104 412 L74 293 L59 409 L35 414 L50 261 L51 164 L21 279 L9 271 L33 132 L47 78 L67 55 C48 36 54 13 77 9Z" /><path d="M80 67 L92 163 L68 248" className={styles.creatureSeam} /><path d="M70 58 Q80 45 90 58 L95 130 L88 228 L72 228 L63 130Z" className={styles.humanTrace} /><path d="M44 112 Q24 123 22 155 L28 162" className={styles.cautiousHand} /><path d="M106 104 Q128 126 149 145 L158 139" className={styles.pointingArm} /></svg></div>}
        <div className={styles.revelationReadout} role="status" aria-live="polite">{farewellFinished ? <><strong>RECOVERY COMPLETE</strong><br />NAVIGATION DIRECTORY: {directoryRestored ? "RESTORED" : "CORRUPTED"}<br />PERSONNEL RECORD: {personnelRecovered ? "RECOVERED" : "UNRESOLVED"}<br />PERSONNEL NAME: ELIAS<br />PERSONNEL STATUS: {eliasReleased ? "RELEASED" : "UNRESOLVED"}<br />RETURN ROUTE: ESTABLISHED<br />SYSTEM INTEGRITY: RESTORED<br /><strong>NO ONE LEFT BEHIND.</strong></> : recoveryComplete ? <>SIGNAL STABLE<br />CONNECTION RESTORED<br />PERSONNEL SIGNATURE RESOLVED</> : recoveryStep >= 0 ? <><strong>{recoveryMessages[recoveryStep]}</strong><div className={styles.recoveryBar}><i style={{ width: `${((recoveryStep + 1) / recoveryMessages.length) * 100}%` }} /></div></> : revelationPhase < 6 ? <>UNRESOLVED PERSONNEL SIGNATURE DETECTED<br />SIGNAL SOURCE APPROACHING<br />IDENTIFICATION IN PROGRESS...</> : revelationPhase === 6 ? "PERSONNEL SIGNATURE MATCH FOUND" : revelationPhase === 7 ? "CROSS-REFERENCING ARCHIVE RECORDS..." : revelationPhase < 21 ? <>IDENTITY CONFIRMED<br /><strong>NAME: ELIAS</strong><br />ROLE: SYSTEM MAINTENANCE ENGINEER<br />STATUS: UNRESOLVED</> : <>DIRECTORY RECOVERY SYSTEM<br />NAVIGATION INDEX: CORRUPTED<br />PERSONNEL RECORD: UNRESOLVED<br /><strong>LINKED RECOVERY TARGETS DETECTED</strong><br />TARGET 01 — NAVIGATION DIRECTORY<br />TARGET 02 — PERSONNEL RECORD: ELIAS<br />RECOVERY AUTHORIZATION REQUIRED</>}</div>
        {revelationPhase < 22 && <button type="button" className={styles.skipReveal} onClick={skipRevelationMotion}>Skip motion / read full transmission</button>}
        {revelationPhase >= 22 && recoveryStep < 0 && <><button type="button" className={styles.reviewReveal} onClick={() => setShowTranscript(true)}>Review Elias&apos;s transmission</button><button type="button" className={styles.recoveryApproach} onClick={() => { setTerminalView("recovery"); setTerminalOpen(true); }}>Approach recovery interface</button></>}
      </div>}
      {!atDoor && finished && <button type="button" className={styles.doorHotspot} aria-label="Approach the maintenance records door" onClick={() => { setRadioOpen(false); setAtDoor(true); }}><span>Approach records door</span></button>}
      <div className={styles.topline}><span>{location === "return-door" ? "09 / SERVICE ELEVATOR" : location === "return-corridor" ? "08 / RESTORED ROUTE" : location === "archive-room" ? "07 / SYSTEM ARCHIVE" : location === "archive-corridor" || location === "archive-door" ? "06 / ARCHIVE PASSAGE" : location === "aux-room" ? "05 / AUXILIARY CONTROL" : location === "corridor" || location === "aux-door" ? "04 / SECTOR C PASSAGE" : inside ? "03 / MAINTENANCE RECORDS" : "02 / SERVICE CORRIDOR"}</span><span>104.4 MHz</span></div>
      {!inside && !atDoor && <div className={styles.cardNotice} role="status"><strong>MAINTENANCE ACCESS CARD</strong><span>Clearance: Level 03 · Status: Expired</span></div>}
      {((!inside && !atDoor) || (secondSignal && !secondFinished && location === "records")) && <div className={styles.signalNotice} role="status"><strong>{secondSignal ? secondLocked ? "SIGNAL LOCKED" : "INCOMING SIGNAL" : locked ? "SIGNAL LOCKED" : "INCOMING SIGNAL"}</strong><span>{secondSignal && !secondLocked ? "Frequency unstable." : locked ? "104.4 MHz" : "Frequency unstable."}</span></div>}
      {thirdSignal && !thirdFinished && location === "aux-room" && <div className={styles.signalNotice} role="status"><strong>{thirdLocked ? "SIGNAL LOCKED" : "INCOMING SIGNAL"}</strong><span>{thirdLocked ? "104.4 MHz" : "Frequency unstable."}</span></div>}
      {archiveSignal && !archiveFinished && location === "archive-room" && <div className={styles.signalNotice} role="status"><strong>{archiveLocked ? "SIGNAL LOCKED" : "INCOMING SIGNAL"}</strong><span>{archiveLocked ? "104.4 MHz" : "Frequency unstable."}</span></div>}
      {revelationPhase >= 3 && revelationPhase < 9 && <div className={styles.signalNotice} role="status"><strong>INCOMING TRANSMISSION</strong><span>SIGNAL SOURCE: UNKNOWN</span></div>}
      {recoveryComplete && location === "archive-room" && <div className={styles.signalNotice} role="status"><strong>SIGNAL STABLE</strong><span>CONNECTION RESTORED</span></div>}
      {atDoor && !inside && <><div className={styles.doorPlate} role="status"><strong>MAINTENANCE RECORDS</strong><span>AUTHORIZED PERSONNEL ONLY</span><span>LEVEL 03 ACCESS REQUIRED</span><small>{accessStep >= 4 ? "ACCESS GRANTED" : "LOCKED · LEVEL 03"}</small></div><div className={styles.reader} data-granted={accessStep >= 4}><span className={styles.readerLamp} /><small>MA–03</small><button type="button" disabled={accessStep >= 0} onClick={() => { setRadioOpen(false); setAccessStep(0); }} aria-label="Use maintenance keycard on the reader">{accessStep < 0 ? "Use keycard" : "Scanning"}</button></div>{accessStep >= 0 && <div className={styles.accessReadout} role="status" aria-live="polite">{["READING ACCESS CARD...", "CREDENTIAL EXPIRED", "LEGACY ACCESS ACCEPTED", "ACCESS GRANTED", "ACCESS GRANTED"][accessStep]}<div className={styles.cardSwipe}>MA–03</div></div>}{accessStep === 4 && <button type="button" className={styles.enterDoor} onClick={() => { setInside(true); setInventoryOpen(false); }}>Enter records room</button>}</>}
      <div className={styles.bottomHud}>
        <div className={styles.controls}><button type="button" onClick={() => setInventoryOpen(v => !v)} aria-expanded={inventoryOpen}>INVENTORY / {mapOwned ? "02" : "01"}</button><button type="button" onClick={() => setRadioOpen(v => !v)} aria-expanded={radioOpen}>RECEIVER {tuningLocked ? "/ 104.4" : "/ STATIC"}</button>{mapOwned && <button type="button" onClick={() => setInspection("map")}>SCHEMATIC</button>}</div>
        {inventoryOpen && <div className={styles.inventory} role="status"><div className={styles.card}><small>SUBLEVEL / FACILITIES</small><i aria-hidden="true" /><strong>Maintenance Access</strong><span>Clearance Level <b>03</b></span><small>MA–03 / 1044 / FACILITY USE ONLY</small></div><p>MAINTENANCE ACCESS CARD<br />Clearance: Level 03<br />Status: Expired</p>{mapOwned && <button type="button" onClick={() => { setInventoryOpen(false); setInspection("map"); }}>SUBLEVEL MAINTENANCE SCHEMATIC · VIEW</button>}</div>}
        <div className={styles.caption} role="status" aria-live="polite">{location === "return-door" ? "The service elevator is operational. The return route is ready." : location === "return-corridor" ? passageReady ? "The elevator doors are ahead." : "Follow the restored navigation route." : location === "archive-room" ? farewellFinished ? "OBJECTIVE UPDATED · Return to the service elevator." : recoveryComplete ? "RECOVERY COMPLETE · Elias is free." : recoveryStep >= 0 ? recoveryMessages[recoveryStep] : revelationPhase >= 22 ? "OBJECTIVE UPDATED · Restore the directory. Recover Elias." : revelationPhase >= 0 ? "PERSONNEL SIGNATURE DETECTED · The figure stops near the terminal." : suspenseStep >= 1 ? "SIGNAL INTERFERENCE DETECTED · UNKNOWN PRESENCE NEARBY" : archiveSignal && !archiveFinished ? "INCOMING SIGNAL · Frequency unstable." : "The archive terminal is awake. Its records are still sealed." : location === "archive-door" ? "A green access indicator glows beside the archive entrance." : location === "archive-corridor" ? passageReady ? "The archive entrance is ahead." : "Electrical conduits hum beneath the restored lights." : location === "aux-room" ? restoredFinished ? "OBJECTIVE UPDATED · Access the archive terminal. Open the schematic." : archivePower ? "POWER RESTORATION SUCCESSFUL · The archive connection is active." : thirdFinished ? "OBJECTIVE UPDATED · Identify and restore the archive power circuit." : "[Receiver static] Elias is calling on the service frequency." : location === "aux-door" ? "An inactive emergency indicator glows beside the heavy door." : location === "corridor" ? creatureVisible ? "[Receiver interference] A tall shape stands beneath the failing light." : passageReady ? "The silhouette is gone. The control room door is ahead." : "Follow the exposed conduits toward Sector C." : inside ? secondFinished ? "OBJECTIVE UPDATED · Locate the auxiliary power control room. Check the schematic." : mapOwned ? "ITEM ACQUIRED · SUBLEVEL MAINTENANCE SCHEMATIC" : "Search the records room. A folded plan lies beneath the papers." : atDoor ? accessStep >= 4 ? "The lock releases. Enter through the heavy steel door." : "The records room is sealed. The expired card rests in your pocket." : finished ? "OBJECTIVE UPDATED · Locate the maintenance records room." : locked ? "[Receiver interference] Elias is transmitting." : "The corridor is empty. Something shifts beyond the failing light."}</div>
      </div>
    </div>
    {panelOpen && location === "aux-room" && <div className={styles.panelOverlay} role="dialog" aria-modal="true" aria-label="Auxiliary power distribution panel">
      <div className={styles.panelCloseup} data-warning={circuitWarning} data-restoring={restorationStep >= 0 && !archivePower} data-powered={archivePower} data-step={restorationStep}>
        <button type="button" className={styles.panelClose} onClick={() => setPanelOpen(false)} aria-label="Step back from power panel">×</button>
        <div className={styles.panelHeading}><strong>AUXILIARY POWER DISTRIBUTION</strong><span>EMERGENCY SUPPLY ONLY</span><small>SYSTEM STATUS: {archivePower ? "ONLINE" : "OFFLINE"}</small></div>
        <div className={styles.panelInstruments}><div className={styles.voltageMeter}><span>EMERGENCY BUS / V</span><div className={styles.meterFace}><i style={{ transform: `rotate(${archivePower ? 36 : restorationStep >= 0 ? 8 + restorationStep * 10 : circuitWarning ? -25 : -48}deg)` }} /></div><small>{archivePower ? "STABLE" : circuitWarning ? "CAPACITY FAULT" : restorationStep >= 0 ? "RISING" : "0 V"}</small></div><div className={styles.supplyLamp}><i />EMERGENCY SUPPLY<br />{archivePower ? "ACTIVE" : "STANDBY"}</div><div className={styles.relaySequence} aria-label={`Relays ${archivePower ? "active" : "inactive"}`}><i /><i /><i /></div></div>
        <div className={styles.breakers}>{(["A", "B", "C"] as const).map(circuit => <button key={circuit} type="button" className={styles.breaker} data-active={activeCircuit === circuit} data-correct={archivePower && circuit === "C"} disabled={!!activeCircuit || archivePower || !thirdFinished} onClick={() => activateCircuit(circuit)} aria-label={`Activate Circuit ${circuit}: ${circuit === "A" ? "Service lighting" : circuit === "B" ? "Elevator systems" : "Archive terminal"}`}><span className={styles.breakerLabel}>CIRCUIT {circuit}<small>{circuit === "A" ? "SERVICE LIGHTING" : circuit === "B" ? "ELEVATOR SYSTEMS" : "ARCHIVE TERMINAL"}</small></span><span className={styles.breakerLever}><i /></span><span className={styles.breakerIndicator} /></button>)}</div>
        <p className={styles.panelFeedback} role="status" aria-live="polite">{circuitWarning ? <>WARNING<br />INSUFFICIENT EMERGENCY CAPACITY<br />CIRCUIT DISCONNECTED<br /><span>ELIAS: “No... not that one. Check the schematic again.”</span></> : restorationStep >= 0 ? ["CIRCUIT C CONNECTED", "EMERGENCY POWER STABILIZING...", "ARCHIVE CONNECTION ESTABLISHED", "POWER RESTORATION SUCCESSFUL"][Math.min(restorationStep, 3)] : thirdFinished ? "Check the schematic before closing a breaker." : "Await Elias's transmission."}</p>
        <button type="button" className={styles.panelMap} onClick={() => setInspection("map")}>Open maintenance schematic</button>
      </div>
    </div>}
    {terminalOpen && location === "archive-room" && <div className={styles.terminalOverlay} role="dialog" aria-modal="true" aria-label="Archive CRT terminal">
      <div className={styles.crtBody} data-suspense={suspenseStep >= 1}>
        <button type="button" className={styles.terminalClose} onClick={() => setTerminalOpen(false)} aria-label="Step back from archive terminal">×</button>
        <div className={styles.crtScreen}>
          <p className={styles.crtHeader}>SUBLEVEL ARCHIVE SYSTEM v4.04 <span>■</span></p>
          {bootStep < 4 ? <div className={styles.bootLines} role="status" aria-live="polite"><p>INITIALIZING...</p>{bootStep >= 1 && <p>EMERGENCY POWER DETECTED</p>}{bootStep >= 2 && <p>ARCHIVE CONNECTION ESTABLISHED</p>}{bootStep >= 3 && <><p>SYSTEM POWER: RESTORED</p><p>DIRECTORY INDEX: CORRUPTED</p><p>REQUESTED PAGE: NOT FOUND</p><p>RECOVERY STATUS: INCOMPLETE</p></>}</div> : <>
            {terminalView === "menu" && <div className={styles.terminalContent}><p>SYSTEM POWER: RESTORED<br />DIRECTORY INDEX: CORRUPTED<br />REQUESTED PAGE: NOT FOUND<br />RECOVERY STATUS: INCOMPLETE</p><div className={styles.terminalMenu}><button type="button" onClick={() => openTerminalView("personnel")}>[01] PERSONNEL RECORDS {personnelViewed ? "· VERIFIED" : ""}</button><button type="button" onClick={() => openTerminalView("incident")}>[02] INCIDENT REPORT {incidentViewed ? "· VERIFIED" : ""}</button><button type="button" onClick={() => openTerminalView("recovery")}>[03] DIRECTORY RECOVERY</button></div></div>}
            {terminalView === "personnel" && <div className={styles.terminalContent}><p>PERSONNEL DATABASE<br />RECORD RECOVERED</p><div className={styles.personnelRecord}><div className={styles.employeePortrait} aria-label="Faded human maintenance engineer photograph"><i /></div><p>NAME: ELIAS<br />DEPARTMENT: MAINTENANCE DIVISION<br />ROLE: SYSTEM MAINTENANCE ENGINEER<br />CLEARANCE: LEVEL 03<br />LAST KNOWN LOCATION: SUBLEVEL 404<br />EVACUATION STATUS: UNCONFIRMED</p></div><p>PERSONNEL STATUS: UNRESOLVED</p><button type="button" className={styles.menuReturn} onClick={leavePersonnelRecord}>← RETURN TO INDEX</button></div>}
            {terminalView === "incident" && <div className={styles.terminalContent}><p>CLASSIFIED INCIDENT REPORT<br />INCIDENT REFERENCE: 404<br />STATUS: UNRESOLVED</p><div className={styles.incidentEntries} aria-live="polite">{incidentEntries.slice(0, Math.min(incidentEntry + 1, incidentEntries.length)).map((entry, index) => <section key={entry[0]}><h3>{entry[0]}</h3><p>“{entry[1]}”</p>{index === 3 && <p>“{entry[2]}”</p>}</section>)}</div>{incidentViewed && <p>FINAL STATUS:<br />DIRECTORY RECOVERY FAILED<br />PERSONNEL RECORD UNRESOLVED</p>}<button type="button" className={styles.menuReturn} onClick={() => setTerminalView("menu")}>← RETURN TO INDEX</button></div>}
            {terminalView === "recovery" && <div className={styles.terminalContent}>{recoveryComplete ? <div className={styles.recoveryConfirmation}><h2>RECOVERY COMPLETE</h2><p>NAVIGATION DIRECTORY: RESTORED<br />PERSONNEL RECORD: RECOVERED<br />PERSONNEL NAME: ELIAS<br />PERSONNEL STATUS: RELEASED</p><p>RETURN ROUTE: ESTABLISHED<br />SYSTEM INTEGRITY: RESTORED</p><strong>NO ONE LEFT BEHIND.</strong><p>OBJECTIVE UPDATED<br />Return to the service elevator.</p></div> : recoveryStep >= 0 ? <div className={styles.recoveryProgress}><h2>FINAL RECOVERY PROTOCOL</h2><p>{recoveryMessages[recoveryStep]}</p><div className={styles.recoveryBar}><i style={{ width: `${((recoveryStep + 1) / recoveryMessages.length) * 100}%` }} /></div><small>LINKED TARGETS / 02 OF 02</small></div> : revelationPhase >= 22 ? <><p>FINAL RECOVERY PROTOCOL</p><p>NAVIGATION DIRECTORY: CORRUPTED<br />PERSONNEL RECORD: UNRESOLVED</p><p className={styles.terminalWarning}>LINKED RECOVERY TARGETS DETECTED</p><div className={styles.recoveryTargets}><button type="button" aria-pressed={directorySelected} onClick={() => setDirectorySelected(v => !v)}><span>[01] RESTORE NAVIGATION DIRECTORY</span><small>Purpose: Reconstruct the missing navigation routes.</small><b>{directorySelected ? "TARGET SELECTED" : "TARGET INACTIVE"}</b></button><button type="button" aria-pressed={eliasSelected} onClick={() => setEliasSelected(v => !v)}><span>[02] RECOVER PERSONNEL RECORD — ELIAS</span><small>Purpose: Resolve stranded personnel signature.</small><b>{eliasSelected ? "TARGET SELECTED" : "TARGET INACTIVE"}</b></button></div>{directorySelected && !eliasSelected && <p className={styles.recoveryCaution} role="status">WARNING: UNRESOLVED PERSONNEL SIGNATURE REMAINS.</p>}<button type="button" className={styles.executeRecovery} disabled={!directorySelected || !eliasSelected} onClick={executeRecovery}>EXECUTE RECOVERY</button></> : personnelViewed && incidentViewed && archiveFinished ? <><p>DIRECTORY RECOVERY SYSTEM</p><p>NAVIGATION INDEX: CORRUPTED<br />PERSONNEL RECORDS: INCOMPLETE</p><p className={styles.terminalWarning}>UNRESOLVED PERSONNEL SIGNATURE DETECTED<br />SEARCHING FOR SOURCE...</p>{suspenseStep >= 1 && <p className={styles.terminalWarning}>SIGNAL INTERFERENCE DETECTED<br />UNKNOWN PRESENCE NEARBY</p>}{suspenseStep >= 2 && <p>RECEIVER LINK UNSTABLE <span className={styles.cursor}>█</span></p>}</> : <p>RECOVERY ACCESS RESTRICTED<br /><br />REQUIRED ARCHIVE RECORDS NOT VERIFIED</p>}<button type="button" className={styles.menuReturn} onClick={() => setTerminalView("menu")}>← RETURN TO INDEX</button></div>}
          </>}
          <span className={styles.cursor} aria-hidden="true">█</span>
        </div>
        <div className={styles.crtControls}><i /><span>ARCHIVE / CRT–04</span><button type="button" onClick={() => setInspection("map")}>SCHEMATIC</button><i /></div><div className={styles.physicalKeyboard} aria-hidden="true" />
      </div>
    </div>}
    {inspection && inside && <div className={styles.inspectionOverlay} role="dialog" aria-modal="true" aria-label={inspection === "map" ? "Building schematic" : inspection === "photo" ? "Employee photograph" : "Maintenance notice"}>
      <div className={styles.inspectionPaper}>
        <button type="button" className={styles.closeInspection} onClick={() => setInspection(null)} aria-label="Close inspection">×</button>
        {inspection === "photo" ? <><div className={styles.photoFigures} aria-hidden="true"><i /><i /><i /><i /></div><p>“Maintenance Division — Personnel Archive”</p></> : inspection === "notice" ? <><small>FACILITIES / INTERNAL NOTICE · 04</small><p>“Following the directory system failure, the archive terminal has been disconnected from the main electrical supply. Emergency power restoration requires authorized maintenance access.”</p></> : <>
          <small>RESTRICTED INTERNAL DOCUMENT · FACILITIES / REV. 03</small><h2>SUBLEVEL 404<br />MAINTENANCE SCHEMATIC</h2>
          <div className={styles.schematic} aria-label="Connected floor plan">
            <div className={styles.mapCorridor} data-restored={directoryRestored} aria-hidden="true" />
            <div className={styles.mapPowerLine} data-powered={archivePower} aria-hidden="true"><span>CIRCUIT C / {archivePower ? "ACTIVE" : "DISCONNECTED"}</span></div>
            <button type="button" className={`${styles.mapRoom} ${styles.mapElevator}`} disabled={!returnRouteUnlocked || !farewellFinished || location !== "archive-room"} onClick={() => selectDestination("elevator")}>SERVICE<br />ELEVATOR<span>{returnRouteUnlocked ? "OPERATIONAL" : "ROUTE OFFLINE"}</span>{location === "return-door" && <em>YOU ARE HERE</em>}</button>
            <div className={`${styles.mapRoom} ${styles.mapService}`}>SERVICE<br />CORRIDOR{(location === "corridor" || location === "return-corridor") && <em>YOU ARE HERE</em>}</div>
            <button type="button" className={`${styles.mapRoom} ${styles.mapRecords}`} onClick={() => selectDestination("records")}>MAINTENANCE<br />RECORDS{location === "records" && <em>YOU ARE HERE</em>}</button>
            <button type="button" className={`${styles.mapRoom} ${styles.mapAux}`} onClick={() => selectDestination("aux")} aria-disabled={!mapOwned || !secondFinished || location !== "records"}>AUXILIARY POWER<br />CONTROL{(location === "aux-door" || location === "aux-room") && <em>YOU ARE HERE</em>}</button>
            <button type="button" className={`${styles.mapRoom} ${styles.mapArchive}`} onClick={() => selectDestination("archive")}>ARCHIVE<br />TERMINAL<span>{recoveryComplete ? "RECOVERY COMPLETE" : archivePower ? "POWER RESTORED" : "POWER OFFLINE"}</span>{location === "archive-room" && <em>YOU ARE HERE</em>}</button>
          </div>
          <p className={styles.annotation}>“Main supply disconnected. Restore through auxiliary control.” {archivePower && <strong>— CIRCUIT C RESTORED</strong>} {directoryRestored && <strong>— NAVIGATION ROUTES RESTORED</strong>}</p>
          <div className={styles.mapLegend}><strong>EMERGENCY POWER DISTRIBUTION</strong><span>CIRCUIT A — SERVICE LIGHTING</span><span>CIRCUIT B — ELEVATOR SYSTEMS</span><span>CIRCUIT C — ARCHIVE TERMINAL</span></div>
          {archiveWarning && <p className={styles.archiveWarning} role="status"><strong>ARCHIVE ACCESS UNAVAILABLE</strong><br />{archivePower ? "Receiver transmission in progress." : "Emergency power required."}</p>}
          {!mapOwned && <button type="button" className={styles.collectMap} onClick={collectMap}>Collect schematic</button>}
        </>}
      </div>
    </div>}
    {showTranscript && <div className={styles.transcriptOverlay} role="dialog" aria-modal="true" aria-label="Elias revelation transcript"><div className={styles.transcriptPaper}><button type="button" onClick={() => setShowTranscript(false)} aria-label="Close transmission transcript">×</button><small>ARCHIVE RECEIVER / RECOVERED TRANSMISSION</small><h2>IDENTITY CONFIRMED</h2><p>NAME: ELIAS<br />ROLE: SYSTEM MAINTENANCE ENGINEER<br />STATUS: UNRESOLVED</p>{Object.entries(revelationDialogue).map(([phase, text]) => <p key={phase}><b>ELIAS:</b> “{text}”</p>)}<h3>LINKED RECOVERY TARGETS DETECTED</h3><p>TARGET 01 — NAVIGATION DIRECTORY<br />TARGET 02 — PERSONNEL RECORD: ELIAS<br />RECOVERY AUTHORIZATION REQUIRED</p><p>OBJECTIVE UPDATED<br />Restore the directory. Recover Elias.</p></div></div>}
    {radioOpen && <section className={styles.radio} aria-label="Analog field receiver">
      <div className={styles.radioHead}><span>FIELD RECEIVER / FM</span><span>{tuningLocked ? "LOCKED" : "SEARCH"}</span><button type="button" className={styles.radioClose} onClick={() => setRadioOpen(false)} aria-label="Lower receiver">×</button></div>
      <div className={styles.instrument}><div className={styles.dial}><input id="part-b-frequency" type="range" min="880" max="1080" step="1" value={frequency} disabled={tuningLocked} onChange={e => tune(Number(e.target.value))} aria-valuetext={`${(frequency / 10).toFixed(1)} megahertz`} /><span style={{ transform: `rotate(${((frequency - 880) / 200) * 270 - 135}deg)` }} /></div><div className={styles.readout}><output htmlFor="part-b-frequency">{(frequency / 10).toFixed(1)} <small>MHz</small></output><label htmlFor="part-b-signal">SIGNAL {strength}%</label><meter id="part-b-signal" min="0" max="100" value={strength}>{strength}%</meter></div><div className={styles.speaker} aria-label="Speaker grille" /></div>
      <div className={styles.adjust}><button type="button" disabled={tuningLocked} onClick={() => tune(frequency - 1)} aria-label="Tune down 0.1 megahertz">− 0.1</button><span>88.0 — 108.0</span><button type="button" disabled={tuningLocked} onClick={() => tune(frequency + 1)} aria-label="Tune up 0.1 megahertz">+ 0.1</button></div>
      <p className={styles.clue}>{hint && !tuningLocked ? "The old service channel was just past 104 MHz. Four small clicks." : "Turn the dial, or use the arrow keys."}</p>
      <div className={styles.subtitle} role="status" aria-live="polite">{recoveryComplete && farewellLine >= 0 ? <><span>ELIAS / SIGNAL CLEAR:</span> “{farewellDialogue[farewellLine]}”</> : recoveryStep >= 0 ? "[Relay clicks. The receiver clears.]" : revelationPhase >= 0 ? revelationDialogue[revelationPhase] ? <><span>ELIAS{revelationPhase < 9 ? " / DISTORTED" : ""}:</span> “{revelationDialogue[revelationPhase]}”</> : revelationPhase < 9 ? "[Static. The figure moves with the signal.]" : "[The receiver falls quiet.]" : suspenseStep >= 1 ? <><span>ELIAS / SIGNAL BREAKING:</span> “{suspenseStep >= 2 ? "There's something I need to tell you." : "Wait..."}”</> : archiveSignal ? archiveLocked ? archiveLine >= 0 ? <><span>ELIAS:</span> “{archiveDialogue[archiveLine]}”</> : "[Static clears. A voice takes a breath.]" : strength > 85 ? "[Static fades] A voice is almost clear. Adjust by one small step." : strength > 40 ? "[Broken voice] The signal is getting stronger." : "[Intermittent static] No clear voice." : personnelLine >= 0 && !personnelReplyFinished ? <><span>ELIAS / DISTURBED:</span> “{personnelDialogue[personnelLine]}”</> : archivePower && restoredLine >= 0 ? <><span>ELIAS:</span> “{restoredDialogue[restoredLine]}”</> : tuningLocked ? thirdSignal ? thirdLine >= 0 ? <><span>ELIAS:</span> “{controlDialogue[thirdLine]}”</> : "[Static clears. A voice takes a breath.]" : secondSignal ? secondLine >= 0 ? <><span>ELIAS:</span> “{mapDialogue[secondLine]}”</> : "[Static clears. A voice takes a breath.]" : line >= 0 ? <><span>ELIAS:</span> “{dialogue[line]}”</> : "[Static clears. A voice takes a breath.]" : strength > 85 ? "[Static fades] A voice is almost clear. Adjust by one small step." : strength > 40 ? "[Broken voice] The signal is getting stronger." : "[Intermittent static] No clear voice."}</div>
    </section>}
  </section>;
}
