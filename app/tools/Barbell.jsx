import styles from './tools.module.scss';

const COLORS = {
  kg: {
    25: '#D7263D',
    20: '#3B6FE0',
    15: '#E2B43B',
    10: '#1E8F4E',
    5: '#F4F7F1',
    2.5: '#D7263D',
    1.25: '#C5CED0',
  },
  lb: {
    45: '#3B6FE0',
    35: '#E2B43B',
    25: '#1E8F4E',
    10: '#F4F7F1',
    5: '#3B6FE0',
    2.5: '#1E8F4E',
  },
};

const MAX_DRAWN = 8;

export function plateColor(unit, weight) {
  return COLORS[unit]?.[weight] || '#C5CED0';
}

function plateHeight(unit, weight) {
  const kg = { 25: 78, 20: 76, 15: 68, 10: 58, 5: 46, 2.5: 38, 1.25: 32 };
  const lb = { 45: 76, 35: 68, 25: 58, 10: 46, 5: 38, 2.5: 32 };
  return (unit === 'lb' ? lb : kg)[weight] || 40;
}

function plateWidth(weight) {
  if (weight >= 10) return 22;
  if (weight >= 5) return 16;
  return 14;
}

function ink(hex) {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.64 ? '#101708' : '#F4F7F1';
}

function groupsOf(plates) {
  const groups = [];
  plates.forEach((weight) => {
    const last = groups[groups.length - 1];
    if (last && last.weight === weight) last.count += 1;
    else groups.push({ weight, count: 1 });
  });
  return groups;
}

function labelFor(plates, unit) {
  if (!plates.length) return `Empty bar, ${unit}`;
  const text = groupsOf(plates)
    .map((group) => `${group.count} x ${group.weight} ${unit}`)
    .join(' plus ');
  return `${text} per side`;
}

function layout(plates, unit) {
  const extra = Math.max(0, plates.length - MAX_DRAWN);
  const shown = plates.slice(0, MAX_DRAWN);
  const gap = 3;
  const barW = 118;
  const collarW = 8;
  const specs = shown.map((weight) => ({
    weight,
    width: plateWidth(weight),
    height: plateHeight(unit, weight),
    color: plateColor(unit, weight),
    count: 1,
  }));
  const badgeW = extra > 0 ? 36 : 0;
  const sideW = specs.reduce((sum, plate) => sum + plate.width + gap, 0) + badgeW;
  const natural = sideW * 2 + barW + collarW * 2 + 16;
  const viewW = 390;
  const scale = Math.min(1, (viewW - 8) / natural);
  const collapsed = specs.some((plate) => plate.width * scale < 14);
  const items = [];
  if (collapsed) {
    groupsOf(shown).forEach((group) => {
      items.push({
        weight: group.weight,
        width: plateWidth(group.weight),
        height: plateHeight(unit, group.weight),
        color: plateColor(unit, group.weight),
        count: group.count,
        badge: true,
      });
    });
  } else {
    specs.forEach((plate) => items.push({ ...plate, badge: false }));
  }
  return { items, extra, scale: collapsed ? Math.min(1, (viewW - 8) / (items.reduce((sum, plate) => sum + plate.width + (plate.badge ? 28 : 0) + gap, 0) * 2 + barW + collarW * 2 + 16)) : scale, barW, collarW, gap };
}

function PlateFace({ plate, scale }) {
  const showLabel = !plate.badge && plate.width * scale >= 14;
  return (
    <g>
      <rect
        x={plate.x}
        y={-plate.height / 2}
        width={plate.width}
        height={plate.height}
        rx="3"
        fill={plate.color}
        stroke="rgba(16,23,8,0.45)"
        strokeWidth="1"
      />
      {showLabel ? (
        <text
          x={plate.x + plate.width / 2}
          y="1"
          textAnchor="middle"
          dominantBaseline="central"
          fill={ink(plate.color)}
          fontSize="13"
          fontWeight="700"
          fontFamily="var(--font-body), Arial, sans-serif"
        >
          {plate.weight}
        </text>
      ) : null}
      {plate.badge ? (
        <text
          x={plate.x + plate.width + 4}
          y="1"
          textAnchor="start"
          dominantBaseline="central"
          fill="#F4F7F1"
          fontSize="13"
          fontWeight="700"
          fontFamily="var(--font-body), Arial, sans-serif"
        >
          {`x${plate.count}`}
        </text>
      ) : null}
    </g>
  );
}

export default function Barbell({ plates, unit }) {
  const viewW = 390;
  const viewH = 92;
  const drawn = layout(plates, unit);
  let cursor = drawn.barW / 2 + drawn.collarW + drawn.gap;
  const right = drawn.items.map((plate) => {
    const item = { ...plate, x: cursor };
    cursor += plate.width + drawn.gap + (plate.badge ? 28 : 0);
    return item;
  });
  const badgeX = cursor;

  return (
    <svg
      className={styles.barbell}
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label={labelFor(plates, unit)}
    >
      <g transform={`translate(${viewW / 2} ${viewH / 2}) scale(${drawn.scale})`}>
        <rect x={-drawn.barW / 2} y="-6" width={drawn.barW} height="12" rx="4" fill="#8E988C" />
        <rect x={-drawn.barW / 2} y="-6" width={drawn.barW} height="3" rx="2" fill="rgba(244,247,241,0.28)" />
        <rect x={-drawn.barW / 2 - drawn.collarW} y="-14" width={drawn.collarW} height="28" rx="2" fill="#F4F7F1" />
        <rect x={drawn.barW / 2} y="-14" width={drawn.collarW} height="28" rx="2" fill="#F4F7F1" />
        {right.map((plate) => (
          <PlateFace key={`right-${plate.x}`} plate={plate} scale={drawn.scale} />
        ))}
        {right.map((plate) => (
          <PlateFace
            key={`left-${plate.x}`}
            plate={{ ...plate, x: -plate.x - plate.width - (plate.badge ? 28 : 0) }}
            scale={drawn.scale}
          />
        ))}
        {drawn.extra > 0 ? (
          <g>
            <rect x={badgeX} y="-14" width="32" height="28" rx="8" fill="#101708" stroke="#BDFF32" />
            <text
              x={badgeX + 16}
              y="1"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#BDFF32"
              fontSize="13"
              fontWeight="700"
              fontFamily="var(--font-body), Arial, sans-serif"
            >
              {`+${drawn.extra}`}
            </text>
          </g>
        ) : null}
      </g>
    </svg>
  );
}
