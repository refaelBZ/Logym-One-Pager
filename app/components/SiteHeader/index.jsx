import Link from 'next/link';
import EarlyAccessButton from '@/app/components/EarlyAccess/EarlyAccessButton';
import buttonStyles from '@/app/components/Button/style.module.scss';
import { CTA_LOCATION } from '@/lib/analytics';
import styles from './style.module.scss';

export default function SiteHeader({ current }) {
  return (
    <header className={styles.header}>
      <Link className={styles.logo} href="/">Logym</Link>
      <nav className={styles.nav} aria-label="Primary">
        <Link className={styles.link} href="/blog" aria-current={current === 'blog' ? 'page' : undefined}>
          Blog
        </Link>
        <Link className={styles.link} href="/tools" aria-current={current === 'tools' ? 'page' : undefined}>
          Tools
        </Link>
        <EarlyAccessButton
          className={`${buttonStyles.button} ${buttonStyles.compact}`}
          location={CTA_LOCATION.header}
        />
      </nav>
    </header>
  );
}
