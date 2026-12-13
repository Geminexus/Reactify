import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubMatchMedia } from "../../../test/match-media";

// Arquivo à parte, com módulos novos a cada teste (`vi.resetModules`): o
// sonner ainda não foi baixado quando o primeiro toast é pedido.
async function freshKit() {
  vi.resetModules();
  const [{ KitProvider }, { toast }] = await Promise.all([
    import("../../../lib/kit-provider"),
    import("./toast"),
  ]);
  return { KitProvider, toast };
}

// O host só desenha o `<section>` do sonner depois que ele chega.
const toaster = () => document.querySelector("section[aria-label^='Notificações']");

beforeEach(() => {
  stubMatchMedia(false);
});

afterEach(() => {
  vi.doUnmock("sonner");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("toast com o sonner ainda carregando", () => {
  it("devolve o id na hora, o mesmo que o conteúdo recebe, e o pedido aparece quando o host carrega", async () => {
    const { KitProvider, toast } = await freshKit();
    render(
      <KitProvider>
        <p>app</p>
      </KitProvider>,
    );

    let first!: string | number;
    let second!: string | number;
    act(() => {
      first = toast.custom(({ id }) => <p>{`Toast ${id}`}</p>);
      second = toast("Pedido arquivado");
    });

    // Antes da carga: ids gerados, distintos, e nada desenhado ainda.
    expect(typeof first).toBe("string");
    expect(second).not.toBe(first);
    expect(toaster()).toBeNull();

    expect(await screen.findByText(`Toast ${first}`)).toBeInTheDocument();
    expect(await screen.findByText("Pedido arquivado")).toBeInTheDocument();
  });

  it("toast.dismiss antes da carga tira o pedido e dá o onClose", async () => {
    const { KitProvider, toast } = await freshKit();
    render(
      <KitProvider>
        <p>app</p>
      </KitProvider>,
    );
    const onClose = vi.fn();

    act(() => {
      const id = toast("Pedido arquivado", { onClose });
      toast.dismiss(id);
      toast("Fatura enviada");
    });

    expect(onClose).toHaveBeenCalledExactlyOnceWith("dismiss");
    expect(await screen.findByText("Fatura enviada")).toBeInTheDocument();
    expect(screen.queryByText("Pedido arquivado")).toBeNull();
  });

  it("toast.dismiss() sem id antes da carga tira todos os pedidos", async () => {
    const { KitProvider, toast } = await freshKit();
    render(
      <KitProvider>
        <p>app</p>
      </KitProvider>,
    );

    act(() => {
      toast("Pedido arquivado");
      toast.success("Cliente salvo");
      toast.dismiss();
      toast("Fatura enviada");
    });

    expect(await screen.findByText("Fatura enviada")).toBeInTheDocument();
    expect(screen.queryByText("Pedido arquivado")).toBeNull();
    expect(screen.queryByText("Cliente salvo")).toBeNull();
  });

  it("falha ao baixar o sonner avisa no console e não derruba o app", async () => {
    vi.doMock("sonner", () => {
      throw new Error("offline");
    });
    const { KitProvider, toast } = await freshKit();
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <KitProvider>
        <p>app</p>
      </KitProvider>,
    );

    act(() => {
      toast("Pedido arquivado");
    });

    await vi.waitFor(() =>
      expect(
        spy.mock.calls.some(([message]) => /não foi possível baixar o sonner/.test(message)),
      ).toBe(true),
    );
    expect(screen.getByText("app")).toBeInTheDocument();
  });
});
