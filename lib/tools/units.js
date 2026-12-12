export const LB_PER_KG = 2.2046226218;

const BARS = [
  { kg: 20, lb: 45 },
  { kg: 15, lb: 35 },
  { kg: 10, lb: 25 },
];

export function convertWeight(value, from, to) {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number) || from === to) return number;
  return from === 'kg' ? number * LB_PER_KG : number / LB_PER_KG;
}

export function convertWeightString(value, from, to) {
  if (from === to) return String(value ?? '');
  if (String(value ?? '').trim() === '') return '';
  const converted = convertWeight(value, from, to);
  if (!Number.isFinite(converted)) return '';
  return String(Math.round(converted * 10) / 10);
}

export function convertBarString(value, from, to) {
  if (from === to) return String(value ?? '');
  const number = Number(value);
  const pair = BARS.find((bar) => Math.abs(bar[from] - number) < 0.001);
  if (pair) return String(pair[to]);
  return convertWeightString(value, from, to);
}

export function convertRatioPair(bodyweight, liftWeight, from, to) {
  if (from === to) {
    return { bodyweight: String(bodyweight), liftWeight: String(liftWeight) };
  }
  const bodySource = String(bodyweight ?? '').trim();
  const liftSource = String(liftWeight ?? '').trim();
  if (bodySource === '' || liftSource === '') {
    return {
      bodyweight: convertWeightString(bodyweight, from, to),
      liftWeight: convertWeightString(liftWeight, from, to),
    };
  }
  const bodyNumber = Number(bodySource);
  const liftNumber = Number(liftSource);
  if (!Number.isFinite(bodyNumber) || bodyNumber <= 0 || !Number.isFinite(liftNumber)) {
    return {
      bodyweight: convertWeightString(bodyweight, from, to),
      liftWeight: convertWeightString(liftWeight, from, to),
    };
  }
  const body = Math.round(convertWeight(bodyNumber, from, to) * 10) / 10;
  const ratio = liftNumber / bodyNumber;
  let nextLift = Math.round(body * ratio * 10) / 10;
  if (body > 0 && nextLift / body < ratio - 1e-9) {
    nextLift = Math.round((nextLift + 0.1) * 10) / 10;
  }
  return { bodyweight: String(body), liftWeight: String(nextLift) };
}
