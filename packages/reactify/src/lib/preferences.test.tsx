import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import type { KitPreferences, KitPreferencesConfig } from "./kit-config";
import { applyRootState, kitInit, resolveRootState } from "./kit-init";
import {
  PreferencesProvider,
  preferenceStorageKeys,
  usePreferencesState,
  useKitPreferences,
} from "./preferences";
import { ThemeProvider, useTheme } from "./theme";

function Root({ config = {} }: { config?: KitPreferencesConfig }) {
  const state = usePreferencesState(config, undefined, undefined);
  return (
    <PreferencesProvider value={state}>
      <Probe />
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
      <button
        onClick={() => {
          setPreference("size", "small");
          setPreference("density", "comfortable");
        }}
      >
        duas
      </button>
      <button onClick={() => setPreference("size", "enorme" as never)}>invalida</button>
      <button onClick={() => setPreference("theme", "dark")}>escuro</button>
      <button onClick={resetPreferences}>reset</button>
    </div>
  );
}

// Pai que guarda as preferências (perfil no servidor): `undefined` limpa o valor.
function Controlled({ initial }: { initial: Partial<KitPreferences> }) {
  const [value, setValue] = useState<Partial<KitPreferences>>(initial);
  return <Root config={{ value, onChange: setValue }} />;
}

function ThemeButton() {
  const { setTheme } = useTheme();
  return <button onClick={() => setTheme("dark")}>tema</button>;
}

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("data-size");
  document.documentElement.removeAttribute("data-density");
});

