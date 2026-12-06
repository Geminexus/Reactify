import { Pagination } from "@geminexus/reactify";

const densities = ["compact", "default", "comfortable"] as const;

export default function Density() {
  return (
    <div className="flex w-full flex-col gap-5">
      {densities.map((density) => (
        <div key={density} className="flex flex-col gap-2">
          <code className="font-mono text-meta text-muted-foreground">{density}</code>
          <Pagination density={density} rounded="full" pageCount={9} defaultPage={3} />
        </div>
      ))}
    </div>
  );
}
