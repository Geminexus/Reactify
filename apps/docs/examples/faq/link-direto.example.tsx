import { Button, Faq, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { perguntas } from "./perguntas";

export default function LinkDireto() {
  // Controlado: o app sabe qual pergunta está aberta e pode abrir outra.
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <Stack gap="md" className="w-full">
      <Stack direction="horizontal" gap="sm">
        {/* Cada pergunta tem o endereço `#ajuda-<id>`: o link abre e rola até ela. */}
        <Button variant="tonal" href="#ajuda-frete">
          Ir para “O frete é grátis?”
        </Button>
        <Button variant="text" onClick={() => setAberta(null)} disabled={aberta === null}>
          Fechar todas
        </Button>
      </Stack>
      <Faq
        anchorPrefix="ajuda-"
        variant="tonal"
        value={aberta}
        onValueChange={setAberta}
        items={perguntas.slice(0, 4)}
      />
    </Stack>
  );
}
