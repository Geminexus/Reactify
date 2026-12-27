import { Card, Rating, useFormat } from "@geminexus/reactify";

// Quantas avaliações cada nota recebeu, da maior para a menor.
const distribution = [
  { stars: 5, count: 212 },
  { stars: 4, count: 74 },
  { stars: 3, count: 21 },
  { stars: 2, count: 8 },
  { stars: 1, count: 5 },
];
const total = distribution.reduce((sum, row) => sum + row.count, 0);
const average = distribution.reduce((sum, row) => sum + row.stars * row.count, 0) / total;

export default function ProductAverage() {
  const { formatNumber, formatPlural } = useFormat();
  return (
    <Card title="Avaliações" subtitle="Luminária de mesa articulada" className="w-full max-w-md">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-display tabular-nums">
          {formatNumber("decimal", average, { fractionDigits: 1 })}
        </span>
        <div className="flex flex-col gap-1">
          {/* #region media */}
          <Rating readonly value={average} label="Média das avaliações" />
          {/* #endregion */}
          <span className="text-meta text-muted-foreground">
            {formatPlural(total, { one: "# avaliação", other: "# avaliações" })}
          </span>
        </div>
      </div>
      <ul className="flex flex-col gap-2">
        {distribution.map((row) => (
          <li key={row.stars} className="flex items-center gap-3 text-meta tabular-nums">
            <span className="w-4 shrink-0 text-end">{row.stars}</span>
            <span aria-hidden className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-state-warning-foreground"
                style={{ width: `${(row.count / total) * 100}%` }}
              />
            </span>
            <span className="w-8 shrink-0 text-end text-muted-foreground">{row.count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
