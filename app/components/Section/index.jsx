import { useId } from 'react';
import styles from './style.module.scss';

// A home page section with its shared heading. `split` puts the heading beside the children from tablet up.
export default function Section({ title, lead, split = false, children }) {
  const titleId = useId();

  return (
    <section className={`${styles.section} ${split ? styles.split : ''}`} aria-labelledby={titleId}>
      <div className={styles.heading}>
        <h2 id={titleId} className={styles.title}>{title}</h2>
        {lead ? <p className={styles.lead}>{lead}</p> : null}
      </div>
      {children}
    </section>
  );
}
