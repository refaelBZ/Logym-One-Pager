export const PLATES = {
  kg: [20, 15, 10, 5, 2.5, 1.25],
  lb: [45, 35, 25, 10, 5, 2.5],
};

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
  available.forEach((plate) => {
    const size = toMilli(plate);
    while (remaining >= size) {
      plates.push(plate);
      remaining -= size;
    }
  });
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
  return plates;
}

export function platesPerSide({ target, barWeight, unit, plates }) {
  const resolved = resolvePlates(unit, plates);
  if (!resolved.ok) return resolved;
  if (!Number.isFinite(target) || target <= 0) {
    return { ok: false, error: 'Enter a target weight greater than 0.' };
  }
  if (!Number.isFinite(barWeight) || barWeight < 0) {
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
  if (!Number.isFinite(target) || !Number.isFinite(barWeight) || barWeight < 0) {
    return { ok: false, exact: false, lower: null, upper: null };
  }
  const resolved = resolvePlates(unit, plates);
  if (!resolved.ok) return { ok: false, exact: false, lower: null, upper: null };

  const exact = platesPerSide({ target, barWeight, unit, plates: resolved.plates });
  if (exact.ok) return { ok: true, exact: true, lower: target, upper: target };

  const bar = toMilli(barWeight);
  const aim = toMilli(target);
  const maxSide = Math.max(0, aim - bar, 0) / 2 + toMilli(250);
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
