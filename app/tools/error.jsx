'use client';

import styles from './tools.module.scss';
import { STORAGE_KEY } from './state';

export default function ToolsError({ reset }) {
  function onReset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be blocked. The reload still drops the query string.
    }
    const path = window.location.pathname;
    reset();
    window.location.assign(path);
  }

  return (
    <div className={`${styles.wrap} ${styles.page}`}>
      <h1 className={styles.title}>This calculator hit a problem</h1>
      <p className={styles.intro}>The saved numbers could not be used. Reset to start again.</p>
      <button className={styles.button} type="button" onClick={onReset}>Reset calculator</button>
    </div>
  );
}
