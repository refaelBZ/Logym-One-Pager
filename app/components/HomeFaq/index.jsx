import { FaqItems } from '../blog/Faq';
import Card from '../Card';
import Section from '../Section';
import { MINIMUM_AGE } from '@/lib/legal';
import styles from './style.module.scss';

// Every answer states app behavior. Check it against the app before changing it.
const items = [
  {
    question: 'How much does Logym cost?',
    answer:
      'Free trial, then a paid plan. After the trial you can still see your history and export it. Logging new workouts and viewing progress charts need a paid plan.',
  },
  {
    question: 'Which phones is it for?',
    answer: 'Logym is coming soon to iOS and Android.',
  },
  {
    question: 'Is there an age limit?',
    answer: `You need to be ${MINIMUM_AGE} or older to use Logym.`,
  },
  {
    question: 'Can I take my data with me?',
    answer: 'Yes. You can export your workout data as CSV or JSON, including after the trial.',
  },
  {
    question: 'When does it launch?',
    answer: 'There is no date yet. Join the waitlist and we will email you when early access opens.',
  },
];

export default function HomeFaq() {
  return (
    <Section title="Questions">
      <Card className={styles.card}>
        <FaqItems items={items} />
      </Card>
    </Section>
  );
}
