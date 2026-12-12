import { DEFAULT_BAR, PLATES } from './plates';
import { convertBarString, convertRatioPair, convertWeightString } from './units';

const LIFT_IDS = ['squat', 'bench', 'deadlift', 'ohp'];
const TEMPLATE_IDS = ['5x5', 'ppl', 'upper-lower', 'full-body'];

export const LIMITS = {
  digits: 6,
  reps: 100,
  increment: 50,
  weight: { kg: 1500, lb: 3300 },
};

export function weightLimit(unit) {
  return unit === 'lb' ? LIMITS.weight.lb : LIMITS.weight.kg;
}

function hasParam(params, keys) {
  return keys.some((key) => params.has(key));
}

function preferredUnitOf(value) {
  return value === 'lb' ? 'lb' : 'kg';
}

export function sanitizeNumber(value, fallback, options = {}) {
  const max = options.max;
  const digits = options.digits ?? LIMITS.digits;
  if (value == null) return fallback;
  const trimmed = String(value).trim().replace(/,/g, '.');
  if (trimmed === '') return '';
  if (!/^\d+(\.\d{1,3})?$/.test(trimmed)) return fallback;
  if (trimmed.replace('.', '').length > digits) return fallback;
  const number = Number(trimmed);
  if (!Number.isFinite(number)) return fallback;
  if (max != null && number > max) return fallback;
  return trimmed;
}

export function normalizeDraft(raw, previous, options = {}) {
  const cleaned = String(raw ?? '').replace(/,/g, '.').replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');
  let next = dot === -1
    ? cleaned
    : `${cleaned.slice(0, dot)}.${cleaned.slice(dot + 1).replace(/\./g, '').slice(0, 3)}`;
  if (next.startsWith('.')) next = `0${next}`;
  if (next.replace('.', '').length > LIMITS.digits) return String(previous ?? '');
  if (next === '' || next.endsWith('.')) return next;
  const number = Number(next);
  if (!Number.isFinite(number)) return String(previous ?? '');
  if (options.max != null && number > options.max) return String(previous ?? '');
  return next;
}

export function sanitizeChoice(value, fallback, allowed, { blank = false } = {}) {
  if (value == null) return fallback;
  const trimmed = String(value).trim();
  if (trimmed === '') return blank ? '' : fallback;
  if (!allowed.includes(trimmed)) return fallback;
  return trimmed;
}

export function parsePlateSelection(value, unit) {
  const allowed = PLATES[unit];
  if (!allowed) return null;
  if (value == null) return allowed.join(',');
  const trimmed = String(value).trim();
  if (trimmed === '') return '';
  const tokens = trimmed.split(',').map((token) => token.trim()).filter(Boolean);
  const picked = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const plate = Number(tokens[index]);
    if (!allowed.includes(plate) || picked.includes(plate)) return null;
    picked.push(plate);
  }
  return allowed.filter((plate) => picked.includes(plate)).join(',');
}

function plateDefaults(unit) {
  return {
    unit,
    target: unit === 'lb' ? '225' : '100',
    bar: String(DEFAULT_BAR[unit]),
    plates: PLATES[unit].join(','),
  };
}

function unitChoice(value, fallback) {
  return sanitizeChoice(value, fallback, ['kg', 'lb']);
}

export function resolveOneRm({ params, saved, preferredUnit }) {
  const defaults = { unit: 'kg', weight: '100', reps: '5' };
  if (hasParam(params, ['u', 'w', 'r'])) {
    const unit = unitChoice(params.get('u'), preferredUnitOf(preferredUnit));
    const baseWeight = unit === 'lb' ? convertWeightString(defaults.weight, 'kg', 'lb') : defaults.weight;
    return {
      unit,
      weight: sanitizeNumber(params.has('w') ? params.get('w') : null, baseWeight, { max: weightLimit(unit) }),
      reps: sanitizeNumber(params.has('r') ? params.get('r') : null, defaults.reps, { max: LIMITS.reps }),
    };
  }
  if (saved && typeof saved === 'object') {
    const unit = unitChoice(saved.unit, defaults.unit);
    return {
      unit,
      weight: sanitizeNumber(saved.weight, defaults.weight, { max: weightLimit(unit) }),
      reps: sanitizeNumber(saved.reps, defaults.reps, { max: LIMITS.reps }),
    };
  }
  if (preferredUnit === 'lb') {
    return { unit: 'lb', weight: convertWeightString('100', 'kg', 'lb'), reps: '5' };
  }
  return { ...defaults };
}

