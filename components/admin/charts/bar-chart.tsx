import { BRAND_COLORS } from "@/lib/design-tokens";

export interface BarChartDatum {
  label: string;
  value: number;
}

export interface BarChartProps {
  data: BarChartDatum[];
  valueFormatter?: (value: number) => string;
  color?: string;
}

const ROW_HEIGHT = 28;
const BAR_HEIGHT = 14;
const LABEL_WIDTH = 120;
const CHART_WIDTH = 480;
const PLOT_WIDTH = CHART_WIDTH - LABEL_WIDTH - 56;

export function BarChart({ data, valueFormatter = (v) => String(v), color = BRAND_COLORS[600] }: BarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const height = data.length * ROW_HEIGHT + 8;

  if (data.length === 0) {
    return <p className="text-sm text-slate-500">Aucune donnée disponible.</p>;
  }

  return (
    <div>
      <svg viewBox={`0 0 ${CHART_WIDTH} ${height}`} width="100%" role="img" aria-label="Graphique en barres">
        {data.map((d, i) => {
          const barWidth = Math.max(2, (d.value / max) * PLOT_WIDTH);
          const y = i * ROW_HEIGHT + (ROW_HEIGHT - BAR_HEIGHT) / 2;
          return (
            <g key={d.label}>
              <title>{`${d.label}: ${valueFormatter(d.value)}`}</title>
              <text
                x={LABEL_WIDTH - 8}
                y={y + BAR_HEIGHT / 2}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-slate-600"
                fontSize="11"
              >
                {d.label}
              </text>
              <rect x={LABEL_WIDTH} y={y} width={PLOT_WIDTH} height={BAR_HEIGHT} rx={4} className="fill-slate-100" />
              <rect x={LABEL_WIDTH} y={y} width={barWidth} height={BAR_HEIGHT} rx={4} fill={color} />
              <text
                x={LABEL_WIDTH + barWidth + 6}
                y={y + BAR_HEIGHT / 2}
                dominantBaseline="middle"
                className="fill-slate-700"
                fontSize="11"
                fontWeight={500}
              >
                {valueFormatter(d.value)}
              </text>
            </g>
          );
        })}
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
