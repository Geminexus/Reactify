import { Stack, StatusDot } from "@geminexus/reactify";

export default function Tones() {
  return (
    <Stack gap="sm">
      <StatusDot label="Online" />
      <StatusDot label="Ausente" color="warning" />
      <StatusDot label="Offline" color="neutral" />
      <StatusDot label="Falha na sincronização" color="danger" />
    </Stack>
  );
}
