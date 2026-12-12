import { formatWeight } from './format';
import { brzycki, epley, estimateOneRepMax, percentageTable } from './one-rep-max';
import { LB_PER_KG } from './units';

const KILOGRAMS = [1.25, 2.5, 5, 10, 15, 20, 25, 40, 50, 60, 80, 100, 120, 140, 160, 180, 200];

export function percentUse(percent) {
  if (percent < 65) return 'Warm-up';
  if (percent < 80) return 'Volume';
  if (percent < 90) return 'Strength';
  return 'Heavy';
}

export function platesPerSideChart() {
  return [1, 2, 3, 4, 5, 6].map((count) => ({
    count,
    kg: 20 + count * 40,
    lb: 45 + count * 90,
  }));
}

export function kilogramsToPounds() {
  return KILOGRAMS.map((kg) => ({
    kg,
    lb: Math.round(kg * LB_PER_KG * 10) / 10,
  }));
}

export function percentageReference() {
  return percentageTable(100).map((row) => ({
    percent: row.percent,
    weight: row.weight,
    use: percentUse(row.percent),
  }));
}

export function repPercentReference() {
  const rows = [];
  for (let reps = 1; reps <= 12; reps += 1) {
    if (reps === 1) {
      rows.push({ reps, epley: 100, brzycki: 100 });
    } else {
      rows.push({
        reps,
        epley: 100 / epley(1, reps),
        brzycki: 100 / brzycki(1, reps),
      });
    }
  }
  return rows;
}

export function fiveRepExample() {
  const result = estimateOneRepMax(100, 5);
  return {
    weight: 100,
    reps: 5,
    epley: formatWeight(result.epley),
    brzycki: formatWeight(result.brzycki),
    average: formatWeight(result.average),
  };
}
