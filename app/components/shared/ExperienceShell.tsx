"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AudioSession, PartAAudio } from "../part-a/audio";
import PartA from "../part-a/PartA";
import Intro from "../part-a/Intro";
import PartB from "../part-b/PartB";
import type { ExperienceShellProps, ExperienceScene } from "./types";
import styles from "./ExperienceShell.module.css";

export default function ExperienceShell({ initialScene }: ExperienceShellProps) {
  const [scene, setScene] = useState<ExperienceScene | "home" | "prologue" | "complete">(initialScene === "part-a" ? "prologue" : initialScene ?? "home");
  const [muted, setMuted] = useState(true);

  const [audio] = useState(() => new PartAAudio());

  useEffect(() => {
    const leave = () => audio.reset();
    window.addEventListener("pagehide", leave);
    return () => { window.removeEventListener("pagehide", leave); leave(); };
  }, [audio]);

  function start(withSound: boolean) {
    audio.reset();
    if (withSound) audio.enable();
    setScene("prologue");
    setMuted(!withSound);
  }

  function toggleSound() {
    if (scene === "part-a" || scene === "part-b" || scene === "prologue") {
      if (muted) audio.enable();
      else audio.mute();
    }
    setMuted(!muted);
  }

  return (
    <main className={styles.shell} data-scene={scene}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" onNavigate={() => audio.reset()} aria-label="SUBLEVEL 404 home">SUBLEVEL <span>404</span></Link>
        <div className={styles.controls}>
          <Link className={styles.control} href="/" onNavigate={() => audio.reset()}>Return home</Link>
          {scene !== "home" && scene !== "complete" && (
            <button className={styles.control} type="button" onClick={toggleSound} aria-pressed={muted}>
              {muted ? "Sound off" : "Sound on"}
            </button>
          )}
        </div>
      </header>

      <div className={styles.content}>
        {scene === "home" && (
          <section className={styles.landing} aria-labelledby="home-title">
            <div className={styles.landingBackdrop} aria-hidden="true" />
            <div className={styles.landingContent}>
              <p className={styles.eyebrow}>UNREGISTERED ROUTE / 02:14 AM</p>
              <p className={styles.errorNumber} aria-hidden="true">404</p>
              <h1 id="home-title">Page not found</h1>
              <p className={styles.explanation}>The page may have moved or no longer exists. You can return home at any time.</p>
              <div className={styles.rule} />
              <h2>SUBLEVEL</h2>
              <p className={styles.tagline}>The page is missing. A signal remains.</p>
              <button className={styles.startButton} type="button" onClick={() => start(true)}>Investigate the signal <span aria-hidden="true">→</span></button>
              <button className={styles.silentButton} type="button" onClick={() => start(false)}>Start silently</button>
              <Link className={styles.landingHome} href="/" onNavigate={() => audio.reset()}>Return to homepage</Link>
            </div>
          </section>
        )}
        {scene === "prologue" && <Intro audio={audio} onEnter={() => setScene("part-a")} />}
        {scene === "part-a" && <AudioSession.Provider value={audio}><PartA muted={muted} onComplete={() => { audio.setScene("part-b"); setScene("part-b"); }} /></AudioSession.Provider>}
        {scene === "part-b" && <AudioSession.Provider value={audio}><PartB muted={muted} onComplete={() => { audio.reset(); setScene("complete"); }} /></AudioSession.Provider>}
        {scene === "complete" && (
          <section className={styles.completion} aria-labelledby="complete-title">
            <p className={styles.eyebrow}>END OF PREVIEW</p>
            <h1 id="complete-title">Signal logged.</h1>
            <p className={styles.description}>This placeholder run is complete. You can start again from the beginning.</p>
            <button className={styles.startButton} type="button" onClick={() => start(!muted)}>Replay from the beginning <span aria-hidden="true">↻</span></button>
          </section>
        )}
      </div>
      <footer className={styles.footer}><span>SECTOR 04</span><span>NO EXTERNAL SIGNAL</span><span>POWER <b>STABLE</b></span></footer>
    </main>
  );
}
