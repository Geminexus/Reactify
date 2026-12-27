import { Stack, TimeField } from "@geminexus/reactify";
import { useState } from "react";

export default function ServiceWindow() {
  const [opens, setOpens] = useState<string | undefined>("09:00");
  const [closes, setCloses] = useState<string | undefined>("18:00");
  return (
    <Stack direction="horizontal" gap="md" wrap className="w-full max-w-md">
      <TimeField
        className="min-w-36 flex-1"
        label="Abre às"
        value={opens}
        onChange={setOpens}
        // Uma ponta limita a outra: a loja não abre depois de fechar.
        max={closes}
        step={60}
      />
      <TimeField
        className="min-w-36 flex-1"
        label="Fecha às"
        value={closes}
        onChange={setCloses}
        min={opens}
        step={60}
      />
    </Stack>
  );
}
