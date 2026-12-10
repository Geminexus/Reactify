import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { startsOnDragOwner, swipeCommits, swipeIntent, useSwipeGesture } from "./use-swipe-gesture";

describe("motor de arrasto", () => {
  it("só começa no eixo claro, a favor do sentido; cruzado e contrário cancelam", () => {
    expect(swipeIntent(6, 2)).toBe("pending");
    expect(swipeIntent(20, 4)).toBe("start");
    expect(swipeIntent(-20, 4)).toBe("cancel");
    expect(swipeIntent(16, 14)).toBe("cancel");
    expect(swipeIntent(4, 20)).toBe("cancel");
    expect(swipeIntent(6, 2, 4)).toBe("start");
  });

  it("ao soltar, confirma passada a fração do tamanho ou num arrasto rápido a favor", () => {
    expect(swipeCommits({ offset: 130, velocity: 0.1, size: 300 })).toBe(true);
    expect(swipeCommits({ offset: 60, velocity: 0.8, size: 300 })).toBe(true);
    expect(swipeCommits({ offset: 60, velocity: 0.1, size: 300 })).toBe(false);
  });

  it("voltar rápido desiste mesmo passada a fração", () => {
    expect(swipeCommits({ offset: 200, velocity: -0.8, size: 300 })).toBe(false);
  });

  it("respeita fração e velocidade próprias", () => {
    expect(swipeCommits({ offset: 100, velocity: 0, size: 300 }, 0.3)).toBe(true);
    expect(swipeCommits({ offset: 10, velocity: 0.3, size: 300 }, 0.4, 0.2)).toBe(true);
  });

  it("não começa em elemento com arrasto próprio, salvo o próprio alvo do gesto", () => {
    document.body.innerHTML = `
      <ol data-sonner-toaster><li data-sonner-toast><p id="toast">Pedido salvo</p></li></ol>
      <div role="dialog" id="panel"><a id="item" href="#/pedidos">Pedidos</a><span role="slider" id="slider"></span></div>
      <main><p id="text">Entregas</p></main>`;
    const at = (id: string) => document.getElementById(id)!;
    expect(startsOnDragOwner(at("toast"), null)).toBe(true);
    expect(startsOnDragOwner(at("item"), null)).toBe(true);
    expect(startsOnDragOwner(at("text"), null)).toBe(false);
    expect(startsOnDragOwner(at("item"), at("panel"))).toBe(false);
    expect(startsOnDragOwner(at("slider"), at("panel"))).toBe(true);
  });
});

describe("useSwipeGesture: o gesto nativo", () => {
  // Sem cancelar o `touchmove`, o navegador segue com a rolagem do eixo livre
  // e a inércia dela come o próximo toque (o clique não sai). Bug da drawer
  // aberta arrastando: o primeiro toque num item ou no fundo não agia.
  it("cancela o touchmove do navegador enquanto o gesto é seu, e só então", () => {
    renderHook(() => useSwipeGesture({ direction: "right" }));
    const pointer = (type: string, x: number) =>
      document.body.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 1,
          pointerType: "touch",
          clientX: x,
          clientY: 100,
        }),
      );
    const touchMove = () => {
      const event = new Event("touchmove", { bubbles: true, cancelable: true });
      document.body.dispatchEvent(event);
      return event.defaultPrevented;
    };
    pointer("pointerdown", 100);
    pointer("pointermove", 104);
    expect(touchMove()).toBe(false);
    pointer("pointermove", 160);
    expect(touchMove()).toBe(true);
    pointer("pointerup", 160);
    expect(touchMove()).toBe(false);
  });

  // O navegador decide no `touchstart` se o toque pode ser cancelado: só se já
  // houver ouvinte de `touchmove` não passivo. Criado só no `pointerdown`,
  // ele chega tarde às vezes, e o `preventDefault` do arrasto é ignorado.
  it("ouve o touchmove sem ser passivo desde que liga, antes de qualquer toque", () => {
    const add = vi.spyOn(document, "addEventListener");
    const { unmount } = renderHook(() => useSwipeGesture({ direction: "right" }));
    expect(add).toHaveBeenCalledWith("touchmove", expect.any(Function), { passive: false });
    unmount();
    add.mockRestore();
  });
});
