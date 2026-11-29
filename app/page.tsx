import Link from "next/link";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className={styles.brand}>SUBLEVEL / 404</span>
        <span className={styles.status}>FACILITY OPERATIONS</span>
      </header>
      <section className={styles.hero} aria-labelledby="facility-title">
        <p className={styles.eyebrow}>SUBTERRANEAN RESEARCH & INFRASTRUCTURE</p>
        <h1 id="facility-title">Progress starts<br />beneath the surface.</h1>
        <p className={styles.description}>SUBLEVEL is an independent research facility dedicated to resilient infrastructure, deep-earth observation, and the systems that keep our world running.</p>
        <Link className={styles.archive} href="/archives/sector-04" prefetch={false}>Explore the facility archive <span aria-hidden="true">↗</span></Link>
      </section>
      <section className={styles.details} aria-label="Facility information">
        <div><p className={styles.eyebrow}>01 / OUR WORK</p><h2>Built for the long term.</h2><p>Continuous observation. Careful maintenance. Research beyond the reach of everyday conditions.</p></div>
        <div><p className={styles.eyebrow}>02 / VISITOR NOTICE</p><h2>A working research site.</h2><p>Access to the facility is by appointment. Historical records are available through our digital archive.</p></div>
      </section>
      <footer className={styles.footer}><span>SUBLEVEL RESEARCH FACILITY</span><span>SECTOR 04 · EST. 1986</span></footer>
    </main>
  );
}