describe("preferenceStorageKeys", () => {
  const cases = [
    [undefined, undefined, { theme: "kit-theme", size: "kit-size", density: "kit-density" }],
    [
      "pedidos",
      undefined,
      { theme: "pedidos-theme", size: "pedidos-size", density: "pedidos-density" },
    ],
    [null, undefined, { theme: null, size: null, density: null }],
    [null, "x", { theme: "x", size: null, density: null }],
  ] as const;

  it.each(cases)("chaves para (%s, %s)", (storageKey, themeStorageKey, expected) => {
    expect(preferenceStorageKeys(storageKey, themeStorageKey)).toEqual(expected);
  });

  // O `kitInit` (script da primeira pintura) não pode importar este módulo: o
  // teste garante que os dois leem as mesmas chaves.
  it.each(cases)("o kitInit lê as mesmas chaves para (%s, %s)", (storageKey, themeStorageKey) => {
    const keys = preferenceStorageKeys(storageKey, themeStorageKey);
    // Iscas nas chaves padrão: fora delas (prefixo ou `null`), o kitInit não pode lê-las.
    window.localStorage.setItem("kit-theme", "light");
    window.localStorage.setItem("kit-size", "small");
    window.localStorage.setItem("kit-density", "comfortable");
    if (keys.theme) window.localStorage.setItem(keys.theme, "dark");
    if (keys.size) window.localStorage.setItem(keys.size, "large");
    if (keys.density) window.localStorage.setItem(keys.density, "compact");
    kitInit({ storageKey, themeStorageKey }, resolveRootState, applyRootState);
    const root = document.documentElement;
    expect(root.classList.contains("dark")).toBe(keys.theme !== null);
    expect(root.classList.contains("light")).toBe(keys.theme === null);
    expect(root.getAttribute("data-size")).toBe(keys.size === null ? null : "large");
    expect(root.getAttribute("data-density")).toBe(keys.density === null ? null : "compact");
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

  it("hidrata sem divergência e aplica o valor gravado depois", () => {
    window.localStorage.setItem("kit-size", "large");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const html = renderToString(<Root />);
    expect(html).toContain("size: <!-- -->none");
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    let root!: ReturnType<typeof hydrateRoot>;
    act(() => {
      root = hydrateRoot(container, <Root />);
    });
    expect(error).not.toHaveBeenCalled();
    expect(container.textContent).toContain("size: large");
    act(() => root.unmount());
    container.remove();
  });

  it("valor gravado inválido é ignorado", () => {
    window.localStorage.setItem("kit-size", "enorme");
    render(<Root />);
    expect(screen.getByText("size: none")).toBeTruthy();
  });

  it("setPreference com valor inválido avisa e ignora", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Root />);
    await userEvent.click(screen.getByText("invalida"));
    expect(error).toHaveBeenCalled();
    expect(window.localStorage.getItem("kit-size")).toBeNull();
    expect(screen.getByText("size: none")).toBeTruthy();
  });

  it("controlado: chama onChange com tudo e não grava (chave padrão)", async () => {
    const onChange = vi.fn();
    render(<Root config={{ value: { size: "small" }, onChange }} />);
    await userEvent.click(screen.getByText("grande"));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ size: "large" }));
    expect(window.localStorage.getItem("kit-size")).toBeNull();
    expect(screen.getByText("size: small")).toBeTruthy();
  });

  it("controlado: não lê o valor gravado", () => {
    window.localStorage.setItem("kit-size", "large");
    render(<Root config={{ value: { density: "compact" } }} />);
    expect(screen.getByText("size: none")).toBeTruthy();
  });

  it("controlado: reset com o pai devolvendo undefined limpa sem avisar", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Controlled initial={{ size: "large" }} />);
    expect(screen.getByText("size: large")).toBeTruthy();
    await userEvent.click(screen.getByText("reset"));
    expect(screen.getByText("size: none")).toBeTruthy();
    expect(error).not.toHaveBeenCalled();
  });

  it("pai controlado que recusou uma troca não a vê voltar na seguinte", async () => {
    const onChange = vi.fn();
    render(<Root config={{ value: {}, onChange }} />);
    await userEvent.click(screen.getByText("grande"));
    await userEvent.click(screen.getByText("compacta"));
    expect(onChange).toHaveBeenLastCalledWith({
      theme: "system",
      size: undefined,
      density: "compact",
    });
  });

  it("duas trocas no mesmo tick não perdem a primeira", async () => {
    render(<Controlled initial={{}} />);
    await userEvent.click(screen.getByText("duas"));
    expect(screen.getByText("size: small")).toBeTruthy();
    expect(screen.getByText("density: comfortable")).toBeTruthy();
  });

  it("duas trocas no mesmo tick: o onChange final tem as duas", async () => {
    const onChange = vi.fn();
    render(<Root config={{ onChange }} />);
    await userEvent.click(screen.getByText("duas"));
    expect(onChange).toHaveBeenLastCalledWith({
      theme: "system",
      size: "small",
      density: "comfortable",
    });
  });

  it("resetPreferences volta aos padrões e apaga as chaves", async () => {
    window.localStorage.setItem("kit-size", "large");
    window.localStorage.setItem("kit-density", "compact");
    window.localStorage.setItem("kit-theme", "dark");
    render(<Root config={{ defaults: { theme: "light" } }} />);
    await userEvent.click(screen.getByText("reset"));
    expect(window.localStorage.getItem("kit-size")).toBeNull();
    expect(window.localStorage.getItem("kit-density")).toBeNull();
    expect(window.localStorage.getItem("kit-theme")).toBeNull();
    expect(screen.getByText("size: none")).toBeTruthy();
    expect(screen.getByText("density: none")).toBeTruthy();
    expect(screen.getByText("theme: light")).toBeTruthy();
  });

  it("resetPreferences volta a defaults.size e defaults.density", async () => {
    render(<Root config={{ defaults: { size: "small", density: "compact" } }} />);
    await userEvent.click(screen.getByText("grande"));
    await userEvent.click(screen.getByText("reset"));
    expect(screen.getByText("size: small")).toBeTruthy();
    expect(screen.getByText("density: compact")).toBeTruthy();
    expect(window.localStorage.getItem("kit-size")).toBeNull();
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

  it("useTheme().setTheme controlado passa pelo onChange, sem gravar", async () => {
    const onChange = vi.fn();
    function App() {
      const state = usePreferencesState(
        { value: { theme: "light" }, onChange },
        undefined,
        undefined,
      );
      return (
        <ThemeProvider value={state.themeValue}>
          <ThemeButton />
        </ThemeProvider>
      );
    }
    render(<App />);
    await userEvent.click(screen.getByText("tema"));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ theme: "dark" }));
    expect(window.localStorage.getItem("kit-theme")).toBeNull();
  });
});
