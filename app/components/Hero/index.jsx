"use client";
import { useEffect, useRef } from "react";
import styles from "./style.module.scss";
import { useImmediateAnimation } from "../../hooks/useScrollAnimation";
import EarlyAccessButton from "../EarlyAccess/EarlyAccessButton";
import { CTA_LOCATION } from "@/lib/analytics";
import { WAITLIST_SOCIAL_PROOF } from "@/lib/site";
import buttonStyles from "../Button/style.module.scss";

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
            <p className={styles.comingSoon}>
              iOS and Android are coming soon. Join the waitlist and we&apos;ll
              email you when the apps open.
            </p>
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
