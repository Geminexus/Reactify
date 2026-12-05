import { Chip, type ChipAppearance } from "@geminexus/reactify/components/content/chip/chip";

/**
 * Carimbo de estado das stories e fixtures: o `Chip` `stamp` compacto, como a
 * coluna `status` da DataTable o desenha, a partir de uma `ChipAppearance`.
 */
export function StatusStamp({ appearance }: { appearance: ChipAppearance }) {
  return (
    <Chip
      variant="stamp"
      density="compact"
      color={appearance.color}
      prependIcon={appearance.icon}
      loading={appearance.loading}
    >
      {appearance.label}
    </Chip>
  );
}
