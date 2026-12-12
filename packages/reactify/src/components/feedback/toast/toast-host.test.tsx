import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { preloadToaster, toasterOffset } from "../../../lib/toaster-host";
import { Toaster as ToasterPrimitive } from "../../../primitives/sonner";
import { matchesWidth, stubMatchMedia } from "../../../test/match-media";
import { toast, Toaster } from "./toast";

// A checagem de "sem host" espera um tick depois da chamada; o teste a espera.
const settle = () =>
  act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));

// Arquivo próprio: o `warnOnce` deduplica por módulo, e aqui o aviso de
// "sem host" precisa ser visto pela primeira vez.
// O sonner chega por `import()` no primeiro toast; baixado antes, o toast
// aparece logo depois do `act`, como num app que já mostrou um.
beforeAll(async () => {
  await preloadToaster();
});

beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  vi.unstubAllGlobals();
  act(() => {
    toast.dismiss();
  });
  vi.restoreAllMocks();
});

describe("toast e o host montado", () => {
  it("toast sem Toaster montado avisa em dev", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    toast("Pedido arquivado");
    await settle();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toMatch(/nenhum Toaster montado/);
  });

  it("com um Toaster do app e toaster={false}, desenha e não avisa", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <KitProvider toaster={false}>
        <Toaster />
      </KitProvider>,
    );

    act(() => {
      toast("Pedido arquivado");
    });
    await settle();

    expect(await screen.findByText("Pedido arquivado")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("Toaster do primitivo dentro do provider avisa e não duplica", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <KitProvider>
        <ToasterPrimitive />
      </KitProvider>,
    );

    act(() => {
      toast("Pedido arquivado");
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toMatch(/KitProvider já monta o Toaster/);
    // Um só host de toasts na árvore (o do provider).
    expect(document.querySelectorAll("section[aria-label^='Notificações']")).toHaveLength(1);
  });
});

describe("toasterOffset", () => {
  const shell = (side: string, safe: string, value: string) =>
    `calc(var(--shell-${side}, env(safe-area-inset-${safe}, 0px)) + ${value})`;

  it("sem valor usa o padrão nos quatro lados, somado à casca", () => {
    expect(toasterOffset(undefined, 24)).toEqual({
      top: shell("top", "top", "24px"),
      right: shell("right", "right", "24px"),
      bottom: shell("bottom", "bottom", "24px"),
      left: shell("left", "left", "24px"),
    });
  });

  it("número vira px e texto passa como está", () => {
    expect(toasterOffset(8, 24).bottom).toBe(shell("bottom", "bottom", "8px"));
    expect(toasterOffset("2rem", 24).top).toBe(shell("top", "top", "2rem"));
  });

  it("zero sem unidade vira 0px", () => {
    expect(toasterOffset("0", 24).top).toBe(shell("top", "top", "0px"));
  });

  it("mobileOffset: padrão 16 e objeto com left e right", () => {
    const result = toasterOffset({ left: 4, right: "1rem" }, 16);
    expect(result.left).toBe(shell("left", "left", "4px"));
    expect(result.right).toBe(shell("right", "right", "1rem"));
    expect(result.top).toBe(shell("top", "top", "16px"));
  });

  it("objeto parcial completa os lados ausentes com o padrão", () => {
    const result = toasterOffset({ bottom: 40 }, 16);
    expect(result.bottom).toBe(shell("bottom", "bottom", "40px"));
    expect(result.top).toBe(shell("top", "top", "16px"));
  });
});

describe("Toaster position por breakpoint", () => {
  const setWidth = (width: number) => stubMatchMedia((query) => matchesWidth(query, width));

  it("resolve o lado pela largura da tela", async () => {
    setWidth(1400);
    render(
      <KitProvider toaster={false}>
        <Toaster position={{ base: "bottom-center", md: "top-center" }} />
      </KitProvider>,
    );
    act(() => {
      toast("Pedido arquivado");
    });
    await settle();
    expect(document.querySelector("ol[data-sonner-toaster]")?.getAttribute("data-y-position")).toBe(
      "top",
    );
  });

  it("abaixo do breakpoint vale o base", async () => {
    setWidth(400);
    render(
      <KitProvider toaster={false}>
        <Toaster position={{ base: "bottom-center", md: "top-center" }} />
      </KitProvider>,
    );
    act(() => {
      toast("Pedido arquivado");
    });
    await settle();
    expect(document.querySelector("ol[data-sonner-toaster]")?.getAttribute("data-y-position")).toBe(
      "bottom",
    );
  });
});

describe("Toaster offset no ol do sonner", () => {
  it("escreve --offset-* e --mobile-offset-* inline, somados à casca", async () => {
    stubMatchMedia(false);
    render(
      <KitProvider toaster={false}>
        <Toaster offset={8} mobileOffset={4} />
      </KitProvider>,
    );
    act(() => {
      toast("Pedido arquivado");
    });
    await settle();
    const style = (document.querySelector("ol[data-sonner-toaster]") as HTMLElement).style;
    expect(style.getPropertyValue("--offset-bottom")).toContain("var(--shell-bottom");
    expect(style.getPropertyValue("--offset-bottom")).toContain("+ 8px");
    expect(style.getPropertyValue("--mobile-offset-bottom")).toContain("+ 4px");
  });
});
