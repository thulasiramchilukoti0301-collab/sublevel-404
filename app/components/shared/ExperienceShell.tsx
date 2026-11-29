"use client";

import Link from "next/link";
import { useState } from "react";
import PartA from "../part-a/PartA";
import PartB from "../part-b/PartB";
import type { ExperienceShellProps, ExperienceScene } from "./types";
import styles from "./ExperienceShell.module.css";

export default function ExperienceShell({ initialScene }: ExperienceShellProps) {
  const [scene, setScene] = useState<ExperienceScene | "home" | "complete">(initialScene ?? "home");
  const [muted, setMuted] = useState(true);

  function start() {
    setScene("part-a");
    setMuted(true);
  }

  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="SUBLEVEL 404 home">SUBLEVEL <span>404</span></Link>
        <div className={styles.controls}>
          <Link className={styles.control} href="/">Return home</Link>
          {scene !== "home" && scene !== "complete" && (
            <button className={styles.control} type="button" onClick={() => setMuted((value) => !value)} aria-pressed={muted}>
              {muted ? "Sound off" : "Sound on"}
            </button>
          )}
        </div>
      </header>

      <div className={styles.content}>
        {scene === "home" && (
          <section className={styles.intro} aria-labelledby="home-title">
            <p className={styles.eyebrow}><span className={styles.signal} /> TRANSMISSION RECEIVED · 02:14 AM</p>
            <h1 id="home-title">404 — Page not found</h1>
            <p className={styles.description}>We couldn’t find the page at this address. The link may be outdated or the address may be incorrect. Return home, or investigate the unexplained signal from the lower levels.</p>
            <button className={styles.startButton} type="button" onClick={start}>Investigate the signal <span aria-hidden="true">→</span></button>
            <p className={styles.meta}>FIELD LOG 004 · FACILITY STATUS UNKNOWN</p>
          </section>
        )}
        {scene === "part-a" && <PartA muted={muted} onComplete={() => setScene("part-b")} />}
        {scene === "part-b" && <PartB muted={muted} onComplete={() => setScene("complete")} />}
        {scene === "complete" && (
          <section className={styles.completion} aria-labelledby="complete-title">
            <p className={styles.eyebrow}>END OF PREVIEW</p>
            <h1 id="complete-title">Signal logged.</h1>
            <p className={styles.description}>This placeholder run is complete. You can start again from the beginning.</p>
            <button className={styles.startButton} type="button" onClick={start}>Replay from the beginning <span aria-hidden="true">↻</span></button>
          </section>
        )}
      </div>
      <footer className={styles.footer}><span>SECTOR 04</span><span>NO EXTERNAL SIGNAL</span><span>POWER <b>STABLE</b></span></footer>
    </main>
  );
}
