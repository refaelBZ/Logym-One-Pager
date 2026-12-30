import PhoneFrame from '../PhoneFrame';
import Section from '../Section';

export default function ProgressSection() {
  return (
    <Section
      split
      title="Know what you lifted. Know where you stand."
      lead="See how each lift changes over sessions. Pick an exercise and compare each session with the one before, as a percentage."
    >
      <PhoneFrame
        screen="progress"
        alt="Logym progress screen showing Bench press percentage changes across five sessions"
      />
    </Section>
  );
}
