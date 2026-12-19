'use client';

import Link from 'next/link';
import Barbell, { plateColor } from './Barbell';
import {
  ChoiceGroup,
  CopyButton,
  Hero,
  integerValue,
  Metrics,
  numberValue,
  pageUrl,
  Presets,
  Stepper,
} from './controls';
import { useToolState } from './state';
import { progressionPath } from '@/lib/tools/double-progression';
import { formatInput, formatRatio, formatWeight } from '@/lib/tools/format';
import { estimateOneRepMax, percentageTable } from '@/lib/tools/one-rep-max';
import { DEFAULT_BAR, nearestLoadable, platesPerSide, PLATES, snapToLoadable, warmupRamp } from '@/lib/tools/plates';
import { LIMITS, weightLimit } from '@/lib/tools/preferences';
import { LIFTS, nextLevelGap } from '@/lib/tools/strength-standards';
import { dayToText, TEMPLATES, templateToText } from '@/lib/tools/templates';
import { convertBarString, convertRatioPair, convertWeightString } from '@/lib/tools/units';
import { weeklyReviewAction } from '@/lib/tools/weekly-review';
import { percentUse } from '@/lib/tools/reference';
import styles from './tools.module.scss';

const LEVEL_LABEL = {
  'below-beginner': 'Below beginner',
  beginner: 'Beginner',
  novice: 'Novice',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  elite: 'Elite',
};

const REP_PRESETS = ['1', '3', '5', '8', '10', '12'].map((value) => ({ label: value, value }));
const RANGES = [
  { label: '5-8', min: '5', max: '8' },
  { label: '6-10', min: '6', max: '10' },
  { label: '8-12', min: '8', max: '12' },
  { label: '10-15', min: '10', max: '15' },
];
const TARGETS = {
  kg: ['60', '80', '100', '120', '140', '180'],
  lb: ['95', '135', '185', '225', '275', '315'],
};
const BARS = {
  kg: ['20', '15', '10'],
  lb: ['45', '35', '15'],
};
const JUMPS = {
  kg: ['1.25', '2', '2.5', '5'],
  lb: ['2.5', '5', '10'],
};

function weightStep(unit) {
  return unit === 'lb' ? 5 : 2.5;
}

function platesFromState(unit, value) {
  if (!value) return [];
  return value.split(',').map(Number).filter((plate) => PLATES[unit].includes(plate));
}

function plateSummary(plates) {
  if (!plates.length) return 'Empty bar';
  const groups = [];
  plates.forEach((plate) => {
    const last = groups[groups.length - 1];
    if (last && last.plate === plate) last.count += 1;
    else groups.push({ plate, count: 1 });
  });
  return groups.map((group) => `${group.count} x ${formatInput(group.plate)}`).join(' + ');
}

function practicalLoad(weight, unit) {
  const bar = DEFAULT_BAR[unit];
  if (!Number.isFinite(weight)) return null;
  if (weight <= bar) return { weight: bar, kind: 'bar' };
  const nearest = nearestLoadable({ target: weight, barWeight: bar, unit });
  if (!nearest.ok) return null;
  if (nearest.exact) return { weight, kind: 'exact' };
  if (nearest.lower != null) return { weight: nearest.lower, kind: 'down' };
  return { weight: bar, kind: 'bar' };
}

