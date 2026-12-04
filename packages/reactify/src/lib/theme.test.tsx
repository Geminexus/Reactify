import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { KitProvider } from "./kit-provider";
import { ThemeScope, themeScript, useTheme } from "./theme";

// `prefers-color-scheme` simulado: o jsdom não tem `matchMedia`.
function mockSystemTheme(initial: "light" | "dark") {
  let dark = initial === "dark";
  const listeners = new Set<() => void>();
  vi.stubGlobal("matchMedia", (query: string) => ({
    media: query,
    get matches() {
      return query === "(prefers-color-scheme: dark)" && dark;
    },
    addEventListener: (_type: "change", listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: "change", listener: () => void) => listeners.delete(listener),
  }));
  return {
    change(next: "light" | "dark") {
      dark = next === "dark";
      act(() => listeners.forEach((listener) => listener()));
    },
  };
}

function ThemeProbe() {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  return (
    <div>
      <p>escolha: {theme}</p>
      <p>aplicado: {resolvedTheme}</p>
      <button onClick={toggleTheme}>Alternar</button>
      <button onClick={() => setTheme("light")}>Claro</button>
      <button onClick={() => setTheme("dark")}>Escuro</button>
      <button onClick={() => setTheme("system")}>Sistema</button>
    </div>
  );
}

const documentTheme = () => {
  const { classList } = document.documentElement;
  return ["light", "dark"].filter((name) => classList.contains(name));
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  document.documentElement.className = "";
});

