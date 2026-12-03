"use client";
import React, { useState, useEffect } from 'react';
import styles from './style.module.scss';

export default function ProgressBar({ percent, isVisible = false }) {
  const [displayPercent, setDisplayPercent] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setDisplayPercent(0);
      return;
    }

    const targetPercent = percent < 20 ? 0 : percent;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayPercent(targetPercent);
      return;
    }

    const duration = 1000; // 1 second
    const steps = 60;
    const increment = targetPercent / steps;
    const stepDuration = duration / steps;

    let currentPercent = 0;
    const timer = setInterval(() => {
      currentPercent += increment;
      if (currentPercent >= targetPercent) {
        currentPercent = targetPercent;
        clearInterval(timer);
      }
      setDisplayPercent(currentPercent);
    }, stepDuration);

    return () => clearInterval(timer);
  }, [isVisible, percent]);

  return (
    <div className={styles.bar} aria-hidden="true">
      <div 
        className={styles.fill} 
        style={{ width: `${displayPercent}%` }}
      ></div>
    </div>
  );
}