function OneRepMaxCalculator() {
  const [state, setState, ready] = useToolState('1rm-calculator');
  const { unit, weight, reps } = state;
  const result = estimateOneRepMax(numberValue(weight), integerValue(reps), unit);
  const rows = result.ok ? percentageTable(result.average) : [];
  const setPercent = result.ok ? (numberValue(weight) / result.average) * 100 : null;
  const closest = rows.reduce((best, row) => {
    if (!best || Math.abs(row.percent - setPercent) < Math.abs(best.percent - setPercent)) return row;
    return best;
  }, null);

  function changeUnit(next) {
    setState((current) => (
      current.unit === next
        ? current
        : { ...current, unit: next, weight: convertWeightString(current.weight, current.unit, next) }
    ));
  }

  const note = !result.ok
    ? result.error
    : result.lowConfidence
      ? 'Accuracy drops above 10 reps. Treat this estimate as a rough figure.'
        : integerValue(reps) === 1
        ? 'A single is the max, so both formulas match.'
        : `This set is ${formatWeight(setPercent)}% of the estimate.`;

  return (
    <div className={styles.tool} data-calculator="1rm-calculator" data-ready={ready ? 'true' : 'false'}>
      <div className={styles.toolSplit}>
        <div className={styles.controls}>
          <ChoiceGroup
            label="Unit"
            name="one-rm-unit"
            value={unit}
            onChange={changeUnit}
            options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}
          />
          <Stepper
            label={`Weight (${unit})`}
            value={weight}
            onChange={(next) => setState((current) => ({ ...current, weight: next }))}
            step={weightStep(unit)}
            min={0}
            max={weightLimit(unit)}
          />
          <Stepper
            label="Reps (1 to 12)"
            value={reps}
            onChange={(next) => setState((current) => ({ ...current, reps: next }))}
            step={1}
            min={1}
            max={12}
            inputMode="numeric"
            presets={REP_PRESETS}
          />
        </div>
        <div className={styles.results}>
          <Hero
            kicker="Estimated 1RM"
            value={result.ok ? formatWeight(result.average) : '--'}
            unit={result.ok ? unit : ''}
            note={note}
            alert={!result.ok}
          />
          {result.ok ? (
            <Metrics
              items={[
                { label: 'Epley', value: formatWeight(result.epley) },
                { label: 'Brzycki', value: formatWeight(result.brzycki) },
                { label: 'Spread', value: formatWeight(Math.abs(result.epley - result.brzycki)) },
              ]}
            />
          ) : null}
        </div>
      </div>
      {result.ok ? (
        <div className={styles.detail}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">%</th>
                  <th scope="col">Weight ({unit})</th>
                  <th scope="col">Use</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const load = practicalLoad(row.weight, unit);
                  const showLoad = load && formatInput(load.weight) !== formatWeight(row.weight);
                  return (
                    <tr key={row.percent} className={closest?.percent === row.percent ? styles.current : undefined}>
                      <td>{row.percent}%</td>
                      <td>
                        {formatWeight(row.weight)}
                        {showLoad ? (
                          <span className={styles.sub}>
                            {load.kind === 'bar' ? 'Bar' : 'Load'} {formatInput(load.weight)}
                          </span>
                        ) : null}
                      </td>
                      <td className={styles.useCell}>{percentUse(row.percent)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className={styles.note}>
            Closest load uses a {DEFAULT_BAR[unit]} {unit} bar and the standard plates. The percent column stays exact.
          </p>
          {weight.trim() ? (
            <Link className={styles.inlineLink} href={`/tools/plate-calculator?u=${unit}&t=${encodeURIComponent(weight)}`}>
              Load {weight} {unit} in the plate calculator
            </Link>
          ) : null}
          <div className={styles.copyRow}>
            <CopyButton
              text={() => [
                `Estimated 1RM: ${formatWeight(result.average)} ${unit}`,
                `Epley ${formatWeight(result.epley)} ${unit}. Brzycki ${formatWeight(result.brzycki)} ${unit}.`,
                `From ${weight} ${unit} x ${reps}.`,
                `80% is ${formatWeight(result.average * 0.8)} ${unit}.`,
                pageUrl('1rm-calculator', state),
              ].join('\n')}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StrengthStandardsCalculator() {
  const [state, setState, ready] = useToolState('strength-standards-calculator');
  const { unit, sex, lift, bodyweight, liftWeight } = state;
  const gap = nextLevelGap({
    sex,
    lift,
    bodyweight: numberValue(bodyweight),
    liftWeight: numberValue(liftWeight),
  });
  const storedLabel = LIFTS.find((item) => item.id === lift)?.label ?? 'Lift';
  const liftLabel = lift === 'bench' ? 'Bench Press' : lift === 'ohp' ? 'Overhead Press' : storedLabel;

  function changeUnit(next) {
    setState((current) => {
      if (current.unit === next) return current;
      return {
        ...current,
        unit: next,
        ...convertRatioPair(current.bodyweight, current.liftWeight, current.unit, next),
      };
    });
  }

  const note = !gap.ok
    ? gap.error
    : gap.next
      ? `${formatInput(Math.max(0, gap.gap))} ${unit} to ${LEVEL_LABEL[gap.next].toLowerCase()}`
      : 'Top of this table.';

  return (
    <div className={styles.tool} data-calculator="strength-standards-calculator" data-ready={ready ? 'true' : 'false'}>
      <div className={styles.toolSplit}>
        <div className={styles.controls}>
          <ChoiceGroup
            label="Unit"
            name="standards-unit"
            value={unit}
            onChange={changeUnit}
            options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}
          />
          <ChoiceGroup
            label="Standards table"
            name="standards-sex"
            value={sex}
            onChange={(next) => setState((current) => ({ ...current, sex: next }))}
            options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]}
          />
          <ChoiceGroup
            label="Lift"
            name="standards-lift"
            columns={4}
            value={lift}
            onChange={(next) => setState((current) => ({ ...current, lift: next }))}
            options={LIFTS.map((item) => ({
              value: item.id,
              label: item.id === 'bench' ? 'Bench Press' : item.id === 'ohp' ? 'Overhead Press' : item.label,
            }))}
          />
          <Stepper
            label={`Bodyweight (${unit})`}
            value={bodyweight}
            onChange={(next) => setState((current) => ({ ...current, bodyweight: next }))}
            step={1}
            min={0}
            max={weightLimit(unit)}
          />
          <Stepper
            label={`Lift weight (${unit})`}
            value={liftWeight}
            onChange={(next) => setState((current) => ({ ...current, liftWeight: next }))}
            step={weightStep(unit)}
            min={0}
            max={weightLimit(unit)}
          />
        </div>
        <div className={styles.results}>
          <Hero
            kicker={liftLabel}
            value={gap.ok ? LEVEL_LABEL[gap.level] : '--'}
            note={note}
            alert={!gap.ok}
          />
          {gap.ok ? (
            <>
              <Metrics items={[{ label: 'Bodyweight ratio', value: `${formatRatio(gap.ratio)}x` }]} />
              <div className={styles.track} aria-hidden="true">
                <div className={styles.fill} style={{ width: `${Math.round(gap.progress * 100)}%` }} />
              </div>
            </>
          ) : null}
        </div>
      </div>
      {gap.ok ? (
        <div className={styles.detail}>
          <p className={styles.blockTitle}>Levels at this bodyweight</p>
          <ul className={styles.ladder}>
            {gap.marks.map((mark) => (
              <li
                key={mark.level}
                className={mark.level === gap.level ? styles.ladderOn : styles.ladderRow}
              >
                <span>{LEVEL_LABEL[mark.level]}</span>
                <strong>{formatInput(mark.weight)} {unit}</strong>
              </li>
            ))}
          </ul>
          <div className={styles.copyRow}>
            <CopyButton
              text={() => [
                `${liftLabel}, ${sex}, ${bodyweight} ${unit} bodyweight, ${liftWeight} ${unit} lift.`,
                `Level: ${LEVEL_LABEL[gap.level]}. Ratio ${formatRatio(gap.ratio)}x.`,
                gap.next ? `${formatInput(Math.max(0, gap.gap))} ${unit} to ${LEVEL_LABEL[gap.next].toLowerCase()}.` : 'Top of this table.',
                pageUrl('strength-standards-calculator', state),
              ].join('\n')}
            />
          </div>
        </div>
      ) : null}
      <p className={styles.note}>
        These levels are approximate estimates. They are not a test result or a requirement.
        Use the same unit for bodyweight and the lift. Relative strength is commonly measured as
        lift weight divided by bodyweight; our cutoffs are round estimates for general lifters,
        not values taken from research tables.
      </p>
    </div>
  );
}

const BAR_OPTIONS = {
  kg: [20, 15, 10],
  lb: [45, 35, 25, 15],
};

function snapBar(value, unit) {
  const options = BAR_OPTIONS[unit];
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return String(DEFAULT_BAR[unit]);
  const exact = options.find((option) => Math.abs(option - numeric) < 0.001);
  if (exact != null) return String(exact);
  const nearest = options.reduce((best, option) => (
    Math.abs(option - numeric) < Math.abs(best - numeric) ? option : best
  ));
  return String(nearest);
}

function PlateCalculator() {
  const [state, setState, ready] = useToolState('plate-calculator');
  const { unit, target, bar, plates } = state;
  const selected = platesFromState(unit, plates);
  const result = platesPerSide({
    target: numberValue(target),
    barWeight: numberValue(bar),
    unit,
    plates: selected,
  });
  const nearest = !result.ok
    ? nearestLoadable({
      target: numberValue(target),
      barWeight: numberValue(bar),
      unit,
      plates: selected,
    })
    : null;
  const ramp = result.ok
    ? warmupRamp({
      target: numberValue(target),
      barWeight: numberValue(bar),
      unit,
      plates: selected,
    })
    : [];

  function changeUnit(next) {
    setState((current) => {
      if (current.unit === next) return current;
      const bar = snapBar(convertBarString(current.bar, current.unit, next), next);
      const plates = PLATES[next];
      return {
        unit: next,
        bar,
        plates: plates.join(','),
        target: snapToLoadable({
          target: convertWeightString(current.target, current.unit, next),
          barWeight: Number(bar),
          unit: next,
          plates,
        }),
      };
    });
  }

  function togglePlate(plate) {
    const next = selected.includes(plate)
      ? selected.filter((item) => item !== plate)
      : [...selected, plate];
    const ordered = PLATES[unit].filter((item) => next.includes(item));
    setState((current) => ({ ...current, plates: ordered.join(',') }));
  }

  return (
    <div className={styles.tool} data-calculator="plate-calculator" data-ready={ready ? 'true' : 'false'}>
      <div className={styles.toolSplit}>
        <div className={styles.controls}>
          <ChoiceGroup
            label="Unit"
            name="plate-unit"
            value={unit}
            onChange={changeUnit}
            options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}
          />
          <Stepper
            label={`Target weight (${unit})`}
            value={target}
            onChange={(next) => setState((current) => ({ ...current, target: next }))}
            step={weightStep(unit)}
            min={0}
            max={weightLimit(unit)}
            presets={TARGETS[unit].map((value) => ({ label: value, value }))}
          />
          <Stepper
            label={`Bar weight (${unit})`}
            value={bar}
            onChange={(next) => setState((current) => ({ ...current, bar: next }))}
            step={weightStep(unit)}
            min={0}
            max={weightLimit(unit)}
            presets={BARS[unit].map((value) => ({ label: value, value }))}
          />
          <fieldset className={styles.group}>
            <legend className={styles.legend}>Plates in the gym</legend>
            <div className={styles.presets}>
              {PLATES[unit].map((plate) => {
                const on = selected.includes(plate);
                return (
                  <button
                    key={plate}
                    type="button"
                    className={on ? `${styles.chip} ${styles.chipOn}` : styles.chip}
                    aria-pressed={on}
                    onClick={() => togglePlate(plate)}
                    style={{ '--plate': plateColor(unit, plate) }}
                  >
                    {formatInput(plate)}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
        <div className={styles.results}>
          <Hero
            kicker="Each side"
            value={result.ok ? plateSummary(result.plates) : 'Not loadable'}
            unit={result.ok && result.plates.length ? unit : ''}
            note={result.ok
              ? `${formatInput(result.perSide)} ${unit} of plates on each side. Bar ${formatInput(numberValue(bar) || 0)} ${unit}.`
              : result.error}
            alert={!result.ok}
          />
          {result.ok ? <Barbell plates={result.plates} unit={unit} /> : null}
          {!result.ok && nearest?.ok ? (
            <div className={styles.nearest}>
            <p className={styles.kicker}>Closest loadable</p>
            <div className={styles.presets} role="group" aria-label="Closest weights you can load">
              {nearest.lower != null ? (
                <button
                  type="button"
                  className={styles.preset}
                  onClick={() => setState((current) => ({ ...current, target: formatInput(nearest.lower) }))}
                >
                  {formatInput(nearest.lower)} {unit}
                </button>
              ) : null}
              {nearest.upper != null && nearest.upper !== nearest.lower ? (
                <button
                  type="button"
                  className={styles.preset}
                  onClick={() => setState((current) => ({ ...current, target: formatInput(nearest.upper) }))}
                >
                  {formatInput(nearest.upper)} {unit}
                </button>
              ) : null}
            </div>
            </div>
          ) : null}
        </div>
      </div>
      {ramp.length ? (
        <div className={styles.detail}>
          <p className={styles.blockTitle}>Warm-up ramp</p>
          <ul className={styles.ramp}>
            {ramp.map((set) => {
              const actual = Math.round((set.weight / numberValue(target)) * 100);
              let label = 'Warm-up';
              if (set.role === 'bar') label = 'Bar';
              else if (set.role === 'work') label = 'Work';
              else if (Math.abs(actual - set.percent) > 3) label = `~${actual}%`;
              else label = `${set.percent}%`;
              return (
                <li key={`${set.role}-${set.weight}`}>
                  <span>{label}</span>
                  <strong>{formatInput(set.weight)} {unit}</strong>
                  <span>{set.reps}</span>
                </li>
              );
            })}
          </ul>
          <p className={styles.note}>A simple ramp up to the target. Not a required program.</p>
        </div>
      ) : null}
      {result.ok ? (
        <div className={styles.copyRow}>
          <CopyButton
            text={() => [
              `${target} ${unit} barbell. Bar ${bar} ${unit}.`,
              result.plates.length
                ? `Each side: ${plateSummary(result.plates)} ${unit}.`
                : 'Each side: no plates.',
              pageUrl('plate-calculator', state),
            ].join('\n')}
          />
        </div>
      ) : null}
    </div>
  );
}

function TemplateBody({ template }) {
  return (
    <>
      <h2 className={styles.sectionTitle}>{template.name}</h2>
      <p className={styles.prose}>{template.summary}</p>
      {template.days.map((day) => (
        <div className={styles.session} key={day.name}>
          <div className={styles.sessionHead}>
            <h3 className={styles.blockTitle}>{day.name}</h3>
            <CopyButton label="Copy day" text={dayToText(template, day)} />
          </div>
          <ul className={styles.exercises}>
            {day.exercises.map(([name, scheme]) => (
              <li className={styles.exercise} key={`${day.name}-${name}`}>
                <span>{name}</span>
                <span>{scheme}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className={styles.copyRow}>
        <CopyButton label="Copy template" text={templateToText(template)} />
      </div>
      <details className={styles.plain}>
        <summary>Show plain text</summary>
        <textarea className={styles.textarea} readOnly value={templateToText(template)} aria-label={`${template.name} as text`} />
      </details>
    </>
  );
}

function WorkoutTemplates() {
  const [state, setState, ready] = useToolState('workout-templates');
  const active = TEMPLATES.find((template) => template.id === state.focus) ?? TEMPLATES[0];

  return (
    <div className={styles.tool} data-calculator="workout-templates" data-ready={ready ? 'true' : 'false'}>
      <div className={styles.tabBar} role="tablist" aria-label="Workout templates">
        {TEMPLATES.map((template) => {
          const selected = template.id === active.id;
          return (
            <button
              key={template.id}
              type="button"
              role="tab"
              id={`template-tab-${template.id}`}
              className={selected ? `${styles.preset} ${styles.presetOn}` : styles.preset}
              aria-selected={selected}
              aria-controls={`template-panel-${template.id}`}
              onClick={() => setState({ focus: template.id })}
            >
              {template.name}
            </button>
          );
        })}
      </div>
      <section
        className={`${styles.template} ${styles.templateOn}`}
        id={`template-panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`template-tab-${active.id}`}
      >
        <TemplateBody template={active} />
      </section>
      <details className={styles.plain}>
        <summary>All templates</summary>
        {TEMPLATES.map((template) => (
          <pre className={styles.templateText} key={template.id}>{templateToText(template)}</pre>
        ))}
      </details>
    </div>
  );
}

function DoubleProgressionChart() {
  const [state, setState, ready] = useToolState('double-progression-chart');
  const { unit, repMin, repMax, reps, weight, increment } = state;
  const input = {
    repMin: integerValue(repMin),
    repMax: integerValue(repMax),
    reps: integerValue(reps),
    weight: numberValue(weight),
    increment: numberValue(increment),
  };
  const path = progressionPath(input);
  const next = path.rows[0];
  const rangeValue = RANGES.find((range) => range.min === repMin && range.max === repMax)?.label ?? '';
  const maxReps = Number(repMax);
  const doneReps = Number(reps);
  const fill = Number.isFinite(maxReps) && maxReps > 0
    ? Math.max(0, Math.min(100, (doneReps / maxReps) * 100))
    : 0;

  function changeUnit(nextUnit) {
    setState((current) => (
      current.unit === nextUnit
        ? current
        : {
          ...current,
          unit: nextUnit,
          weight: convertWeightString(current.weight, current.unit, nextUnit),
          increment: convertWeightString(current.increment, current.unit, nextUnit),
        }
    ));
  }

  return (
    <div className={styles.tool} data-calculator="double-progression-chart" data-ready={ready ? 'true' : 'false'}>
      <div className={styles.toolSplit}>
        <div className={styles.controls}>
          <ChoiceGroup
            label="Unit"
            name="double-unit"
            value={unit}
            onChange={changeUnit}
            options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}
          />
          <div className={styles.field}>
            <span>Rep range</span>
            <Presets
              label="Rep range"
              value={rangeValue}
              options={RANGES.map((range) => ({ label: range.label, value: range.label }))}
              onChange={(label) => {
                const range = RANGES.find((item) => item.label === label);
                if (!range) return;
                setState((current) => ({ ...current, repMin: range.min, repMax: range.max }));
              }}
            />
          </div>
          <Stepper
            label="Range minimum"
            value={repMin}
            onChange={(nextValue) => setState((current) => ({ ...current, repMin: nextValue }))}
            step={1}
            min={1}
            max={LIMITS.reps}
            inputMode="numeric"
          />
          <Stepper
            label="Range maximum"
            value={repMax}
            onChange={(nextValue) => setState((current) => ({ ...current, repMax: nextValue }))}
            step={1}
            min={1}
            max={LIMITS.reps}
            inputMode="numeric"
          />
          <Stepper
            label="Reps completed"
            value={reps}
            onChange={(nextValue) => setState((current) => ({ ...current, reps: nextValue }))}
            step={1}
            min={1}
            max={LIMITS.reps}
            inputMode="numeric"
          />
          <Stepper
            label={`Current weight (${unit})`}
            value={weight}
            onChange={(nextValue) => setState((current) => ({ ...current, weight: nextValue }))}
            step={weightStep(unit)}
            min={0}
            max={weightLimit(unit)}
          />
          <Stepper
            label={`Smallest weight jump (${unit})`}
            value={increment}
            onChange={(nextValue) => setState((current) => ({ ...current, increment: nextValue }))}
            step={unit === 'lb' ? 1 : 0.5}
            min={0}
            max={LIMITS.increment}
            presets={JUMPS[unit].map((value) => ({ label: value, value }))}
          />
        </div>
        <div className={styles.results}>
          <Hero
            kicker="Next session"
            value={next ? `${formatInput(next.nextWeight)} x ${next.nextReps}` : '--'}
            unit={next ? unit : ''}
            note={next
              ? (next.action === 'add-weight' ? 'Add weight, then start the range again.' : 'Same weight. Add a rep.')
              : path.error}
            alert={!next}
          />
          {next ? (
            <div className={styles.track} aria-hidden="true">
              <div className={styles.fill} style={{ width: `${fill}%` }} />
            </div>
          ) : null}
          {next ? <p className={styles.note}>{`${reps} reps, target range ${repMin}-${repMax}`}</p> : null}
        </div>
      </div>
      {path.ok && path.rows.length ? (
        <div className={styles.detail}>
          <p className={styles.blockTitle}>If the next sets land</p>
          <ol className={styles.path}>
            {path.rows.map((step, index) => (
              <li key={`${step.nextWeight}-${step.nextReps}-${step.action}`}>
                <span>{index === 0 ? 'Next' : 'Then'}</span>
                <strong>{formatInput(step.nextWeight)} {unit} x {step.nextReps}</strong>
                <span>{step.action === 'add-weight' ? 'Add weight' : 'Add a rep'}</span>
              </li>
            ))}
          </ol>
          {!path.complete ? (
            <p className={styles.note}>Keep adding a rep until {repMax}, then add the jump and return to {repMin}.</p>
          ) : null}
          <div className={styles.copyRow}>
            <CopyButton
              text={() => [
                `Next session: ${formatInput(next.nextWeight)} ${unit} x ${next.nextReps}.`,
                next.action === 'add-weight' ? 'Add weight.' : 'Add a rep.',
                pageUrl('double-progression-chart', state),
              ].join('\n')}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

const QUESTIONS = [
  ['weightUp', 'Did the weight go up?'],
  ['repsUp', 'Did the reps go up?'],
  ['setsUp', 'Did the sets go up?'],
];

const ACTION_TITLE = {
  'keep-the-new-weight': 'Keep the new weight',
  'add-reps': 'Add a rep',
  'add-a-rep': 'Add a rep on the working sets',
  repeat: 'Repeat the same work',
};

function WeeklyTrainingReview() {
  const [state, setState, ready] = useToolState('weekly-training-review');
  const answered = QUESTIONS.filter(([key]) => state[key] === 'yes' || state[key] === 'no');
  const complete = answered.length === QUESTIONS.length;
  const result = complete
    ? weeklyReviewAction({
      weightUp: state.weightUp === 'yes',
      repsUp: state.repsUp === 'yes',
      setsUp: state.setsUp === 'yes',
    })
    : null;

  return (
    <div className={styles.tool} data-calculator="weekly-training-review" data-ready={ready ? 'true' : 'false'}>
      <Hero
        kicker="Next session"
        value={result?.ok ? ACTION_TITLE[result.action] : 'Answer 3 questions'}
        note={result?.ok ? result.summary : 'Answer weight, then reps, then sets.'}
      />
      <div className={styles.dots} aria-hidden="true">
        {QUESTIONS.map(([key]) => (
          <span key={key} className={state[key] ? styles.dotOn : styles.dot} />
        ))}
      </div>
      <div className={styles.checklist}>
        {QUESTIONS.map(([key, label]) => (
          <ChoiceGroup
            key={key}
            label={label}
            name={key}
            value={state[key]}
            allowClear
            onChange={(next) => setState((current) => ({ ...current, [key]: next }))}
            options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]}
          />
        ))}
      </div>
      <button
        className={styles.ghost}
        type="button"
        onClick={() => setState({ weightUp: '', repsUp: '', setsUp: '' })}
      >
        Reset
      </button>
      {result?.ok ? (
        <div className={styles.copyRow}>
          <CopyButton
            text={() => [
              'Weekly training review',
              `Weight up: ${state.weightUp}`,
              `Reps up: ${state.repsUp}`,
              `Sets up: ${state.setsUp}`,
              result.summary,
              pageUrl('weekly-training-review', state),
            ].join('\n')}
          />
        </div>
      ) : null}
    </div>
  );
}

const CALCULATORS = {
  '1rm-calculator': OneRepMaxCalculator,
  'strength-standards-calculator': StrengthStandardsCalculator,
  'plate-calculator': PlateCalculator,
  'workout-templates': WorkoutTemplates,
  'double-progression-chart': DoubleProgressionChart,
  'weekly-training-review': WeeklyTrainingReview,
};

export default function ToolCalculator({ slug }) {
  const Calculator = CALCULATORS[slug];
  if (!Calculator) return null;
  return <Calculator />;
}