describe("tema em runtime (KitProvider + useTheme)", () => {
  it("sem escolha gravada, o padrão `system` segue o tema do sistema", () => {
    mockSystemTheme("dark");
    render(
      <KitProvider>
        <ThemeProbe />
      </KitProvider>,
    );
    expect(screen.getByText("escolha: system")).toBeInTheDocument();
    expect(screen.getByText("aplicado: dark")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("em `system`, acompanha a troca do tema do sistema", () => {
    const system = mockSystemTheme("dark");
    render(
      <KitProvider>
        <ThemeProbe />
      </KitProvider>,
    );
    system.change("light");
    expect(screen.getByText("aplicado: light")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["light"]);
  });

  it("sem `matchMedia` (fora do navegador), `system` resolve para o claro", () => {
    render(
      <KitProvider>
        <ThemeProbe />
      </KitProvider>,
    );
    expect(screen.getByText("aplicado: light")).toBeInTheDocument();
  });

  it("setTheme troca o tema do documento e grava a escolha", async () => {
    mockSystemTheme("light");
    render(
      <KitProvider>
        <ThemeProbe />
      </KitProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Escuro" }));
    expect(screen.getByText("escolha: dark")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["dark"]);
    expect(window.localStorage.getItem("kit-theme")).toBe("dark");
  });

  it("escolha fixa não segue o sistema", async () => {
    const system = mockSystemTheme("light");
    render(
      <KitProvider theme="light">
        <ThemeProbe />
      </KitProvider>,
    );
    system.change("dark");
    expect(screen.getByText("aplicado: light")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["light"]);
  });

  it("a escolha gravada vence o tema do provider ao montar de novo", async () => {
    mockSystemTheme("light");
    const first = render(
      <KitProvider theme="light">
        <ThemeProbe />
      </KitProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Escuro" }));
    first.unmount();

    render(
      <KitProvider theme="light">
        <ThemeProbe />
      </KitProvider>,
    );
    expect(screen.getByText("escolha: dark")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("com escolha gravada, o HTML do servidor usa a prop e hidrata sem divergir", async () => {
    mockSystemTheme("light");
    window.localStorage.setItem("kit-theme", "dark");
    const app = (
      <KitProvider theme="light">
        <ThemeProbe />
      </KitProvider>
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(app);
    expect(container.textContent).toContain("escolha: light");

    document.body.append(container);
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(container, app, { onRecoverableError }));
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.textContent).toContain("escolha: dark");
    expect(documentTheme()).toEqual(["dark"]);
    act(() => root.unmount());
    container.remove();
  });

  it("a chave de gravação é configurável", async () => {
    mockSystemTheme("light");
    window.localStorage.setItem("app-theme", "dark");
    render(
      <KitProvider themeStorageKey="app-theme">
        <ThemeProbe />
      </KitProvider>,
    );
    expect(screen.getByText("escolha: dark")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sistema" }));
    expect(window.localStorage.getItem("app-theme")).toBe("system");
    expect(window.localStorage.getItem("kit-theme")).toBeNull();
  });

  it("valor gravado desconhecido é ignorado: vale o tema do provider", () => {
    mockSystemTheme("light");
    window.localStorage.setItem("kit-theme", "sepia");
    render(
      <KitProvider theme="dark">
        <ThemeProbe />
      </KitProvider>,
    );
    expect(screen.getByText("escolha: dark")).toBeInTheDocument();
  });

  it("com `themeStorageKey={null}`, a escolha não é gravada nem lida", async () => {
    mockSystemTheme("light");
    window.localStorage.setItem("kit-theme", "dark");
    render(
      <KitProvider theme="light" themeStorageKey={null}>
        <ThemeProbe />
      </KitProvider>,
    );
    expect(screen.getByText("escolha: light")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sistema" }));
    expect(window.localStorage.getItem("kit-theme")).toBe("dark");
  });

  it("trocar a prop `theme` troca a escolha", () => {
    mockSystemTheme("light");
    const { rerender } = render(
      <KitProvider theme="light">
        <ThemeProbe />
      </KitProvider>,
    );
    rerender(
      <KitProvider theme="dark">
        <ThemeProbe />
      </KitProvider>,
    );
    expect(screen.getByText("escolha: dark")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("useTheme sem KitProvider falha explícito", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ThemeProbe />)).toThrow(/KitProvider/);
  });
});

describe("toggleTheme", () => {
  it("alterna claro e escuro a partir do tema em vigor e grava", async () => {
    mockSystemTheme("dark");
    render(
      <KitProvider>
        <ThemeProbe />
      </KitProvider>,
    );
    // Escolha `system` com sistema escuro: o em vigor é o escuro.
    await userEvent.click(screen.getByRole("button", { name: "Alternar" }));
    expect(screen.getByText("escolha: light")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["light"]);
    expect(window.localStorage.getItem("kit-theme")).toBe("light");

    await userEvent.click(screen.getByRole("button", { name: "Alternar" }));
    expect(screen.getByText("escolha: dark")).toBeInTheDocument();
    expect(window.localStorage.getItem("kit-theme")).toBe("dark");
  });
});

describe("themeScript", () => {
  // O script roda como o do `<head>`: avaliado solto, sobre o documento real.
  const run = (script: string) => new Function(script)();

  it("põe a classe gravada no <html>", () => {
    mockSystemTheme("light");
    window.localStorage.setItem("kit-theme", "dark");
    run(themeScript());
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("com `system`, segue o prefers-color-scheme", () => {
    mockSystemTheme("dark");
    window.localStorage.setItem("kit-theme", "system");
    run(themeScript());
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("valor inválido ou ausente cai no tema padrão", () => {
    mockSystemTheme("dark");
    window.localStorage.setItem("kit-theme", "sepia");
    run(themeScript({ defaultTheme: "light" }));
    expect(documentTheme()).toEqual(["light"]);

    document.documentElement.className = "";
    window.localStorage.clear();
    run(themeScript());
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("a chave com `</script>` não fecha a tag inline e continua valendo como chave", () => {
    mockSystemTheme("light");
    const separator = String.fromCharCode(0x2028);
    const key = `</script><script>x${separator}y`;
    const script = themeScript({ storageKey: key });
    expect(script).not.toContain("</script>");
    expect(script).not.toContain(separator);
    window.localStorage.setItem(key, "dark");
    run(script);
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("tema padrão fora de light, dark e system cai em system e avisa", () => {
    mockSystemTheme("dark");
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const script = themeScript({ defaultTheme: '"});alert(1);//' as "light" });
    expect(script).not.toContain("alert");
    run(script);
    expect(documentTheme()).toEqual(["dark"]);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("troca a classe do documento em vez de somar a oposta", () => {
    mockSystemTheme("light");
    document.documentElement.className = "light";
    window.localStorage.setItem("kit-theme", "dark");
    run(themeScript());
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("usa a chave pedida", () => {
    mockSystemTheme("light");
    window.localStorage.setItem("app-theme", "dark");
    run(themeScript({ storageKey: "app-theme" }));
    expect(documentTheme()).toEqual(["dark"]);
  });
});

describe("ThemeScope", () => {
  it("dentro da subárvore, o tema aplicado é o do escopo, e setTheme continua trocando o app", async () => {
    mockSystemTheme("light");
    render(
      <KitProvider theme="light">
        <ThemeScope theme="dark">
          <ThemeProbe />
        </ThemeScope>
      </KitProvider>,
    );
    expect(screen.getByText("escolha: light")).toBeInTheDocument();
    expect(screen.getByText("aplicado: dark")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["light"]);

    await userEvent.click(screen.getByRole("button", { name: "Sistema" }));
    expect(screen.getByText("escolha: system")).toBeInTheDocument();
    expect(screen.getByText("aplicado: dark")).toBeInTheDocument();
  });

  it("escopos aninhados: vale o mais interno", () => {
    mockSystemTheme("light");
    render(
      <KitProvider theme="dark">
        <ThemeScope theme="light">
          <ThemeScope theme="dark">
            <ThemeProbe />
          </ThemeScope>
        </ThemeScope>
      </KitProvider>,
    );
    expect(screen.getByText("aplicado: dark")).toBeInTheDocument();
  });
});

describe("KitProvider aninhado e o tema", () => {
  it("o provider de dentro não troca o tema do app", () => {
    mockSystemTheme("light");
    render(
      <KitProvider theme="dark" themeStorageKey={null}>
        <KitProvider locale="en-US">
          <ThemeProbe />
        </KitProvider>
      </KitProvider>,
    );
    expect(screen.getByText("escolha: dark")).toBeInTheDocument();
    expect(screen.getByText("aplicado: dark")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["dark"]);
  });

  it("setTheme dentro do provider aninhado troca o tema do app", async () => {
    mockSystemTheme("light");
    render(
      <KitProvider theme="light" themeStorageKey={null}>
        <KitProvider>
          <ThemeProbe />
        </KitProvider>
      </KitProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Escuro" }));
    expect(screen.getByText("escolha: dark")).toBeInTheDocument();
    expect(documentTheme()).toEqual(["dark"]);
  });
});
