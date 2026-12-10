import { describe, expect, it } from "vitest";

import { startsOnDragOwner, swipeCommits, swipeIntent } from "./use-swipe-gesture";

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
