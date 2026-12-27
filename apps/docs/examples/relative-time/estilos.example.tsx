import { RelativeTime } from "@geminexus/reactify";

import { day, hour, minute, useOpenedAt } from "./abertura";

const lengths = ["long", "short", "narrow"] as const;

const distances = [
  { label: "Segundos", ms: 10_000 },
  { label: "5 min", ms: 5 * minute },
  { label: "3 h", ms: 3 * hour },
  { label: "1 dia", ms: day },
  { label: "15 dias", ms: 15 * day },
  { label: "2 anos", ms: 800 * day },
];

export default function Lengths() {
  const openedAt = useOpenedAt();
  if (openedAt === undefined) return null;
  return (
    <table className="w-full max-w-md border-collapse text-left text-ui">
      <thead>
        <tr>
          <th scope="col" className="pr-2 pb-2 text-meta font-semibold text-muted-foreground">
            Distância
          </th>
          {lengths.map((length) => (
            <th
              key={length}
              scope="col"
              className="pr-2 pb-2 text-meta font-semibold text-muted-foreground"
            >
              {length}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {distances.map((distance) => (
          <tr key={distance.label} className="border-t border-border">
            <th scope="row" className="py-2 pr-2 font-normal text-muted-foreground">
              {distance.label}
            </th>
            {lengths.map((length) => (
              <td key={length} className="py-2 pr-2 whitespace-nowrap">
                <RelativeTime value={openedAt - distance.ms} length={length} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