export function resolvePlate({ params, saved, preferredUnit }) {
  if (hasParam(params, ['u', 't', 'b', 'p'])) {
    const unit = unitChoice(params.get('u'), preferredUnitOf(preferredUnit));
    const base = plateDefaults(unit);
    const plates = params.has('p')
      ? (parsePlateSelection(params.get('p'), unit) ?? base.plates)
      : base.plates;
    return {
      unit,
      target: sanitizeNumber(params.has('t') ? params.get('t') : null, base.target, { max: weightLimit(unit) }),
      bar: sanitizeNumber(params.has('b') ? params.get('b') : null, base.bar, { max: weightLimit(unit) }),
      plates,
    };
  }
  if (saved && typeof saved === 'object') {
    const unit = unitChoice(saved.unit, 'kg');
    const base = plateDefaults(unit);
    return {
      unit,
      target: sanitizeNumber(saved.target, base.target, { max: weightLimit(unit) }),
      bar: sanitizeNumber(saved.bar, base.bar, { max: weightLimit(unit) }),
      plates: parsePlateSelection(saved.plates, unit) ?? base.plates,
    };
  }
  return plateDefaults(preferredUnit === 'lb' ? 'lb' : 'kg');
}

export function resolveStandards({ params, saved, preferredUnit }) {
  const defaults = {
    unit: 'kg',
    sex: 'male',
    lift: 'squat',
    bodyweight: '80',
    liftWeight: '100',
  };
  if (hasParam(params, ['u', 's', 'l', 'bw', 'lw'])) {
    const unit = unitChoice(params.get('u'), preferredUnitOf(preferredUnit));
    const converted = unit === 'lb' ? convertRatioPair('80', '100', 'kg', 'lb') : null;
    return {
      unit,
      sex: sanitizeChoice(params.get('s'), defaults.sex, ['male', 'female']),
      lift: sanitizeChoice(params.get('l'), defaults.lift, LIFT_IDS),
      bodyweight: sanitizeNumber(params.has('bw') ? params.get('bw') : null, converted?.bodyweight ?? defaults.bodyweight, { max: weightLimit(unit) }),
      liftWeight: sanitizeNumber(params.has('lw') ? params.get('lw') : null, converted?.liftWeight ?? defaults.liftWeight, { max: weightLimit(unit) }),
    };
  }
  if (saved && typeof saved === 'object') {
    const unit = unitChoice(saved.unit, defaults.unit);
    return {
      unit,
      sex: sanitizeChoice(saved.sex, defaults.sex, ['male', 'female']),
      lift: sanitizeChoice(saved.lift, defaults.lift, LIFT_IDS),
      bodyweight: sanitizeNumber(saved.bodyweight, defaults.bodyweight, { max: weightLimit(unit) }),
      liftWeight: sanitizeNumber(saved.liftWeight, defaults.liftWeight, { max: weightLimit(unit) }),
    };
  }
  if (preferredUnit === 'lb') {
    return { ...defaults, unit: 'lb', ...convertRatioPair('80', '100', 'kg', 'lb') };
  }
  return { ...defaults };
}

export function resolveDouble({ params, saved, preferredUnit }) {
  const defaults = {
    unit: 'kg',
    repMin: '8',
    repMax: '12',
    reps: '8',
    weight: '20',
    increment: '2',
  };
  if (hasParam(params, ['u', 'min', 'max', 'reps', 'w', 'inc'])) {
    const unit = unitChoice(params.get('u'), preferredUnitOf(preferredUnit));
    const baseWeight = unit === 'lb' ? convertWeightString(defaults.weight, 'kg', 'lb') : defaults.weight;
    const baseIncrement = unit === 'lb' ? convertWeightString(defaults.increment, 'kg', 'lb') : defaults.increment;
    return {
      unit,
      repMin: sanitizeNumber(params.has('min') ? params.get('min') : null, defaults.repMin, { max: LIMITS.reps }),
      repMax: sanitizeNumber(params.has('max') ? params.get('max') : null, defaults.repMax, { max: LIMITS.reps }),
      reps: sanitizeNumber(params.has('reps') ? params.get('reps') : null, defaults.reps, { max: LIMITS.reps }),
      weight: sanitizeNumber(params.has('w') ? params.get('w') : null, baseWeight, { max: weightLimit(unit) }),
      increment: sanitizeNumber(params.has('inc') ? params.get('inc') : null, baseIncrement, { max: LIMITS.increment }),
    };
  }
  if (saved && typeof saved === 'object') {
    const unit = unitChoice(saved.unit, defaults.unit);
    return {
      unit,
      repMin: sanitizeNumber(saved.repMin, defaults.repMin, { max: LIMITS.reps }),
      repMax: sanitizeNumber(saved.repMax, defaults.repMax, { max: LIMITS.reps }),
      reps: sanitizeNumber(saved.reps, defaults.reps, { max: LIMITS.reps }),
      weight: sanitizeNumber(saved.weight, defaults.weight, { max: weightLimit(unit) }),
      increment: sanitizeNumber(saved.increment, defaults.increment, { max: LIMITS.increment }),
    };
  }
  if (preferredUnit === 'lb') {
    return {
      ...defaults,
      unit: 'lb',
      weight: convertWeightString(defaults.weight, 'kg', 'lb'),
      increment: convertWeightString(defaults.increment, 'kg', 'lb'),
    };
  }
  return { ...defaults };
}

