import {
  Button,
  ButtonToggle,
  useKitPreferences,
  type KitDensity,
  type KitSize,
  type KitTheme,
} from "@geminexus/reactify";

import type { ReactNode } from "react";

import { PedidoCard } from "./pedido-card";

const themes: { value: KitTheme; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Sistema" },
];

const sizes: { value: KitSize; label: string }[] = [
  { value: "small", label: "Menor" },
  { value: "default", label: "Padrão" },
  { value: "large", label: "Maior" },
  { value: "x-large", label: "Muito maior" },
];

const densities: { value: KitDensity; label: string }[] = [
  { value: "comfortable", label: "Confortável" },
  { value: "default", label: "Padrão" },
  { value: "compact", label: "Compacta" },
];

/** Um grupo de preferência com o nome visível em cima (o `label` do toggle é o nome acessível). */
function Grupo({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1">
      <span aria-hidden className="text-meta text-muted-foreground">
        {nome}
      </span>
      {children}
    </div>
  );
}

export default function Preferencias() {
  // #region preferences
  const { preferences, setPreference, resetPreferences } = useKitPreferences();
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <Grupo nome="Tema">
          <ButtonToggle
            label="Tema"
            mandatory
            items={themes}
            value={[preferences.theme]}
            onValueChange={([next]) => next && setPreference("theme", next as KitTheme)}
          />
        </Grupo>
        <Grupo nome="Tamanho">
          {/* #region size */}
          <ButtonToggle
            label="Tamanho"
            mandatory
            items={sizes}
            value={[preferences.size ?? "default"]}
            onValueChange={([next]) => next && setPreference("size", next as KitSize)}
          />
          {/* #endregion */}
        </Grupo>
        <Grupo nome="Densidade">
          <ButtonToggle
            label="Densidade"
            items={densities}
            value={preferences.density ? [preferences.density] : []}
            onValueChange={([next]) => next && setPreference("density", next as KitDensity)}
          />
        </Grupo>
        <Button variant="text" onClick={resetPreferences}>
          Voltar ao padrão
        </Button>
      </div>
      <PedidoCard />
    </div>
  );
}
