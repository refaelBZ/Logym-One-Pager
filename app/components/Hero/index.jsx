"use client";
import styles from "./style.module.scss";
import { useImmediateAnimation } from "../../hooks/useScrollAnimation";
import SiteHeader from "../SiteHeader";
import EarlyAccessButton from "../EarlyAccess/EarlyAccessButton";
import { CTA_LOCATION } from "@/lib/analytics";
import buttonStyles from "../Button/style.module.scss";

export default function Hero() {
  const textRef = useImmediateAnimation(300);

  return (
    <section className={styles.hero}>
      <video 
        className={`${styles.bgVideo} ken-burns`}
        autoPlay 
        muted 
        loop 
        playsInline
        poster="/Hero.webp"
        preload="metadata"
      >
        <source src="/HeroVid.webm" type="video/webm" />
        <source src="/Hero.webp" type="image/webp" />
        {/* Fallback לתמונה אם הוידאו לא נתמך */}
        <div className={styles.bgImage} />
      </video>
      <div className={styles.overlay} />
      <SiteHeader variant="landing" current="home" />
      <div className={styles.heroContent}>
        <div className={styles.textWrapper} ref={textRef}>
          <h1 className={`${styles.title} animate-on-scroll`} data-stagger="0">
            STOP CHECKING BOXES. <span className={styles.highlight}>START SEEING RESULTS.</span>
          </h1>
          <p className={`${styles.subtitle} animate-on-scroll`} data-stagger="1">
            Logym is a workout tracker with a single workout screen: log every set in seconds and see your progress over time.
          </p>
          <EarlyAccessButton
            location={CTA_LOCATION.landingHero}
            className={`${buttonStyles.button} animate-on-scroll`}
          >
            Get early access
          </EarlyAccessButton>
        </div>
        <div className={`${styles.mockupWrapper} animate-slide-right`}>
          {/* כאן ייכנס המוקאפ המרחף של האפליקציה, אולי עם GIF בפנים */}
          {/* לדוגמה: <img src="/logym-mockup.png" alt="Logym App Interface" /> */}
        </div>
      </div>
    </section>
  );
} 