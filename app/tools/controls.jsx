'use client';

import { useEffect, useId, useState } from 'react';
import { normalizeDraft, shareQuery } from '@/lib/tools/preferences';
import styles from './tools.module.scss';

export function numberValue(value) {
  if (String(value).trim() === '') return Number.NaN;
  return Number(value);
}

export function integerValue(value) {
  if (!/^\d+$/.test(String(value).trim())) return Number.NaN;
  return Number(value);
}

export function pageUrl(slug, state) {
  const query = shareQuery(slug, state);
  return `${window.location.origin}${window.location.pathname}${query ? `?${query}` : ''}`;
}

export function ChoiceGroup({ label, name, value, onChange, options, columns = 2, allowClear = false }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{label}</legend>
      <div className={columns === 4 ? styles.segmentsFour : styles.segments}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <label
              className={selected ? styles.segmentOn : styles.segment}
              key={option.value}
              onClick={(event) => {
                if (allowClear && selected) {
                  event.preventDefault();
                  onChange('');
                }
              }}
            >
              <input
                className={styles.srOnly}
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Presets({ label, value, options, onChange }) {
  return (
    <div className={styles.presets} role="group" aria-label={label}>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            className={selected ? `${styles.preset} ${styles.presetOn}` : styles.preset}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Stepper({
  label,
  value,
  onChange,
  step = 1,
  min,
  max,
  inputMode = 'decimal',
  presets,
  presetValue,
}) {
  const id = useId();

  function bump(direction) {
    const current = Number(value);
    const base = Number.isFinite(current) ? current : (min ?? 0);
    let next = Math.round((base + direction * step) * 1000) / 1000;
    if (min != null) next = Math.max(min, next);
    if (max != null) next = Math.min(max, next);
    onChange(String(next));
  }

  const numeric = Number(value);
  const atMin = min != null && Number.isFinite(numeric) && numeric <= min;
  const atMax = max != null && Number.isFinite(numeric) && numeric >= max;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.stepper}>
        <button
          type="button"
          className={styles.stepperButton}
          onClick={() => bump(-1)}
          disabled={atMin}
          aria-label={`Decrease ${label}`}
        >
          <svg className={styles.stepIcon} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h10" />
          </svg>
        </button>
        <input
          id={id}
          className={styles.stepperInput}
          inputMode={inputMode}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          pattern="[0-9]*[.,]?[0-9]*"
          enterKeyHint="done"
          value={value}
          onChange={(event) => onChange(normalizeDraft(event.target.value, value, { max }))}
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => {
            if (event.key === 'ArrowUp') {
              event.preventDefault();
              bump(1);
            }
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              bump(-1);
            }
          }}
        />
        <button
          type="button"
          className={styles.stepperButton}
          onClick={() => bump(1)}
          disabled={atMax}
          aria-label={`Increase ${label}`}
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>
      {presets ? (
        <Presets
          label={`${label} presets`}
          value={presetValue ?? value}
          options={presets}
          onChange={onChange}
        />
      ) : null}
    </div>
  );
}

export function Hero({ kicker, value, unit, note, alert = false }) {
  const long = String(value).length > 16;
  const valueClass = [
    long ? styles.heroValueLong : styles.heroValue,
    alert ? styles.heroQuiet : '',
  ].filter(Boolean).join(' ');
  const spoken = [kicker, value, unit, note].filter(Boolean).join(' ');
  const [announced, setAnnounced] = useState(spoken);

  useEffect(() => {
    const timer = window.setTimeout(() => setAnnounced(spoken), 500);
    return () => window.clearTimeout(timer);
  }, [spoken]);

  return (
    <div className={styles.hero}>
      <p className={styles.srOnly} aria-live="polite" aria-atomic="true">{announced}</p>
      <p className={styles.kicker}>{kicker}</p>
      <p className={styles.heroLine}>
        <span className={valueClass}>{value}</span>
        {unit ? <span className={styles.heroUnit}>{unit}</span> : null}
      </p>
      {note ? <p className={alert ? styles.error : styles.note}>{note}</p> : null}
    </div>
  );
}

export function Metrics({ items }) {
  return (
    <dl className={styles.metrics}>
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function fallbackCopy(value) {
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({ text, label = 'Copy summary' }) {
  const [copied, setCopied] = useState(false);

  async function onClick() {
    const value = typeof text === 'function' ? text() : text;
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = fallbackCopy(value);
    }
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button className={styles.button} type="button" onClick={onClick}>
      {copied ? 'Copied' : label}
    </button>
  );
}
