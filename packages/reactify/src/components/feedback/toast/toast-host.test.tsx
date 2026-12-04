import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { Toaster as ToasterPrimitive } from "../../../primitives/sonner";
import { toast, Toaster } from "./toast";

// A checagem de "sem host" espera um tick depois da chamada; o teste a espera.
const settle = () =>
  act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));

// Arquivo próprio: o `warnOnce` deduplica por módulo, e aqui o aviso de
// "sem host" precisa ser visto pela primeira vez.
beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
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
