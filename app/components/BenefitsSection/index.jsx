"use client";
import styles from "./style.module.scss";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";
import { FiEye, FiTrendingUp, FiClock } from "react-icons/fi";

const benefits = [
  {
    icon: <FiEye size={40} strokeWidth={1.75} />,
    title: "Clarity & Focus",
    text: "See last time's weight and reps on the exercise before you log the set."
  },
  {
    icon: <FiTrendingUp size={40} strokeWidth={1.75} />,
    title: "Data-Driven Motivation",
    text: "See your progress visually and stay relentlessly motivated on your journey."
  },
  {
    icon: <FiClock size={40} strokeWidth={1.75} />,
    title: "Results You Can See & Feel",
    text: "Save precious time on logging and invest it in hard work that pays off."
  }
];

function BenefitRow({ item, idx }) {
  const rowRef = useScrollAnimation({ threshold: 0.3 });
  const reversed = idx % 2 === 1;

  return (
    <div
      className={`${styles.benefitRow} ${reversed ? styles.reversed : ''}`}
      ref={rowRef}
    >
      <div className={`${styles.textContainer} ${reversed ? 'animate-slide-left' : 'animate-slide-right'}`}>
        <h3 className={styles.benefitTitle}>{item.title}</h3>
        <p className={styles.benefitText}>{item.text}</p>
      </div>
      <div className={`${styles.iconContainer} ${reversed ? 'animate-slide-right' : 'animate-slide-left'}`}>
        {item.icon}
      </div>
    </div>
  );
}

export default function BenefitsSection() {
  const titleRef = useScrollAnimation({ threshold: 0.4 });
  return (
    <section className={styles.benefitsSection}>
      <div className={styles.backgroundVisual} aria-hidden="true"></div>
      <div className={`${styles.intro} animate-on-scroll`} ref={titleRef}>
        <h2 className={styles.title}>More than tracking. Real results.</h2>
      </div>
      <div className={styles.benefitsContainer}>
        {benefits.map((item, idx) => (
          <BenefitRow item={item} idx={idx} key={idx} />
        ))}
      </div>
    </section>
  );
}
