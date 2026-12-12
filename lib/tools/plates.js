import { formatInput } from './format';

export const PLATES = {
  kg: [20, 15, 10, 5, 2.5, 1.25],
  lb: [45, 35, 25, 10, 5, 2.5],
};

const MAX_PLATES_PER_SIDE = 40;
const MAX_SIDE_UNITS = 4000;

export const DEFAULT_BAR = { kg: 20, lb: 45 };

const RAMP = [
  { percent: 0, reps: '8-10' },
  { percent: 40, reps: '5' },
  { percent: 60, reps: '3' },
  { percent: 80, reps: '2' },
  { percent: 100, reps: 'Work' },
];

function toMilli(value) {
  return Math.round(value * 1000);
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x;
}

function resolvePlates(unit, plates) {
  if (plates == null) {
    const standard = PLATES[unit];
    if (!standard) return { ok: false, error: 'Choose kilograms or pounds.' };
    return { ok: true, plates: standard };
  }
  if (!Array.isArray(plates) || plates.some((plate) => !Number.isFinite(plate) || plate <= 0)) {
    return { ok: false, error: 'That weight cannot be loaded with this plate set.' };
  }
  return { ok: true, plates: [...plates].sort((a, b) => b - a) };
}

function greedyPlates(available, sideMilli) {
  let remaining = sideMilli;
  const plates = [];
  for (let index = 0; index < available.length; index += 1) {
    const plate = available[index];
    const size = toMilli(plate);
    if (size <= 0) return null;
    while (remaining >= size) {
      if (plates.length >= MAX_PLATES_PER_SIDE) return null;
      plates.push(plate);
      remaining -= size;
    }
  }
  return remaining === 0 ? plates : null;
}

function combination(available, sideMilli) {
  if (sideMilli === 0) return [];
  if (!available.length) return null;
  const items = available.map((plate) => ({ plate, size: toMilli(plate) }));
  const step = items.reduce((current, item) => gcd(current, item.size), items[0].size);
  if (!step || sideMilli % step !== 0) return null;
  const target = sideMilli / step;
  if (target > 20000) return null;
  const used = new Int32Array(target + 1);
  used.fill(-1);
  const reachable = new Uint8Array(target + 1);
  reachable[0] = 1;
  items.forEach((item, index) => {
    const size = item.size / step;
    for (let weight = size; weight <= target; weight += 1) {
      if (reachable[weight - size] && !reachable[weight]) {
        reachable[weight] = 1;
        used[weight] = index;
      }
    }
  });
  if (!reachable[target]) return null;
  const counts = new Array(items.length).fill(0);
  let weight = target;
  while (weight > 0) {
    const index = used[weight];
    if (index < 0) return null;
    counts[index] += 1;
    weight -= items[index].size / step;
  }
  const plates = [];
  counts.forEach((count, index) => {
    for (let copy = 0; copy < count; copy += 1) plates.push(items[index].plate);
  });
  if (plates.length > MAX_PLATES_PER_SIDE) return null;
  return plates;
}

export function weightCap(unit) {
  return unit === 'lb' ? 3300 : 1500;
}

export function weightBoundsError(unit) {
  const label = unit === 'lb' ? 'lb' : 'kg';
  return `Enter a weight between 1 and ${weightCap(unit)} ${label}.`;
}

export function platesPerSide({ target, barWeight, unit, plates }) {
  const resolved = resolvePlates(unit, plates);
  if (!resolved.ok) return resolved;
  if (!Number.isFinite(target) || target < 1 || target > weightCap(unit)) {
    return { ok: false, error: weightBoundsError(unit) };
  }
  if (!Number.isFinite(barWeight) || barWeight < 0 || barWeight > weightCap(unit)) {
    return { ok: false, error: 'Enter a bar weight of 0 or more.' };
  }
  if (target < barWeight) {
    return { ok: false, error: 'The target is lighter than the bar.' };
  }

  const perSide = toMilli(target) - toMilli(barWeight);
  if (perSide % 2 !== 0) {
    return { ok: false, error: 'That weight cannot be split evenly on both sides.' };
  }

  const side = perSide / 2;
  if (side > 0 && resolved.plates.length === 0) {
    return { ok: false, error: 'Select at least one plate.' };
  }
  const loaded = greedyPlates(resolved.plates, side) ?? combination(resolved.plates, side);
  if (!loaded) {
    return { ok: false, error: 'That weight cannot be loaded with this plate set.' };
  }

  return { ok: true, plates: loaded, perSide: perSide / 2000 };
}

