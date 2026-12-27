import { Avatar, Badge, Stack } from "@geminexus/reactify";

const placements = ["top-start", "top-end", "bottom-start", "bottom-end"] as const;

export default function Placements() {
  return (
    <Stack gap="lg">
      <Stack direction="horizontal" wrap gap="xl" align="center">
        {placements.map((placement) => (
          <Badge key={placement} content={4} placement={placement}>
            <Avatar name="Loja Centro" rounded="md" size="lg" />
          </Badge>
        ))}
      </Stack>
      {/* No círculo, `overlap="circular"` leva o selo para cima da borda. */}
      <Stack direction="horizontal" wrap gap="xl" align="center">
        {placements.map((placement) => (
          <Badge key={placement} content={4} placement={placement} overlap="circular">
            <Avatar name="Ana Paula Ferreira" size="lg" />
          </Badge>
        ))}
      </Stack>
    </Stack>
  );
}
