import { DEFAULT_BAR, PLATES } from './plates';
import { convertBarString, convertRatioPair, convertWeightString } from './units';

const LIFT_IDS = ['squat', 'bench', 'deadlift', 'ohp'];
const TEMPLATE_IDS = ['5x5', 'ppl', 'upper-lower', 'full-body'];

function hasParam(params, keys) {
  return keys.some((key) => params.has(key));
}

export function sanitizeNumber(value, fallback) {
  if (value == null) return fallback;
  const trimmed = String(value).trim();
  if (trimmed === '') return '';
  if (!/^\d+(\.\d{1,3})?$/.test(trimmed)) return fallback;
  return trimmed;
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
    const unit = unitChoice(params.get('u'), defaults.unit);
    const baseWeight = unit === 'lb' ? convertWeightString(defaults.weight, 'kg', 'lb') : defaults.weight;
    return {
      unit,
      weight: sanitizeNumber(params.has('w') ? params.get('w') : null, baseWeight),
      reps: sanitizeNumber(params.has('r') ? params.get('r') : null, defaults.reps),
    };
  }
  if (saved && typeof saved === 'object') {
    return {
      unit: unitChoice(saved.unit, defaults.unit),
      weight: sanitizeNumber(saved.weight, defaults.weight),
      reps: sanitizeNumber(saved.reps, defaults.reps),
    };
  }
  if (preferredUnit === 'lb') {
    return { unit: 'lb', weight: convertWeightString('100', 'kg', 'lb'), reps: '5' };
  }
  return { ...defaults };
}

export function resolvePlate({ params, saved, preferredUnit }) {
  if (hasParam(params, ['u', 't', 'b', 'p'])) {
    const unit = unitChoice(params.get('u'), 'kg');
    const base = plateDefaults(unit);
    const plates = params.has('p')
      ? (parsePlateSelection(params.get('p'), unit) ?? base.plates)
      : base.plates;
    return {
      unit,
      target: sanitizeNumber(params.has('t') ? params.get('t') : null, base.target),
      bar: sanitizeNumber(params.has('b') ? params.get('b') : null, base.bar),
      plates,
    };
  }
  if (saved && typeof saved === 'object') {
    const unit = unitChoice(saved.unit, 'kg');
    const base = plateDefaults(unit);
    return {
      unit,
      target: sanitizeNumber(saved.target, base.target),
      bar: sanitizeNumber(saved.bar, base.bar),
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
    const unit = unitChoice(params.get('u'), 'kg');
    const converted = unit === 'lb' ? convertRatioPair('80', '100', 'kg', 'lb') : null;
    return {
      unit,
      sex: sanitizeChoice(params.get('s'), defaults.sex, ['male', 'female']),
      lift: sanitizeChoice(params.get('l'), defaults.lift, LIFT_IDS),
      bodyweight: sanitizeNumber(params.has('bw') ? params.get('bw') : null, converted?.bodyweight ?? defaults.bodyweight),
      liftWeight: sanitizeNumber(params.has('lw') ? params.get('lw') : null, converted?.liftWeight ?? defaults.liftWeight),
    };
  }
  if (saved && typeof saved === 'object') {
    return {
      unit: unitChoice(saved.unit, defaults.unit),
      sex: sanitizeChoice(saved.sex, defaults.sex, ['male', 'female']),
      lift: sanitizeChoice(saved.lift, defaults.lift, LIFT_IDS),
      bodyweight: sanitizeNumber(saved.bodyweight, defaults.bodyweight),
      liftWeight: sanitizeNumber(saved.liftWeight, defaults.liftWeight),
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
    const unit = unitChoice(params.get('u'), 'kg');
    const baseWeight = unit === 'lb' ? convertWeightString(defaults.weight, 'kg', 'lb') : defaults.weight;
    const baseIncrement = unit === 'lb' ? convertWeightString(defaults.increment, 'kg', 'lb') : defaults.increment;
    return {
      unit,
      repMin: sanitizeNumber(params.has('min') ? params.get('min') : null, defaults.repMin),
      repMax: sanitizeNumber(params.has('max') ? params.get('max') : null, defaults.repMax),
      reps: sanitizeNumber(params.has('reps') ? params.get('reps') : null, defaults.reps),
      weight: sanitizeNumber(params.has('w') ? params.get('w') : null, baseWeight),
      increment: sanitizeNumber(params.has('inc') ? params.get('inc') : null, baseIncrement),
    };
  }
  if (saved && typeof saved === 'object') {
    return {
      unit: unitChoice(saved.unit, defaults.unit),
      repMin: sanitizeNumber(saved.repMin, defaults.repMin),
      repMax: sanitizeNumber(saved.repMax, defaults.repMax),
      reps: sanitizeNumber(saved.reps, defaults.reps),
      weight: sanitizeNumber(saved.weight, defaults.weight),
      increment: sanitizeNumber(saved.increment, defaults.increment),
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

export function shareQuery(slug, state) {
  return new URLSearchParams(queryFor(slug, state)).toString();
}
