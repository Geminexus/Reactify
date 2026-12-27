import { Chip, Divider } from "@geminexus/reactify";

export default function LabelPositions() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Divider label="Começo" labelPosition="start" />
      <Divider label="Centro" />
      <Divider label="Fim" labelPosition="end" />
      {/* O rótulo aceita qualquer nó: aqui, um selo. */}
      <Divider
        label={
          <Chip variant="tonal" color="primary" density="compact">
            3 pedidos novos
          </Chip>
        }
      />
    </div>
  );
}
