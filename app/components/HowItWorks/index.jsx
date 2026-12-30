import PhoneFrame from '../PhoneFrame';
import Section from '../Section';
import styles from './style.module.scss';

const steps = [
  {
    title: 'Open your workout',
    text: 'The next time you do it, your last numbers are already in the pickers.',
    screen: 'home',
    alt: 'Logym home screen with a workout ready to start',
  },
  {
    title: 'Change what differs',
    text: 'Adjust weight, reps or difficulty (1 to 10), then complete the set.',
    screen: 'workout',
    alt: 'Logym pickers set to weight 24, 9 reps and difficulty 9',
  },
  {
    title: 'Rest',
    text: 'Between sets, a timer counts down your rest.',
    screen: 'rest',
    alt: 'Logym rest timer after the first of four sets',
  },
];

export default function HowItWorks() {
  return (
    <Section title="How it works">
      <ol className={styles.steps}>
        {steps.map((step) => (
          <li className={styles.step} key={step.screen}>
            <h3 className={styles.title}>{step.title}</h3>
            <p className={styles.text}>{step.text}</p>
            <PhoneFrame screen={step.screen} alt={step.alt} />
          </li>
        ))}
      </ol>
    </Section>
  );
}
