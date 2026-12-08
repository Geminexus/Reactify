import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";

import type { KitPreferencesConfig } from "./kit-config";
import {
  PreferencesProvider,
  preferenceStorageKeys,
  usePreferencesState,
  useKitPreferences,
} from "./preferences";

function Root({ config = {}, children }: { config?: KitPreferencesConfig; children?: never }) {
  const value = usePreferencesState(config, undefined, undefined);
  return (
    <PreferencesProvider value={value}>
      <Probe />
      {children}
    </PreferencesProvider>
  );
}

function Probe() {
  const { preferences, setPreference, resetPreferences } = useKitPreferences();
  return (
    <div>
      <p>size: {preferences.size ?? "none"}</p>
      <p>density: {preferences.density ?? "none"}</p>
      <p>theme: {preferences.theme}</p>
      <button onClick={() => setPreference("size", "large")}>grande</button>
      <button onClick={() => setPreference("density", "compact")}>compacta</button>
      <button onClick={() => setPreference("theme", "dark")}>escuro</button>
      <button onClick={resetPreferences}>reset</button>
    </div>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  document.documentElement.className = "";
});

describe("preferenceStorageKeys", () => {
  it("padrão, prefixo, null e themeStorageKey explícito", () => {
    expect(preferenceStorageKeys(undefined, undefined)).toEqual({
      theme: "kit-theme",
      size: "kit-size",
      density: "kit-density",
    });
    expect(preferenceStorageKeys("pedidos", undefined)).toEqual({
      theme: "pedidos-theme",
      size: "pedidos-size",
      density: "pedidos-density",
    });
    expect(preferenceStorageKeys(null, undefined)).toEqual({
      theme: null,
      size: null,
      density: null,
    });
    expect(preferenceStorageKeys(null, "x")).toEqual({ theme: "x", size: null, density: null });
  });
});

describe("preferências da pessoa", () => {
  it("setPreference grava a chave e atualiza o valor", async () => {
    render(<Root />);
    await userEvent.click(screen.getByText("grande"));
    expect(window.localStorage.getItem("kit-size")).toBe("large");
    expect(screen.getByText("size: large")).toBeTruthy();
  });

  it("com o storage lançando, não lança e o valor vale na memória", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    render(<Root />);
    await userEvent.click(screen.getByText("compacta"));
    expect(screen.getByText("density: compact")).toBeTruthy();
  });

  it("valor gravado entra depois da montagem; o servidor não o lê", () => {
    window.localStorage.setItem("kit-size", "large");
    const html = renderToString(<Root />);
    expect(html).toContain("size: <!-- -->none");
    render(<Root />);
    expect(screen.getByText("size: large")).toBeTruthy();
  });

  it("valor gravado inválido é ignorado", () => {
    window.localStorage.setItem("kit-size", "enorme");
    render(<Root />);
    expect(screen.getByText("size: none")).toBeTruthy();
  });

  it("controlado: chama onChange com tudo e não grava", async () => {
    const onChange = vi.fn();
    render(<Root config={{ storageKey: null, value: { size: "small" }, onChange }} />);
    await userEvent.click(screen.getByText("grande"));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ size: "large" }));
    expect(window.localStorage.getItem("kit-size")).toBeNull();
    expect(screen.getByText("size: small")).toBeTruthy();
  });

  it("resetPreferences apaga as chaves e volta a undefined", async () => {
    window.localStorage.setItem("kit-size", "large");
    window.localStorage.setItem("kit-density", "compact");
    render(<Root />);
    await userEvent.click(screen.getByText("reset"));
    expect(window.localStorage.getItem("kit-size")).toBeNull();
    expect(window.localStorage.getItem("kit-density")).toBeNull();
    expect(screen.getByText("size: none")).toBeTruthy();
    expect(screen.getByText("density: none")).toBeTruthy();
  });

  it("a escolha de tema já gravada continua valendo", () => {
    window.localStorage.setItem("kit-theme", "dark");
    render(<Root />);
    expect(screen.getByText("theme: dark")).toBeTruthy();
  });

  it("setPreference('theme') troca e grava o tema", async () => {
    render(<Root />);
    await userEvent.click(screen.getByText("escuro"));
    expect(window.localStorage.getItem("kit-theme")).toBe("dark");
  });

  it("fora do provider devolve padrões e avisa nos setters", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Probe />);
    expect(screen.getByText("size: none")).toBeTruthy();
    await userEvent.click(screen.getByText("grande"));
    expect(error).toHaveBeenCalled();
    expect(window.localStorage.getItem("kit-size")).toBeNull();
  });
});
