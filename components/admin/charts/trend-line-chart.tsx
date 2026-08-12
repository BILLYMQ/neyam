import { BRAND_COLORS } from "@/lib/design-tokens";

export interface TrendPoint {
  label: string;
  value: number;
}

export interface TrendLineChartProps {
  data: TrendPoint[];
  valueFormatter?: (value: number) => string;
  color?: string;
}

const WIDTH = 560;
const HEIGHT = 200;
const PADDING_LEFT = 8;
const PADDING_RIGHT = 8;
const PADDING_TOP = 16;
const PADDING_BOTTOM = 28;

export function TrendLineChart({ data, valueFormatter = (v) => String(v), color = BRAND_COLORS[600] }: TrendLineChartProps) {
  if (data.length === 0) {
    return <p className="text-sm text-slate-500">Aucune donnée disponible.</p>;
  }

  const max = Math.max(1, ...data.map((d) => d.value));
  const plotWidth = WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const plotHeight = HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const stepX = data.length > 1 ? plotWidth / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: PADDING_LEFT + i * stepX,
    y: PADDING_TOP + plotHeight - (d.value / max) * plotHeight,
    ...d,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${PADDING_TOP + plotHeight} L ${points[0].x} ${PADDING_TOP + plotHeight} Z`;
  const last = points[points.length - 1];

  return (
    <div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" role="img" aria-label="Graphique d'évolution">
        <line
          x1={PADDING_LEFT}
          y1={PADDING_TOP + plotHeight}
          x2={WIDTH - PADDING_RIGHT}
          y2={PADDING_TOP + plotHeight}
          stroke="#e2e8f0"
          strokeWidth={1}
        />
        <path d={areaPath} fill={color} opacity={0.08} />
        <path d={linePath} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <g key={p.label}>
            <title>{`${p.label}: ${valueFormatter(p.value)}`}</title>
            <circle cx={p.x} cy={p.y} r={3} fill={color} />
          </g>
        ))}
        <text x={last.x} y={last.y - 8} textAnchor="end" fontSize="11" fontWeight={600} className="fill-slate-900">
          {valueFormatter(last.value)}
        </text>
        {points.map((p, i) => (
          <text
            key={p.label}
            x={p.x}
            y={HEIGHT - 8}
            textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}
            fontSize="10"
            className="fill-slate-400"
          >
            {p.label}
          </text>
        ))}
      </svg>
      <details className="mt-2">
        <summary className="cursor-pointer text-xs text-slate-400 hover:text-slate-600">
          Voir les données en tableau
        </summary>
        <table className="mt-2 w-full text-left text-xs">
          <tbody>
            {data.map((d) => (
              <tr key={d.label} className="border-b border-slate-50">
                <td className="py-1 pr-3 text-slate-600">{d.label}</td>
                <td className="py-1 font-medium text-slate-900">{valueFormatter(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
