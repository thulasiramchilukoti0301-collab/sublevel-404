import Link from "next/link";
import styles from "./page.module.css";

export default function NotFound() {
  return (
    <main className={styles.errorPage}>
      <p className={styles.eyebrow}>SUBLEVEL 404 / ROUTE ERROR</p>
      <h1>This corridor does not exist.</h1>
      <p>The address may be incomplete, or the signal has led you somewhere unknown.</p>
      <Link className={styles.homeLink} href="/">Return home</Link>
    </main>
  );
}
