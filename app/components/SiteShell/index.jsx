import Footer from '../Footer';
import SiteHeader from '../SiteHeader';
import SkipLink from '../SkipLink';
import styles from './style.module.scss';

export default function SiteShell({ children, current }) {
  return (
    <>
      <SkipLink />
      <SiteHeader current={current} />
      <main id="main" className={styles.main} tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}
