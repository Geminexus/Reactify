import { useState, type ReactNode } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AppShell, type AppShellProps } from "../components/shell/app-shell/app-shell";
import { KitProvider } from "./kit-provider";
import { useCollisionPadding, useShellGeometry } from "./shell-geometry";
import { stubMatchMedia } from "../test/match-media";

// Sem layout no jsdom: a altura de uma região é o `data-height` do conteúdo dela.
function stubRegionHeights() {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return Number(this.firstElementChild?.getAttribute("data-height") ?? 0);
  });
}

const desktop = () => true;
const phone = () => false;
const root = () => document.documentElement.style;
const NAV = "calc(var(--spacing) * 20 + env(safe-area-inset-bottom))";

function Shell({
  bar,
  foot,
  label = "Pedidos",
  children,
  ...props
}: { bar?: number; foot?: number; label?: string } & Partial<AppShellProps>) {
  return (
    <AppShell
      appBar={bar === undefined ? undefined : <header data-height={bar}>Barra</header>}
      footer={foot === undefined ? undefined : <div data-height={foot}>Rodapé</div>}
      aria-label={label}
      {...props}
    >
      {children ?? <p>{label}</p>}
    </AppShell>
  );
}

function Geometry() {
  const { scroller, scrollMode, inShell } = useShellGeometry();
  return (
    <output data-testid="geometria">
      {[scroller?.textContent ?? "tela", scrollMode, String(inShell)].join(" ")}
    </output>
  );
}

function Wrapper({ children }: { children: ReactNode }) {
  return <KitProvider>{children}</KitProvider>;
}

