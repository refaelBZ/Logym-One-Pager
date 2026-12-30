import styles from './style.module.scss';

// `info` groups information or controls; `interactive` is the page's main action surface.
export default function Card({ variant = 'info', className = '', children }) {
  return <div className={`${styles[variant]} ${className}`}>{children}</div>;
}
