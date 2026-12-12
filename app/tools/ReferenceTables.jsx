import { formatInput, formatWeight } from '@/lib/tools/format';
import {
  fiveRepExample,
  kilogramsToPounds,
  percentageReference,
  platesPerSideChart,
  repPercentReference,
} from '@/lib/tools/reference';
import styles from './tools.module.scss';

function percent(value) {
  return `${formatWeight(value)}%`;
}

function PlateReference() {
  const counts = platesPerSideChart();
  const conversions = kilogramsToPounds();

  return (
    <>
      <section className={styles.section} aria-labelledby="plate-weight-reference">
        <h2 id="plate-weight-reference" className={styles.sectionTitle}>Plate weight reference</h2>
        <p className={styles.prose}>
          One plate means the large plate on each side: a 20 kg plate or a 45 lb plate. The total includes a 20 kg bar or a 45 lb bar. The calculator above also loads 15, 10, 5, 2.5, and 1.25 kg plates, or 35, 25, 10, 5, and 2.5 lb plates.
        </p>
        <div className={styles.tableWrap}>
          <table className={`${styles.table} ${styles.compact}`}>
            <thead>
              <tr>
                <th scope="col">Plates per side</th>
                <th scope="col">Total kilograms</th>
                <th scope="col">Total pounds</th>
              </tr>
            </thead>
            <tbody>
              {counts.map((row) => (
                <tr key={row.count}>
                  <td>{row.count}</td>
                  <td className={styles.num}>{`${row.kg} kg`}</td>
                  <td className={styles.num}>{`${row.lb} lb`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="kilograms-to-pounds">
        <h2 id="kilograms-to-pounds" className={styles.sectionTitle}>Kilograms to pounds</h2>
        <p className={styles.prose}>
          Pounds are kilograms times 2.2046226218, rounded to one decimal. These are the plate sizes and barbell loads people look up most often.
        </p>
        <div className={styles.tableWrap}>
          <table className={`${styles.table} ${styles.compact}`}>
            <thead>
              <tr>
                <th scope="col">Kilograms</th>
                <th scope="col">Pounds</th>
              </tr>
            </thead>
            <tbody>
              {conversions.map((row) => (
                <tr key={row.kg}>
                  <td className={styles.num}>{formatInput(row.kg)}</td>
                  <td className={styles.num}>{formatWeight(row.lb)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function OneRmReference() {
  const example = fiveRepExample();
  const percentages = percentageReference();
  const reps = repPercentReference();

  return (
    <section className={styles.section} aria-labelledby="one-rm-percentages">
      <h2 id="one-rm-percentages" className={styles.sectionTitle}>1RM percentage reference</h2>
      <p className={styles.prose}>
        {`For ${example.weight} x ${example.reps}, Epley is ${example.epley}, Brzycki is ${example.brzycki}, and the average is ${example.average}. The calculator builds the same 5% steps from that average. This table uses an average of 100 so the weights are easy to scale. A completed single is already the max, and both formulas return the weight you entered.`}
      </p>
      <details className={styles.referenceDetails}>
        <summary>Show the percentage table</summary>
        <div className={styles.tableWrap}>
          <table className={`${styles.table} ${styles.compact}`}>
            <thead>
              <tr>
                <th scope="col">%</th>
                <th scope="col">Weight per 100</th>
                <th scope="col">Use</th>
              </tr>
            </thead>
            <tbody>
              {percentages.map((row) => (
                <tr key={row.percent}>
                  <td>{`${row.percent}%`}</td>
                  <td className={styles.num}>{formatWeight(row.weight)}</td>
                  <td className={styles.useCell}>{row.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <h3 className={styles.subhead}>Reps as a percent of one-rep max</h3>
      <p className={styles.prose}>
        A set of this many reps is about this share of the max. The percentages are the inverse of the same Epley and Brzycki formulas. One rep is the max itself.
      </p>
      <div className={styles.tableWrap}>
        <table className={`${styles.table} ${styles.compact}`}>
          <thead>
            <tr>
              <th scope="col">Reps</th>
              <th scope="col">Epley</th>
              <th scope="col">Brzycki</th>
            </tr>
          </thead>
          <tbody>
            {reps.map((row) => (
              <tr key={row.reps}>
                <td>{row.reps}</td>
                <td className={styles.num}>{percent(row.epley)}</td>
                <td className={styles.num}>{percent(row.brzycki)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function ReferenceTables({ slug }) {
  if (slug === 'plate-calculator') return <PlateReference />;
  if (slug === '1rm-calculator') return <OneRmReference />;
  return null;
}
