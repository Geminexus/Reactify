import { Rating, useFormat } from "@geminexus/reactify";

const scores = [5, 4.5, 3.7, 1.2];

export default function ReadonlyRating() {
  const { formatNumber } = useFormat();
  return (
    <ul className="flex flex-col gap-3">
      {scores.map((score) => (
        <li key={score} className="flex items-center gap-3">
          {/* A fração enche só parte da estrela; o leitor de tela ouve "3,7 de 5". */}
          <Rating readonly value={score} />
          <span className="text-ui text-muted-foreground tabular-nums">
            {formatNumber("decimal", score, { fractionDigits: 1 })}
          </span>
        </li>
      ))}
    </ul>
  );
}
