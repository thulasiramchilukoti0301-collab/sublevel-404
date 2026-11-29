"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Receiver.module.css";

type ReceiverProps = { muted: boolean; connected: boolean; onConnect: () => void };
export const ELIAS_MESSAGE = "Can you hear me? Don't panic. The floor you're on isn't supposed to exist. I need you to listen carefully.";

export default function Receiver({ muted, connected, onConnect }: ReceiverProps) {
  // Integer tenths avoid floating-point equality errors at 104.4 MHz.
  const [frequency, setFrequency] = useState(connected ? 1044 : 995);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const gain = useRef<GainNode | null>(null);
  const strength = Math.round(Math.max(0, 1 - Math.abs(frequency - 1044) / 35) * 100);

  useEffect(() => {
    if (muted || !audioEnabled || connected) return;
    let context: AudioContext | undefined;
    let noise: AudioBufferSourceNode | undefined;
    try {
      context = new AudioContext();
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise = context.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1600;
      gain.current = context.createGain();
      gain.current.gain.value = 0;
      noise.connect(filter).connect(gain.current).connect(context.destination);
      noise.start();
      void context.resume().catch(() => {});
    } catch {
      // Visual signal feedback and subtitles do not depend on audio availability.
    }
    return () => {
      noise?.stop();
      noise?.disconnect();
      gain.current?.disconnect();
      gain.current = null;
      void context?.close().catch(() => {});
    };
  }, [muted, audioEnabled, connected]);

  useEffect(() => {
    const node = gain.current;
    if (node) node.gain.setTargetAtTime((1 - strength / 100) * 0.035, node.context.currentTime, 0.08);
  }, [strength, muted, audioEnabled, connected]);

  function tune(value: number) {
    const next = Math.max(880, Math.min(1080, value));
    setAudioEnabled(true);
    setFrequency(next);
    if (next === 1044 && !connected) onConnect();
  }

  return (
    <section className={styles.radio} aria-label="Analog emergency receiver">
      <div className={styles.heading}><span>FIELD RECEIVER / FM</span><span>{connected ? "LOCKED" : "SEARCH"}</span></div>
      <div className={styles.instrument}>
        <div className={styles.dial}><input id="receiver-frequency" type="range" min={880} max={1080} step={1} value={frequency} disabled={connected} onChange={(event) => tune(Number(event.target.value))} aria-valuetext={`${(frequency / 10).toFixed(1)} megahertz`} aria-describedby="receiver-clue" /><span aria-hidden="true" style={{ transform: `rotate(${((frequency - 880) / 200) * 270 - 135}deg)` }} /></div>
        <div className={styles.readout}>
          <output htmlFor="receiver-frequency">{(frequency / 10).toFixed(1)} <small>MHz</small></output>
          <label htmlFor="receiver-signal">SIGNAL {connected ? 100 : strength}%</label>
          <meter id="receiver-signal" min={0} max={100} value={connected ? 100 : strength}>{strength}%</meter>
        </div>
      </div>
      <label className={styles.label} htmlFor="receiver-frequency">Drag the dial left/right, or use arrow keys</label>
      
      <div className={styles.adjust}>
        <button type="button" disabled={connected || frequency === 880} onClick={() => tune(frequency - 1)} aria-label="Tune down 0.1 megahertz">− 0.1</button>
        <span>88.0 — 108.0</span>
        <button type="button" disabled={connected || frequency === 1080} onClick={() => tune(frequency + 1)} aria-label="Tune up 0.1 megahertz">+ 0.1</button>
      </div>
      <p id="receiver-clue" className={styles.clue}>A scratched service note: “Past one-oh-four. Four small clicks.”</p>
      <p className={styles.subtitle} role="status">{connected ? `Elias: “${ELIAS_MESSAGE}”` : strength > 85 ? "[Static fades] A voice is almost clear. Adjust by one small step." : strength > 40 ? "[Broken voice] …hear… me…? The signal is getting stronger." : "[Broadband static] No clear voice. Try a higher frequency."}</p>
      {connected && <p className={styles.clue}>The emergency door release is now available. Open the elevator doors, then enter the service corridor.</p>}
    </section>
  );
}
