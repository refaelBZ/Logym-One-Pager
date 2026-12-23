"use client";
import { useEffect, useRef } from "react";
import styles from "./style.module.scss";
import { useImmediateAnimation } from "../../hooks/useScrollAnimation";
import EarlyAccessButton from "../EarlyAccess/EarlyAccessButton";
import { CTA_LOCATION } from "@/lib/analytics";
import { WAITLIST_SOCIAL_PROOF } from "@/lib/site";
import buttonStyles from "../Button/style.module.scss";

function AppleMark() {
  return (
    <svg className={`${styles.mark} ${styles.markApple}`} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#fff"
        d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
      />
    </svg>
  );
}

function PlayMark() {
  return (
    <svg className={`${styles.mark} ${styles.markPlay}`} viewBox="0 0 466 511.98" aria-hidden="true">
      <path fill="#EA4335" d="M199.9 237.8 1.4 470.17c7.22 24.57 30.16 41.81 55.8 41.81 11.16 0 20.93-2.79 29.3-8.37l244.16-139.46L199.9 237.8z" />
      <path fill="#FBBC04" d="m433.91 205.1-104.65-60-111.61 110.22 113.01 108.83 104.64-58.6c18.14-9.77 30.7-29.3 30.7-50.23-1.4-20.93-13.95-40.46-32.09-50.22z" />
      <path fill="#34A853" d="M199.42 273.45 329.27 145.1 87.9 8.37C79.53 2.79 68.36 0 57.2 0 30.7 0 6.98 18.14 1.4 41.86l198.02 231.59z" />
      <path fill="#4285F4" d="M1.39 41.86C0 46.04 0 51.63 0 57.2v397.64c0 5.57 0 9.76 1.4 15.34l216.27-214.86L1.39 41.86z" />
    </svg>
  );
}

export default function Hero() {
  const textRef = useImmediateAnimation(300);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pause = () => video.pause();
    pause();
    video.addEventListener("play", pause);
    return () => video.removeEventListener("play", pause);
  }, []);

  return (
    <section className={styles.hero}>
      <video
        ref={videoRef}
        className={`${styles.bgVideo} ken-burns`}
        autoPlay
        muted
        loop
        playsInline
        poster="/Hero.webp"
        preload="metadata"
        aria-hidden="true"
        disablePictureInPicture
        tabIndex={-1}
      >
        <source src="/HeroVid.webm" type="video/webm" />
      </video>
      <div className={styles.overlay} />
      <div className={styles.heroContent}>
        <div className={styles.textWrapper} ref={textRef}>
          <h1 className={`${styles.title} animate-on-scroll`} data-stagger="0">
            STOP CHECKING BOXES. <span className={styles.highlight}>START SEEING RESULTS.</span>
          </h1>
          <p className={`${styles.subtitle} animate-on-scroll`} data-stagger="1">
            Logym is a workout tracker: log weight and reps in seconds and see your progress over time.
          </p>
          <EarlyAccessButton
            location={CTA_LOCATION.landingHero}
            className={buttonStyles.button}
          >
            Join the waitlist
          </EarlyAccessButton>
          <div className={styles.launch}>
            <p className={styles.proof}>{WAITLIST_SOCIAL_PROOF}</p>
            <p className={styles.overline}>Coming soon</p>
            <div className={styles.stores}>
              <div className={styles.store} role="img" aria-label="Coming soon on the App Store">
                <AppleMark />
                <span aria-hidden="true">App Store</span>
              </div>
              <div className={styles.store} role="img" aria-label="Coming soon on Google Play">
                <PlayMark />
                <span aria-hidden="true">Google Play</span>
              </div>
            </div>
          </div>
        </div>
        <div className={`${styles.mockupWrapper} animate-slide-right`}>
          {/* כאן ייכנס המוקאפ המרחף של האפליקציה, אולי עם GIF בפנים */}
          {/* לדוגמה: <img src="/logym-mockup.png" alt="Logym App Interface" /> */}
        </div>
      </div>
    </section>
  );
}
