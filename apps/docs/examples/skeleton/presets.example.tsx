import { Skeleton } from "@geminexus/reactify";

export default function Presets() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-6">
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">text</p>
        <Skeleton preset="text" lines={4} />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">list, com avatar</p>
        <Skeleton preset="list" rows={3} avatar />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">card, com avatar</p>
        <Skeleton preset="card" lines={2} avatar />
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">avatar</p>
        <Skeleton preset="avatar" />
      </section>
    </div>
  );
}
