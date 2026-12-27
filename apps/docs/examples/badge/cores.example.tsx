import { Badge, Stack } from "@geminexus/reactify";

const tones = ["primary", "neutral", "success", "warning", "danger", "info"] as const;

export default function Colors() {
  return (
    <Stack gap="md">
      {(["flat", "tonal", "outlined"] as const).map((variant) => (
        <Stack key={variant} direction="horizontal" wrap gap="sm" align="center">
          {tones.map((color) => (
            <Badge key={color} content={12} color={color} variant={variant} />
          ))}
        </Stack>
      ))}
      <Stack direction="horizontal" wrap gap="sm" align="center">
        <Badge content={7} size="sm" />
        <Badge content={7} size="md" />
        <Badge content={7} size="lg" />
        <Badge content="novo" color="success" variant="tonal" size="lg" />
      </Stack>
    </Stack>
  );
}
