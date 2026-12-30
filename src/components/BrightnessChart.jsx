import { FILTERS } from '@/filters';

const TEXT_COLOUR = '#6b6b6b';

/** Wavelength runs left to right, and brighter is higher. `magnitudes` maps filters to numbers. */
export default function BrightnessChart({ magnitudes }) {
  const values = Object.values(magnitudes);
  const brightest = Math.min(...values) - 0.4; // lower magnitudes are brighter
  const faintest = Math.max(...values) + 0.4;
  const points = Object.entries(magnitudes).map(([filterId, value]) => ({
    ...FILTERS[filterId],
    x: 24 + ((FILTERS[filterId].microns - 0.95) / 1.3) * 220,
    y: 14 + ((value - brightest) / (faintest - brightest)) * 62,
  }));

  return (
    <svg viewBox="0 0 270 104" role="img" aria-label="Brightness in each filter">
      <polyline
        points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
        fill="none"
        stroke={TEXT_COLOUR}
        strokeWidth="1.5"
      />
      {points.map(({ name, microns, colour, x, y }) => (
        <g key={name}>
          <circle cx={x} cy={y} r="5" fill={colour} />
          <text x={x} y="98" fill={TEXT_COLOUR} fontSize="10" textAnchor="middle">
            {microns}
          </text>
        </g>
      ))}
    </svg>
  );
}
