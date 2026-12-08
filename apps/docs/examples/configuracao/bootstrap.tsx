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
// No bootstrap do app, uma vez: o que ele gravou vence o padrão.
const kit = createKit({
  ...base,
  brand: "#b45309",
  radius: "md",
  scale: { mobile: 1.0667 },
  preferences: {
    storageKey: "kit",
    defaults: { theme: "system" satisfies KitPreferences["theme"] },
  },
  ...readSaved(),
});
// #endregion

// #region bootstrap
export function Root({ children }: { children: ReactNode }) {
  return (
    <KitProvider kit={kit} onConfigChange={saveVisual}>
      {children}
    </KitProvider>
  );
}
// #endregion
