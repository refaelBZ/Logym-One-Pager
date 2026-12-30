import Card from '../Card';
import EarlyAccessForm from '../EarlyAccess/EarlyAccessForm';
import Section from '../Section';
import { CTA_LOCATION } from '@/lib/analytics';
import styles from './style.module.scss';

export default function FinalCTA() {
  return (
    <Section title="Don't lose sight of your progress.">
      <Card variant="interactive" className={styles.card}>
        <EarlyAccessForm location={CTA_LOCATION.landingFooter} />
      </Card>
    </Section>
  );
}
