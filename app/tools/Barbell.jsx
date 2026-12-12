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

export function plateColor(unit, weight) {
  return COLORS[unit]?.[weight] || '#C5CED0';
}

function plateHeight(unit, weight) {
  const kg = { 25: 96, 20: 92, 15: 82, 10: 70, 5: 56, 2.5: 46, 1.25: 38 };
  const lb = { 45: 92, 35: 82, 25: 70, 10: 56, 5: 46, 2.5: 38 };
  return (unit === 'lb' ? lb : kg)[weight] || 48;
}

function plateWidth(weight) {
  if (weight >= 10) return 18;
  if (weight >= 5) return 12;
  return 8;
}

function ink(hex) {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.64 ? '#101708' : '#F4F7F1';
}

function PlateFace({ plate, scale }) {
  const show = plate.width * scale >= 11 && String(plate.weight).length <= 3;
  return (
    <g>
      <rect
        x={plate.x}
        y={-plate.height / 2}
        width={plate.width}
        height={plate.height}
        rx="2"
        fill={plate.color}
        stroke="rgba(16,23,8,0.45)"
        strokeWidth="1"
      />
      {show ? (
        <text
          x={plate.x + plate.width / 2}
          y="1"
          textAnchor="middle"
          dominantBaseline="central"
          fill={ink(plate.color)}
          fontSize="9"
          fontWeight="700"
          fontFamily="var(--font-body), Arial, sans-serif"
        >
          {plate.weight}
        </text>
      ) : null}
    </g>
  );
}

export default function Barbell({ plates, unit }) {
  const viewW = 420;
  const viewH = 120;
  const specs = plates.map((weight) => ({
    weight,
    width: plateWidth(weight),
    height: plateHeight(unit, weight),
    color: plateColor(unit, weight),
  }));
  const gap = 3;
  const barW = 132;
  const collarW = 8;
  const sideW = specs.reduce((sum, plate) => sum + plate.width + gap, 0);
  const natural = sideW * 2 + barW + collarW * 2 + 16;
  const scale = Math.min(1, (viewW - 8) / natural);
  let cursor = barW / 2 + collarW + gap;
  const right = specs.map((plate) => {
    const drawn = { ...plate, x: cursor };
    cursor += plate.width + gap;
    return drawn;
  });

  return (
    <svg className={styles.barbell} viewBox={`0 0 ${viewW} ${viewH}`} aria-hidden="true">
      <g transform={`translate(${viewW / 2} ${viewH / 2}) scale(${scale})`}>
        <rect x={-barW / 2} y="-7" width={barW} height="14" rx="4" fill="#8E988C" />
        <rect x={-barW / 2} y="-7" width={barW} height="4" rx="2" fill="rgba(244,247,241,0.28)" />
        <rect x={-barW / 2 - collarW} y="-16" width={collarW} height="32" rx="2" fill="#F4F7F1" />
        <rect x={barW / 2} y="-16" width={collarW} height="32" rx="2" fill="#F4F7F1" />
        {right.map((plate) => (
          <PlateFace key={`right-${plate.x}`} plate={plate} scale={scale} />
        ))}
        {right.map((plate) => (
          <PlateFace
            key={`left-${plate.x}`}
            plate={{ ...plate, x: -plate.x - plate.width }}
            scale={scale}
          />
        ))}
      </g>
    </svg>
  );
}
