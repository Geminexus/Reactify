import { Pagination } from "@geminexus/reactify";

const layouts = ["numbers", "edges", "compact", "arrows"] as const;

export default function Layouts() {
  return (
    <div className="flex w-full flex-col gap-5">
      {layouts.map((layout) => (
        <div key={layout} className="flex flex-col gap-2">
          <code className="font-mono text-meta text-muted-foreground">{layout}</code>
          <Pagination layout={layout} pageCount={24} defaultPage={7} />
        </div>
      ))}
    </div>
  );
}