describe("geometria da casca", () => {
  beforeEach(() => stubRegionHeights());
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("a casca publica --shell-top e --shell-bottom no <html> e os tira ao desmontar", () => {
    stubMatchMedia(desktop);
    const { unmount } = render(<Shell bar={56} foot={24} />, { wrapper: Wrapper });

    expect(root().getPropertyValue("--shell-top")).toBe("max(56px, env(safe-area-inset-top, 0px))");
    expect(root().getPropertyValue("--shell-bottom")).toBe(
      "max(calc(24px + 0px), env(safe-area-inset-bottom, 0px))",
    );

    unmount();
    expect(root().getPropertyValue("--shell-top")).toBe("");
    expect(root().getPropertyValue("--shell-bottom")).toBe("");
  });

  it("no celular com o documento rolando, o rodapé não conta e a mobileNav sim", () => {
    stubMatchMedia(phone);
    render(<Shell bar={56} foot={24} scroll="document" mobileNav={<nav>Atalhos</nav>} />, {
      wrapper: Wrapper,
    });

    expect(root().getPropertyValue("--shell-bottom")).toBe(
      `max(calc(0px + ${NAV}), env(safe-area-inset-bottom, 0px))`,
    );
  });

  it("a casca aninhada não publica", () => {
    stubMatchMedia(desktop);
    function Outer() {
      const [preview, setPreview] = useState(false);
      return (
        <Shell bar={56}>
          <button onClick={() => setPreview(true)}>Prévia</button>
          {preview && <Shell bar={99} foot={40} label="Prévia" />}
        </Shell>
      );
    }
    render(<Outer />, { wrapper: Wrapper });
    act(() => screen.getByRole("button", { name: "Prévia" }).click());

    expect(screen.getByText("Prévia", { selector: "p" })).toBeInTheDocument();
    expect(root().getPropertyValue("--shell-top")).toBe("max(56px, env(safe-area-inset-top, 0px))");
    expect(root().getPropertyValue("--shell-bottom")).toBe(
      "max(calc(0px + 0px), env(safe-area-inset-bottom, 0px))",
    );
  });

  it("irmãs: vale a última montada, e desmontá-la volta a primeira", () => {
    stubMatchMedia(desktop);
    function Page({ second }: { second: boolean }) {
      return (
        <>
          <Shell bar={56} label="Pedidos" />
          {second && <Shell bar={72} label="Clientes" />}
          <Geometry />
        </>
      );
    }
    const { rerender } = render(<Page second={false} />, { wrapper: Wrapper });
    rerender(<Page second />);

    expect(root().getPropertyValue("--shell-top")).toBe("max(72px, env(safe-area-inset-top, 0px))");
    expect(screen.getByTestId("geometria")).toHaveTextContent("Clientes main true");

    rerender(<Page second={false} />);
    expect(root().getPropertyValue("--shell-top")).toBe("max(56px, env(safe-area-inset-top, 0px))");
    expect(screen.getByTestId("geometria")).toHaveTextContent("Pedidos main true");
  });

  it("irmãs montadas juntas: vale a de baixo na árvore, e a ordem de desmontar não importa", () => {
    stubMatchMedia(desktop);
    function Page({ first, second }: { first: boolean; second: boolean }) {
      return (
        <>
          {first && <Shell bar={56} label="Pedidos" />}
          {second && <Shell bar={72} label="Clientes" />}
        </>
      );
    }
    const { rerender } = render(<Page first second />, { wrapper: Wrapper });
    expect(root().getPropertyValue("--shell-top")).toBe("max(72px, env(safe-area-inset-top, 0px))");

    rerender(<Page first={false} second />);
    expect(root().getPropertyValue("--shell-top")).toBe("max(72px, env(safe-area-inset-top, 0px))");
    rerender(<Page first={false} second={false} />);
    expect(root().getPropertyValue("--shell-top")).toBe("");
  });

  it('scroller é o main no modo main e null com scroll="document" no celular', () => {
    stubMatchMedia(desktop);
    const { unmount } = render(
      <>
        <Shell scroll="document" />
        <Geometry />
      </>,
      { wrapper: Wrapper },
    );
    expect(screen.getByTestId("geometria")).toHaveTextContent("Pedidos main true");
    unmount();

    stubMatchMedia(phone);
    render(
      <>
        <Shell scroll="document" />
        <Geometry />
      </>,
      { wrapper: Wrapper },
    );
    expect(screen.getByTestId("geometria")).toHaveTextContent("tela document true");
  });

  it("fora de uma casca: a tela rola e ninguém publica", () => {
    stubMatchMedia(desktop);
    render(<Geometry />, { wrapper: Wrapper });
    expect(screen.getByTestId("geometria")).toHaveTextContent("tela document false");
  });

  it("scrollToTop rola o main: suave, e instantâneo com movimento reduzido", () => {
    const scrollTo = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      value: scrollTo,
      configurable: true,
    });
    let reduce = false;
    stubMatchMedia((query) => (query.includes("reduce") ? reduce : true));
    function Top() {
      const { scrollToTop } = useShellGeometry();
      return <button onClick={scrollToTop}>Voltar ao topo</button>;
    }
    try {
      render(
        <Shell>
          <Top />
        </Shell>,
        { wrapper: Wrapper },
      );
      act(() => screen.getByRole("button", { name: "Voltar ao topo" }).click());
      reduce = true;
      act(() => screen.getByRole("button", { name: "Voltar ao topo" }).click());

      expect(scrollTo.mock.contexts).toEqual([screen.getByRole("main"), screen.getByRole("main")]);
      expect(scrollTo.mock.calls).toEqual([
        [{ top: 0, behavior: "smooth" }],
        [{ top: 0, behavior: "instant" }],
      ]);
    } finally {
      delete (HTMLElement.prototype as { scrollTo?: unknown }).scrollTo;
    }
  });

  it("useCollisionPadding não desconta a borda da região do gatilho", () => {
    stubMatchMedia(phone);
    // A folha do kit não carrega no jsdom: a sonda recebe a área coberta direto.
    const sheet = document.createElement("style");
    sheet.textContent = ".kit-viewport-probe { padding: 64px 4px 80px 2px; }";
    document.head.appendChild(sheet);
    function Pad({ name }: { name: string }) {
      const { top, right, bottom, left } = useCollisionPadding();
      return <output aria-label={name}>{[top, right, bottom, left].join(" ")}</output>;
    }
    try {
      render(
        <Shell
          appBar={<Pad name="barra" />}
          footer={<Pad name="rodapé" />}
          mobileNav={<Pad name="atalhos" />}
        >
          <Pad name="conteúdo" />
        </Shell>,
        { wrapper: Wrapper },
      );

      expect(screen.getByLabelText("conteúdo")).toHaveTextContent("69 9 85 7");
      expect(screen.getByLabelText("barra")).toHaveTextContent("5 9 85 7");
      expect(screen.getByLabelText("rodapé")).toHaveTextContent("69 9 5 7");
      expect(screen.getByLabelText("atalhos")).toHaveTextContent("69 9 5 7");
    } finally {
      sheet.remove();
    }
  });
});

describe("sonda e região", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("a sonda existe só enquanto há leitor dos números", () => {
    stubMatchMedia(desktop);
    const probe = () => document.querySelector(".kit-viewport-probe");
    expect(probe()).toBeNull();

    const first = render(<Geometry />, { wrapper: Wrapper });
    const second = render(<Geometry />, { wrapper: Wrapper });
    expect(document.querySelectorAll(".kit-viewport-probe")).toHaveLength(1);
    expect(probe()).toHaveAttribute("aria-hidden", "true");

    first.unmount();
    expect(probe()).not.toBeNull();
    second.unmount();
    expect(probe()).toBeNull();
  });

  it("a casca aninhada numa região de outra não herda a região de fora", () => {
    stubMatchMedia(phone);
    const sheet = document.createElement("style");
    sheet.textContent = ".kit-viewport-probe { padding: 64px 4px 80px 2px; }";
    document.head.appendChild(sheet);
    function Pad({ name }: { name: string }) {
      const { top, right, bottom, left } = useCollisionPadding();
      return <output aria-label={name}>{[top, right, bottom, left].join(" ")}</output>;
    }
    try {
      render(
        <Shell
          appBar={
            <Shell label="Prévia">
              <Pad name="prévia" />
            </Shell>
          }
        />,
        { wrapper: Wrapper },
      );
      expect(screen.getByLabelText("prévia")).toHaveTextContent("69 9 85 7");
    } finally {
      sheet.remove();
    }
  });
});
