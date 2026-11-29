import type { PartProps } from "../shared/types";
import styles from "./PartB.module.css";

export default function PartB({ onComplete, muted }: PartProps) {
  return (
    <section className={styles.scene} aria-labelledby="part-b-title">
      <p className={styles.label}>PART B / LOWER LEVEL</p>
      <h1 id="part-b-title">Access granted</h1>
      <p className={styles.copy}>
        The keycard is already in your inventory. The next door is waiting.
      </p>
      <p className={styles.keycard}><span aria-hidden="true">▰</span> KEYCARD · ACQUIRED</p>
      <p className={styles.status}>AUDIO {muted ? "MUTED" : "ENABLED"} · ACCESS READY</p>
      <button className={styles.action} onClick={onComplete} type="button">
        Complete preview <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}