function reachableSides(plates, maxSideMilli) {
  const sizes = plates.map(toMilli).filter((size) => size > 0);
  if (!sizes.length) return { step: 1, flags: Uint8Array.of(1) };
  const step = sizes.reduce((current, size) => gcd(current, size));
  const maxUnits = Math.max(0, Math.floor(maxSideMilli / step));
  const flags = new Uint8Array(maxUnits + 1);
  flags[0] = 1;
  sizes
    .map((size) => size / step)
    .filter((size) => Number.isInteger(size) && size > 0)
    .sort((a, b) => a - b)
    .forEach((size) => {
      for (let weight = size; weight <= maxUnits; weight += 1) {
        if (flags[weight - size]) flags[weight] = 1;
      }
    });
  return { step, flags };
}

export function nearestLoadable({ target, barWeight, unit, plates }) {
  if (!Number.isFinite(target) || target < 0 || target > weightCap(unit) + 1 || !Number.isFinite(barWeight) || barWeight < 0) {
    return { ok: false, exact: false, lower: null, upper: null };
  }
  const resolved = resolvePlates(unit, plates);
  if (!resolved.ok) return { ok: false, exact: false, lower: null, upper: null };

  const exact = platesPerSide({ target, barWeight, unit, plates: resolved.plates });
  if (exact.ok) return { ok: true, exact: true, lower: target, upper: target };

  const bar = toMilli(barWeight);
  const aim = toMilli(target);
  const maxSide = Math.min(toMilli(weightCap(unit)), Math.max(0, aim - bar, 0) / 2 + toMilli(250));
  const sizes = resolved.plates.map(toMilli).filter((size) => size > 0);
  const smallest = sizes.length ? Math.min(...sizes) : 1;
  if (Math.floor(maxSide / smallest) > MAX_SIDE_UNITS) {
    return { ok: false, exact: false, lower: null, upper: null };
  }
  const { step, flags } = reachableSides(resolved.plates, maxSide);
  let lower = null;
  let upper = null;
  for (let weight = 0; weight < flags.length; weight += 1) {
    if (!flags[weight]) continue;
    const total = bar + 2 * weight * step;
    if (total <= aim) lower = total / 1000;
    if (total >= aim) {
      upper = total / 1000;
      break;
    }
  }
  if (aim < bar) {
    lower = null;
    upper = barWeight;
  }
  return { ok: lower != null || upper != null, exact: false, lower, upper };
}

function atMost({ limit, ceiling, barWeight, unit, plates }) {
  const capped = Math.min(limit, ceiling);
  const nearest = nearestLoadable({ target: capped, barWeight, unit, plates });
  if (!nearest.ok) return null;
  if (nearest.exact) return capped;
  if (nearest.lower != null && nearest.lower <= capped) return nearest.lower;
  return null;
}

export function warmupRamp({ target, barWeight, unit, plates }) {
  const exact = platesPerSide({ target, barWeight, unit, plates });
  if (!exact.ok) return [];
  const sets = [];
  const seen = new Set();
  RAMP.forEach((step) => {
    const raw = step.percent === 0 ? barWeight : target * (step.percent / 100);
    const weight = atMost({
      limit: raw,
      ceiling: target,
      barWeight,
      unit,
      plates,
    });
    if (weight == null) return;
    const key = toMilli(weight);
    if (seen.has(key)) return;
    seen.add(key);
    const loaded = platesPerSide({ target: weight, barWeight, unit, plates });
    let role = 'warmup';
    if (step.percent === 100) role = 'work';
    else if (toMilli(weight) === toMilli(barWeight)) role = 'bar';
    sets.push({
      role,
      percent: step.percent,
      weight,
      reps: step.reps,
      plates: loaded.ok ? loaded.plates : [],
    });
  });
  return sets;
}

export function snapToLoadable({ target, barWeight, unit, plates }) {
  const numeric = Number(target);
  if (!Number.isFinite(numeric)) return '';
  const nearest = nearestLoadable({
    target: Math.min(Math.max(numeric, 0), weightCap(unit)),
    barWeight,
    unit,
    plates,
  });
  if (nearest.exact) return formatInput(Math.min(numeric, weightCap(unit)));
  const candidates = [nearest.lower, nearest.upper].filter((value) => value != null && value >= 1);
  if (candidates.length) {
    candidates.sort((left, right) => Math.abs(left - numeric) - Math.abs(right - numeric));
    return formatInput(candidates[0]);
  }
  const step = unit === 'lb' ? 5 : 2.5;
  const snapped = Math.round(numeric / step) * step;
  return formatInput(Math.min(Math.max(snapped, step), weightCap(unit)));
}
