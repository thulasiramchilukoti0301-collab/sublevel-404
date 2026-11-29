import type { PartProps } from "../shared/types";
import styles from "./PartA.module.css";

export default function PartA({ onComplete, muted }: PartProps) {
  return (
    <section className={styles.scene} aria-labelledby="part-a-title">
      <p className={styles.label}>PART A / ENTRY LEVEL</p>
      <h1 id="part-a-title">The service corridor</h1>
      <p className={styles.copy}>
        The station is quiet. A status lamp pulses somewhere beyond the sealed door.
      </p>
      <p className={styles.status}>AUDIO {muted ? "MUTED" : "ENABLED"} · SIGNAL UNRESOLVED</p>
      <button className={styles.action} onClick={onComplete} type="button">
        Continue to the lower level <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}
