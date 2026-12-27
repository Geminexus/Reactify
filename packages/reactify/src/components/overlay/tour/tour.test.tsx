import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Tour, type TourStep } from "./tour";
import { tourCutout, tourPosition } from "./tour-position";

afterEach(() => {
  window.localStorage.clear();
});

const steps: TourStep[] = [
  { title: "Boas-vindas ao painel", description: "Em três passos você conhece a tela." },
  { target: "#novo-pedido", title: "Novo pedido", description: "Comece por aqui." },
  { target: "#nao-existe", title: "Relatórios", description: "Este alvo não está na tela." },
  { target: "#busca", title: "Busca", description: "Ache um pedido pelo código." },
];

function Screen(props: Partial<React.ComponentProps<typeof Tour>>) {
  return (
    <>
      <button id="novo-pedido" type="button">
        Novo pedido
      </button>
      <input id="busca" aria-label="Buscar pedidos" />
      <Tour steps={steps} defaultOpen {...props} />
    </>
  );
}

// No jsdom nada tem caixa: o alvo "desenhado" é o que devolve um retângulo.
function stubRects() {
  return vi
    .spyOn(Element.prototype, "getClientRects")
    .mockImplementation(() => [{ width: 10, height: 10 }] as unknown as DOMRectList);
}

describe("Tour", () => {
  it("anda pelos passos, pula o alvo que não existe com aviso e conclui", async () => {
    const user = userEvent.setup();
    const rects = stubRects();
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const onFinish = vi.fn();
    const onStepChange = vi.fn();
    render(<Screen onFinish={onFinish} onStepChange={onStepChange} />);

    const card = await screen.findByRole("dialog", { name: "Boas-vindas ao painel" });
    expect(card).toHaveAttribute("data-step", "1");
    expect(screen.queryByRole("button", { name: "Voltar" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Próximo" }));
    expect(await screen.findByRole("dialog", { name: "Novo pedido" })).toBeInTheDocument();
    expect(screen.getByText("2 de 4")).toBeInTheDocument();

    // O terceiro passo aponta para o que não está na tela: vai direto ao quarto.
    await user.click(screen.getByRole("button", { name: "Próximo" }));
    expect(await screen.findByRole("dialog", { name: "Busca" }, { timeout: 3000 })).toHaveAttribute(
      "data-last",
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("o alvo do passo 3"));

    await user.click(screen.getByRole("button", { name: "Concluir" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onFinish).toHaveBeenCalledTimes(1);
    rects.mockRestore();
    error.mockRestore();
  });

  it("Esc pula e, com storageKey, o passeio não abre sozinho na visita seguinte", async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();
    const first = render(<Screen storageKey="tour-painel-v1" onSkip={onSkip} />);
    await screen.findByRole("dialog", { name: "Boas-vindas ao painel" });

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onSkip).toHaveBeenCalledWith(0);
    first.unmount();

    render(<Screen storageKey="tour-painel-v1" />);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("as setas do teclado andam pelos passos", async () => {
    const user = userEvent.setup();
    const rects = stubRects();
    Element.prototype.scrollIntoView = vi.fn();
    render(<Screen />);
    await screen.findByRole("dialog", { name: "Boas-vindas ao painel" });

    screen.getByRole("button", { name: "Próximo" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(await screen.findByRole("dialog", { name: "Novo pedido" })).toBeInTheDocument();
    await user.keyboard("{ArrowLeft}");
    expect(
      await screen.findByRole("dialog", { name: "Boas-vindas ao painel" }),
    ).toBeInTheDocument();
    rects.mockRestore();
  });
});

describe("tourPosition", () => {
  const base = {
    card: { width: 300, height: 160 },
    viewport: { width: 1200, height: 800 },
    gap: 12,
    inset: { top: 12, right: 12, bottom: 12, left: 12 },
    sheetBelow: 480,
  };

  it("sem alvo, centra; com alvo, fica do lado pedido e troca quando não cabe", () => {
    expect(tourPosition({ ...base, target: null })).toMatchObject({ placement: "center" });

    const target = { top: 100, left: 500, width: 120, height: 40 };
    expect(tourPosition({ ...base, target, placement: "bottom" })).toEqual({
      placement: "bottom",
      top: 152,
      left: 410,
    });
    // Em cima não cabe (o alvo está a 100px do topo): vai para baixo.
    expect(tourPosition({ ...base, target, placement: "top" }).placement).toBe("bottom");
  });

  it("nunca sai da tela e, em tela estreita, vira folha na borda oposta ao alvo", () => {
    const corner = { top: 700, left: 1150, width: 40, height: 40 };
    const placed = tourPosition({ ...base, target: corner, placement: "bottom" });
    expect(placed.left).toBeLessThanOrEqual(1200 - 12 - 300);
    expect(placed.top).toBeGreaterThanOrEqual(12);

    const phone = {
      ...base,
      viewport: { width: 390, height: 800 },
      card: { width: 366, height: 180 },
    };
    expect(
      tourPosition({ ...phone, target: { top: 60, left: 20, width: 100, height: 40 } }),
    ).toEqual({ placement: "sheet", top: 800 - 12 - 180, left: 12 });
    expect(
      tourPosition({ ...phone, target: { top: 700, left: 20, width: 100, height: 40 } }).top,
    ).toBe(12);
  });

  it("o recorte é a tela inteira sem alvo e ganha o buraco com ele", () => {
    const viewport = { width: 100, height: 50 };
    expect(tourCutout(viewport, null, 8)).toBe("M0 0H100V50H0Z");
    expect(tourCutout(viewport, { top: 10, left: 10, width: 20, height: 20 }, 4)).toContain(
      "M14 10H26",
    );
  });
});
