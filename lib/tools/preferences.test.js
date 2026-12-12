import { describe, expect, it } from 'vitest';
import { getTool } from './catalog';
import { normalizeDraft, parsePlateSelection, parseStore, queryFor, resolveTool, sanitizeNumber, shareQuery } from './preferences';

describe('saved and shared tool state', () => {
  it('keeps a shared plate link exact, including a smaller plate set', () => {
    const params = new URLSearchParams('u=kg&t=140&b=20&p=20,10,5');
    const state = resolveTool('plate-calculator', { params, saved: null, preferredUnit: 'lb' });
    expect(state).toEqual({
      unit: 'kg',
      target: '140',
      bar: '20',
      plates: '20,10,5',
    });
    const again = resolveTool('plate-calculator', {
      params: new URLSearchParams(queryFor('plate-calculator', state)),
      saved: null,
      preferredUnit: 'kg',
    });
    expect(again).toEqual(state);
  });

  it('drops an unknown plate and falls back to the full set', () => {
    expect(parsePlateSelection('25', 'kg')).toBe(null);
    const state = resolveTool('plate-calculator', {
      params: new URLSearchParams('u=kg&t=100&b=20&p=25'),
      saved: null,
      preferredUnit: 'kg',
    });
    expect(state.plates).toBe('20,15,10,5,2.5,1.25');
  });

  it('converts a fresh 1RM when the saved unit is pounds', () => {
    const state = resolveTool('1rm-calculator', {
      params: new URLSearchParams('u=lb'),
      saved: null,
      preferredUnit: 'kg',
    });
    expect(state.unit).toBe('lb');
    expect(state.weight).toBe('220.5');
    expect(state.reps).toBe('5');
  });

  it('caps huge saved numbers and recovers a broken store', () => {
    expect(sanitizeNumber('99999999999', '100', { max: 1500 })).toBe('100');
    expect(sanitizeNumber('1e21', '100', { max: 1500 })).toBe('100');
    expect(sanitizeNumber('100,5', '0', { max: 1500 })).toBe('100.5');
    expect(sanitizeNumber('150', '5', { max: 100 })).toBe('5');
    expect(normalizeDraft('100,5', '0', { max: 1500 })).toBe('100.5');
    expect(normalizeDraft('12a3', '8', { max: 1500 })).toBe('123');
    expect(normalizeDraft('99999999999', '100', { max: 1500 })).toBe('100');
    const stored = parseStore(JSON.stringify({
      unit: 'kg',
      tools: {
        '1rm-calculator': { unit: 'kg', weight: '99999999999', reps: '5' },
      },
    }));
    expect(stored.tools['1rm-calculator'].weight).toBe('100');
    expect(parseStore('{')).toEqual({ unit: 'kg', tools: {} });
    expect(shareQuery('1rm-calculator', { unit: 'kg', weight: '100', reps: '5' })).toBe('');
    expect(shareQuery('weekly-training-review', { weightUp: '', repsUp: '', setsUp: '' })).toBe('');
    expect(shareQuery('plate-calculator', {
      unit: 'kg',
      target: '100',
      bar: '20',
      plates: '20,15,10,5,2.5,1.25',
    })).toBe('');
  });

  it('uses the search title and a specific description', () => {
    const oneRm = getTool('1rm-calculator');
    const plate = getTool('plate-calculator');
    expect(oneRm.title).toBe('One Rep Max (1RM) Calculator');
    expect(oneRm.metaTitle).toBe('1RM Calculator: One Rep Max (Epley & Brzycki)');
    expect(oneRm.description.length).toBeGreaterThan(120);
    expect(oneRm.description.length).toBeLessThan(180);
    expect(plate.title).toBe('Barbell Plate Calculator');
    expect(plate.metaTitle).toBe('Barbell Plate Calculator (kg and lb)');
    expect(plate.description.length).toBeGreaterThan(140);
    expect(plate.description.length).toBeLessThan(180);
  });
});
