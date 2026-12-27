import { Stack, StatusDot } from "@geminexus/reactify";

export default function Pulse() {
  return (
    <Stack gap="sm">
      <StatusDot label="Sincronizando estoque" color="progress" pulse />
      <StatusDot label="Ao vivo" color="danger" pulse size="lg" />
    </Stack>
  );
}