function yesNo(value) {
  return sanitizeChoice(value, '', ['yes', 'no'], { blank: true });
}

export function resolveWeekly({ params, saved }) {
  if (hasParam(params, ['w', 'r', 's'])) {
    return {
      weightUp: yesNo(params.has('w') ? params.get('w') : ''),
      repsUp: yesNo(params.has('r') ? params.get('r') : ''),
      setsUp: yesNo(params.has('s') ? params.get('s') : ''),
    };
  }
  if (saved && typeof saved === 'object') {
    return {
      weightUp: yesNo(saved.weightUp),
      repsUp: yesNo(saved.repsUp),
      setsUp: yesNo(saved.setsUp),
    };
  }
  return { weightUp: '', repsUp: '', setsUp: '' };
}

export function resolveTemplates({ params, saved }) {
  if (params.has('tpl')) {
    return { focus: sanitizeChoice(params.get('tpl'), '5x5', TEMPLATE_IDS) };
  }
  if (saved && typeof saved === 'object') {
    return { focus: sanitizeChoice(saved.focus, '5x5', TEMPLATE_IDS) };
  }
  return { focus: '5x5' };
}

export function queryFor(slug, state) {
  switch (slug) {
    case '1rm-calculator':
      return { u: state.unit, w: state.weight, r: state.reps };
    case 'plate-calculator':
      return { u: state.unit, t: state.target, b: state.bar, p: state.plates };
    case 'strength-standards-calculator':
      return {
        u: state.unit,
        s: state.sex,
        l: state.lift,
        bw: state.bodyweight,
        lw: state.liftWeight,
      };
    case 'double-progression-chart':
      return {
        u: state.unit,
        min: state.repMin,
        max: state.repMax,
        reps: state.reps,
        w: state.weight,
        inc: state.increment,
      };
    case 'weekly-training-review':
      return { w: state.weightUp, r: state.repsUp, s: state.setsUp };
    case 'workout-templates':
      return { tpl: state.focus };
    default:
      return {};
  }
}

export function resolveTool(slug, input) {
  switch (slug) {
    case '1rm-calculator':
      return resolveOneRm(input);
    case 'plate-calculator':
      return resolvePlate(input);
    case 'strength-standards-calculator':
      return resolveStandards(input);
    case 'double-progression-chart':
      return resolveDouble(input);
    case 'weekly-training-review':
      return resolveWeekly(input);
    case 'workout-templates':
      return resolveTemplates(input);
    default:
      return {};
  }
}

function baseline(slug, state) {
  const unit = state && state.unit === 'lb' ? 'lb' : 'kg';
  return resolveTool(slug, { params: new URLSearchParams(), saved: null, preferredUnit: unit });
}

export function shareQuery(slug, state) {
  const current = queryFor(slug, state);
  const base = queryFor(slug, baseline(slug, state));
  const params = new URLSearchParams();
  Object.entries(current).forEach(([key, value]) => {
    if (value == null || String(value) === '') return;
    if (slug === 'plate-calculator' && key === 'p' && value === base.p) return;
    if (String(value) === String(base[key] ?? '')) return;
    params.set(key, String(value));
  });
  return params.toString();
}

export function parseStore(raw) {
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { unit: 'kg', tools: {} };
    }
    const unit = parsed.unit === 'lb' ? 'lb' : 'kg';
    const tools = {};
    const saved = parsed.tools && typeof parsed.tools === 'object' ? parsed.tools : {};
    Object.keys(saved).forEach((slug) => {
      try {
        tools[slug] = resolveTool(slug, {
          params: new URLSearchParams(),
          saved: saved[slug],
          preferredUnit: unit,
        });
      } catch {
        // Drop one broken calculator and keep the rest.
      }
    });
    return { unit, tools };
  } catch {
    return { unit: 'kg', tools: {} };
  }
}
