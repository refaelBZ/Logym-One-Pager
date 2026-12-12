import { describe, expect, it } from 'vitest';
import { strengthLevel } from './strength-standards';
import { convertBarString, convertRatioPair, convertWeightString } from './units';

describe('unit conversion', () => {
  it('rounds kilogram loads to a tenth of a pound', () => {
    expect(convertWeightString('100', 'kg', 'lb')).toBe('220.5');
    expect(convertWeightString('220.5', 'lb', 'kg')).toBe('100');
    expect(convertWeightString('', 'kg', 'lb')).toBe('');
  });

  it('swaps standard bars instead of converting 20 kg into 44.1 lb', () => {
    expect(convertBarString('20', 'kg', 'lb')).toBe('45');
    expect(convertBarString('45', 'lb', 'kg')).toBe('20');
    expect(convertBarString('15', 'kg', 'lb')).toBe('35');
    expect(convertBarString('10', 'kg', 'lb')).toBe('25');
  });

  it('keeps a lifter on the same standards cutoff after rounding', () => {
    const pair = convertRatioPair('80', '60', 'kg', 'lb');
    expect(strengthLevel({
      bodyweight: Number(pair.bodyweight),
      liftWeight: Number(pair.liftWeight),
      sex: 'male',
      lift: 'squat',
    }).level).toBe('beginner');

    const press = convertRatioPair('80', '28', 'kg', 'lb');
    expect(strengthLevel({
      bodyweight: Number(press.bodyweight),
      liftWeight: Number(press.liftWeight),
      sex: 'male',
      lift: 'ohp',
    }).level).toBe('beginner');
  });
});
