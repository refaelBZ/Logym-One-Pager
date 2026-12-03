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
            Get early access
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
