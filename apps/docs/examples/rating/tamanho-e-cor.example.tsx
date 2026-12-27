import { Rating } from "@geminexus/reactify";

export default function SizeAndColor() {
  return (
    <div className="flex flex-col gap-4">
      <Rating size="sm" defaultValue={4} label="Nota, pequena" />
      <Rating size="md" defaultValue={4} label="Nota, média" />
      <Rating size="lg" defaultValue={4} label="Nota, grande" />
      {/* Um tom do kit ou uma cor CSS; `max` muda a escala. */}
      <Rating color="primary" defaultValue={3} label="Nota no tom primário" />
      <Rating
        color="oklch(0.62 0.2 15)"
        defaultValue={7}
        max={10}
        size="sm"
        label="Nota de 1 a 10"
      />
    </div>
  );
}
