const ICONS = {
  '1rm-calculator': (
    <>
      <path d="M5 16.5a7 7 0 0 1 14 0" />
      <path d="M12 16.5l4.1-6.5" />
      <circle cx="12" cy="16.5" r="1.15" />
    </>
  ),
  'strength-standards-calculator': (
    <>
      <path d="M5 17V12" />
      <path d="M10 17V8.5" />
      <path d="M15 17V5" />
      <path d="M3.5 17.5h17" />
    </>
  ),
  'plate-calculator': (
    <>
      <path d="M2 12h20" />
      <rect x="3.2" y="5" width="3.4" height="14" rx="1" style={{ fill: 'currentColor', stroke: 'none' }} />
      <rect x="8.6" y="8" width="2.2" height="8" rx="0.7" style={{ fill: 'currentColor', stroke: 'none' }} />
      <rect x="13.2" y="8" width="2.2" height="8" rx="0.7" style={{ fill: 'currentColor', stroke: 'none' }} />
      <rect x="17.4" y="5" width="3.4" height="14" rx="1" style={{ fill: 'currentColor', stroke: 'none' }} />
    </>
  ),
  'workout-templates': (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M8.4 8.6l1.4 1.4 2.5-2.7" />
      <path d="M13.6 9h2.8" />
      <path d="M8.4 13h7.2" />
      <path d="M8.4 16.4h7.2" />
    </>
  ),
  'double-progression-chart': (
    <>
      <path d="M4 16.5l4.6-4.6 3.2 2.3L20 6.4" />
      <path d="M14.6 6.4H20v5.4" />
    </>
  ),
  'weekly-training-review': (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M8.2 12.2l2.4 2.4 5.3-5.5" />
    </>
  ),
};

export function ToolIcon({ slug }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[slug] || <circle cx="12" cy="12" r="7" />}
    </svg>
  );
}

export function CardArrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}
