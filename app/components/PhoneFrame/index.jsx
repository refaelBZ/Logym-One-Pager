import Image from 'next/image';
import styles from './style.module.scss';

// A full app screen (status bar included) from public/screens, all 804x1748.
export default function PhoneFrame({ screen, alt, priority = false }) {
  return (
    <div className={styles.frame}>
      <Image
        className={styles.screen}
        src={`/screens/${screen}.webp`}
        alt={alt}
        width={804}
        height={1748}
        sizes="300px"
        priority={priority}
      />
    </div>
  );
}
