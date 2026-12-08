import { KitProvider, createKit, type KitConfig, type KitPreferences } from "@geminexus/reactify";
import type { ReactNode } from "react";

const base: KitConfig = { locale: "pt-BR", currency: "BRL" };

/** Lê o que o app gravou da última vez; o kit não grava a config do app. */
function readSaved(): Partial<KitConfig> {
  try {
    return JSON.parse(localStorage.getItem("app-kit") ?? "{}") as Partial<KitConfig>;
  } catch {
    return {};
  }
}

function saveVisual({ brand, radius }: KitConfig) {
  localStorage.setItem("app-kit", JSON.stringify({ brand, radius }));
}

// #region kit
const kit = createKit({
  ...base,
  brand: "#b45309",
  radius: "md",
  scale: { mobile: 1.0667 },
  preferences: {
    storageKey: "kit",
    defaults: { theme: "system" satisfies KitPreferences["theme"] },
  },
});
// #endregion

// #region bootstrap
export function Root({ children }: { children: ReactNode }) {
  // No bootstrap do app: o que ele gravou vence o padrão do `createKit`.
  const saved = readSaved();
  return (
    <KitProvider kit={{ ...kit, ...saved }} onConfigChange={saveVisual}>
      {children}
    </KitProvider>
  );
}
// #endregion
