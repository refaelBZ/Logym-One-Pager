import EarlyAccessForm from '../EarlyAccess/EarlyAccessForm';
import PhoneFrame from '../PhoneFrame';
import { CTA_LOCATION } from '@/lib/analytics';
import styles from './style.module.scss';

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.copy}>
        <h1 id="hero-title" className={styles.title}>
          Effortless <span className={styles.nowrap}>real-time</span> workout logging. <span className={styles.highlight}>Progress you can see.</span>
        </h1>
        <p className={styles.subtitle}>
          A workout log for strength training. Record weight, reps and difficulty set by set, as you lift.
        </p>
        <EarlyAccessForm location={CTA_LOCATION.landingHero} />
        <p className={styles.platforms}>Coming soon to iOS and Android</p>
      </div>
      <PhoneFrame
        screen="workout"
        priority
        alt="Logym workout screen for Bench press with weight, reps and difficulty pickers and a Complete set button"
      />
    </section>
  );
}
