import { useState } from "react";
import { Toggle } from "@geminexus/reactify/primitives";
import { StarIcon } from "lucide-react";

export default function DestaqueNaVitrine() {
  const [destacado, setDestacado] = useState(true);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline" pressed={destacado} onPressedChange={setDestacado}>
        <StarIcon data-icon="inline-start" aria-hidden />
        Destaque na vitrine
      </Toggle>
      <span className="text-sm text-muted-foreground">
        {destacado ? "Aparece na página inicial da loja." : "Só aparece na busca."}
      </span>
    </div>
  );
}
