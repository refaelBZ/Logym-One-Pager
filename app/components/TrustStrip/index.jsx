import styles from "./style.module.scss";

const facts = [
  "Your own workouts",
  "Weight, reps, difficulty",
  "Rest between sets",
  "Visual progress",
];

function AppleMark() {
  return (
    <svg className={styles.mark} viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M14.2 9.5c0-2 1.6-2.9 1.7-3-1-.1-1.9.6-2.4.6-.5 0-1.3-.6-2.2-.5-1.1 0-2.2.7-2.7 1.7-1.2 2-.3 5 0.8 6.6.6.8 1.2 1.7 2.1 1.6.8 0 1.2-.5 2.2-.5s1.3.5 2.2.5c.9 0 1.5-.8 2.1-1.6.6-.9 0.9-1.8.9-1.8s-1.9-.7-1.9-2.6zM12.5 4.2c.5-.6.8-1.4.7-2.2-.7 0-1.5.5-2 1.1-.4.5-.8 1.4-.7 2.1.8.1 1.5-.4 2-1z"
      />
    </svg>
  );
}

function PlayMark() {
  return (
    <svg className={styles.mark} viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#34A853" d="M2.2 2.4 10.2 9 2.2 15.6z" />
      <path fill="#FBBC04" d="M10.2 9 14.6 6.4 16.4 9.2 14.6 12z" />
      <path fill="#4285F4" d="M2.2 15.6 10.2 9 14.6 12 4.4 16.4z" />
      <path fill="#EA4335" d="M2.2 2.4 4.4 1.6 14.6 6.4 10.2 9z" />
    </svg>
  );
}

function StoreBadge({ name, label, children }) {
  return (
    <li>
      <div className={styles.badge} role="img" aria-label={label}>
        {children}
        <span className={styles.badgeText}>
          <span className={styles.kicker}>Coming soon</span>
          <span className={styles.store}>{name}</span>
        </span>
      </div>
    </li>
  );
}

export default function TrustStrip() {
  return (
    <section className={styles.strip} aria-label="What Logym includes">
      <ul className={styles.badges}>
        <StoreBadge name="App Store" label="Coming soon on the App Store">
          <AppleMark />
        </StoreBadge>
        <StoreBadge name="Google Play" label="Coming soon on Google Play">
          <PlayMark />
        </StoreBadge>
      </ul>
      <ul className={styles.facts}>
        {facts.map((fact) => (
          <li className={styles.chip} key={fact}>{fact}</li>
        ))}
      </ul>
    </section>
  );
}
