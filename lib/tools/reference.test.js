import { describe, expect, it } from 'vitest';
import { fiveRepExample, kilogramsToPounds, percentageReference, platesPerSideChart, repPercentReference } from './reference';

describe('reference tables', () => {
  it('counts large plates per side with the bar included', () => {
    expect(platesPerSideChart()).toEqual([
      { count: 1, kg: 60, lb: 135 },
      { count: 2, kg: 100, lb: 225 },
      { count: 3, kg: 140, lb: 315 },
      { count: 4, kg: 180, lb: 405 },
      { count: 5, kg: 220, lb: 495 },
      { count: 6, kg: 260, lb: 585 },
    ]);
  });

  it('converts common kilogram loads to one decimal pound', () => {
    const rows = kilogramsToPounds();
    expect(rows.find((row) => row.kg === 20).lb).toBe(44.1);
    expect(rows.find((row) => row.kg === 100).lb).toBe(220.5);
  });

  it('uses the same 5 percent steps as the calculator', () => {
    const rows = percentageReference();
    expect(rows.map((row) => row.percent)).toEqual([50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100]);
    expect(rows[0]).toMatchObject({ weight: 50, use: 'Warm up' });
    expect(rows.at(-1)).toMatchObject({ weight: 100, use: 'Heavy' });
  });

  it('treats one rep as 100 percent for both formulas', () => {
    const rows = repPercentReference();
    expect(rows).toHaveLength(12);
    expect(rows[0]).toEqual({ reps: 1, epley: 100, brzycki: 100 });
    expect(rows[4].reps).toBe(5);
    expect(rows[4].epley).toBeCloseTo(85.714, 2);
    expect(rows[4].brzycki).toBeCloseTo(88.889, 2);
    expect(fiveRepExample()).toEqual({
      weight: 100,
      reps: 5,
      epley: '116.7',
      brzycki: '112.5',
      average: '114.6',
    });
  });
});
