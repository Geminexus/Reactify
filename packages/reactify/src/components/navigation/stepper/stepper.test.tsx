import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Stepper, stepStatuses } from "./stepper";

const steps = [
  { id: "cart", title: "Carrinho" },
  { id: "shipping", title: "Entrega" },
  { id: "payment", title: "Pagamento" },
];

const invoiceSteps = [
  { id: "draft", title: "Rascunho" },
  { id: "items", title: "Itens" },
  { id: "taxes", title: "Impostos" },
  { id: "discounts", title: "Descontos" },
  { id: "approval", title: "Aprovação" },
  { id: "issue", title: "Emissão" },
  { id: "send", title: "Envio" },
  { id: "paid", title: "Pagamento" },
];

/** Largura visível da faixa de rolagem nos testes de medida. */
const VIEW_WIDTH = 400;
/** Cada etapa ocupa 100px e começa 120px depois da anterior (8px de respiro). */
const STEP_PITCH = 120;
const STEP_WIDTH = 100;

/**
 * O jsdom não faz layout: a largura da faixa, a do conteúdo e a posição de
 * cada etapa entram por dublê. A faixa vai de 0 a 400px; a etapa de índice i
 * vai de `8 + 120i` a `108 + 120i`.
 */
function stubStepperLayout({ scrollWidth }: { scrollWidth: number }) {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(VIEW_WIDTH);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const item = this.closest("li");
    if (!item?.parentElement) return new DOMRect(0, 0, VIEW_WIDTH, 40);
    const index = Array.from(item.parentElement.children).indexOf(item);
    return new DOMRect(8 + index * STEP_PITCH, 0, STEP_WIDTH, 40);
  });
}

/**
 * Troca o `ResizeObserver` (o do setup não avisa nada) por um que o teste
 * dispara: cada chamada avisa todos os elementos observados com o tamanho dado.
 */
function stubResizeObserver() {
  const observers: Array<{ callback: ResizeObserverCallback; targets: Element[] }> = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private entry: { callback: ResizeObserverCallback; targets: Element[] };
      constructor(callback: ResizeObserverCallback) {
        this.entry = { callback, targets: [] };
        observers.push(this.entry);
      }
      observe(target: Element) {
        this.entry.targets.push(target);
      }
      unobserve() {}
      disconnect() {
        this.entry.targets = [];
      }
    },
  );
  return ({ width, height }: { width: number; height: number }) => {
    for (const { callback, targets } of observers) {
      const entries = targets.map(
        (target) =>
          ({ target, contentRect: new DOMRect(0, 0, width, height) }) as ResizeObserverEntry,
      );
      act(() => callback(entries, {} as ResizeObserver));
    }
  };
}

// O jsdom não implementa a rolagem programática: o teste troca o método e ele
// volta ao original depois.
const originalScrollBy = HTMLElement.prototype.scrollBy;

afterEach(() => {
  HTMLElement.prototype.scrollBy = originalScrollBy;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Stepper", () => {
  it("marca anteriores como concluídas e a atual como etapa corrente", () => {
    expect(stepStatuses(steps, "shipping")).toEqual(["done", "current", "upcoming"]);

    render(<Stepper steps={steps} current="shipping" />);
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Entrega");
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Carrinho (concluída)");
  });

  it("etapa atual desconhecida falha explícito", () => {
    expect(() => stepStatuses(steps, "nada")).toThrow(/nada/);
  });

  it("com clickable, clicar num passo anterior ou posterior chama onStepChange com o id dele", async () => {
    const onStepChange = vi.fn();
    render(<Stepper steps={steps} current="shipping" clickable onStepChange={onStepChange} />);

    await userEvent.click(screen.getByRole("button", { name: /Carrinho/ }));
    expect(onStepChange).toHaveBeenLastCalledWith("cart");

    await userEvent.click(screen.getByRole("button", { name: /Pagamento/ }));
    expect(onStepChange).toHaveBeenLastCalledWith("payment");
  });

  it("com clickable, clicar na etapa atual não chama onStepChange", async () => {
    const onStepChange = vi.fn();
    render(<Stepper steps={steps} current="shipping" clickable onStepChange={onStepChange} />);

    await userEvent.click(screen.getByRole("button", { name: /Entrega/ }));
    expect(onStepChange).not.toHaveBeenCalled();
  });

  it("sem clickable, nenhum passo é botão", () => {
    render(<Stepper steps={steps} current="shipping" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("sem clickable, a faixa que estoura recebe o Tab para rolar pelo teclado; a que cabe, não", async () => {
    const user = userEvent.setup();
    HTMLElement.prototype.scrollBy = vi.fn();
    stubStepperLayout({ scrollWidth: 1000 });
    const { unmount } = render(<Stepper steps={invoiceSteps} current="items" />);

    await user.tab();
    // A faixa é quem rola: o pai direto da lista das etapas. O foco cai numa
    // região com nome, não num genérico mudo.
    const strip = screen.getByRole("region", { name: "Etapas" });
    expect(strip).toHaveFocus();
    expect(strip).toContainElement(screen.getByRole("list"));
    unmount();

    stubStepperLayout({ scrollWidth: VIEW_WIDTH });
    render(<Stepper steps={invoiceSteps} current="items" />);
    await user.tab();
    expect(document.body).toHaveFocus();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("com a linha rolando, traz a etapa atual escondida para a vista já ao montar e a cada troca", () => {
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    stubStepperLayout({ scrollWidth: 1000 });

    const { rerender } = render(<Stepper steps={invoiceSteps} current="send" />);
    // "Envio" termina em 828px; a vista acaba em 400px menos os 24px da ponta esmaecida.
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 828 - (VIEW_WIDTH - 24) });

    rerender(<Stepper steps={invoiceSteps} current="paid" />);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 948 - (VIEW_WIDTH - 24) });
  });

  it("não rola quando a etapa atual já está à vista ou quando tudo cabe", () => {
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    stubStepperLayout({ scrollWidth: 1000 });
    const { unmount } = render(<Stepper steps={invoiceSteps} current="items" />);
    unmount();

    stubStepperLayout({ scrollWidth: VIEW_WIDTH });
    render(<Stepper steps={invoiceSteps} current="paid" />);

    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("depois de montar, só volta a revelar a etapa atual quando a largura muda", () => {
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    stubStepperLayout({ scrollWidth: 1000 });
    const resize = stubResizeObserver();
    render(<Stepper steps={invoiceSteps} current="send" />);
    resize({ width: VIEW_WIDTH, height: 40 });
    scrollBy.mockClear();

    // Só a altura mudou (ou nada): a rolagem feita à mão fica onde está.
    resize({ width: VIEW_WIDTH, height: 80 });
    expect(scrollBy).not.toHaveBeenCalled();

    // A faixa estreitou: a etapa atual volta para a vista.
    resize({ width: VIEW_WIDTH - 100, height: 80 });
    expect(scrollBy).toHaveBeenCalledTimes(1);
  });
});

const flaggedSteps = [
  { id: "a", title: "Carrinho" },
  { id: "b", title: "Entrega", error: true },
  { id: "c", title: "Pagamento", disabled: true },
  { id: "d", title: "Revisão" },
];

describe("Stepper erro, desabilitada e opcional", () => {
  it("stepStatuses: erro e desabilitada vencem a posição; atual desabilitada falha", () => {
    expect(stepStatuses(flaggedSteps, "d")).toEqual(["done", "error", "disabled", "current"]);
    expect(() => stepStatuses(flaggedSteps, "c")).toThrow("está desabilitada");
  });

  it("clickable: a etapa desabilitada é botão inerte e a concluída chama com o id", async () => {
    const onStepChange = vi.fn();
    render(<Stepper steps={flaggedSteps} current="d" clickable onStepChange={onStepChange} />);

    const disabled = screen.getByRole("button", { name: /Pagamento/ });
    expect(disabled).toBeDisabled();
    await userEvent.click(disabled);
    expect(onStepChange).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: /Carrinho/ }));
    expect(onStepChange).toHaveBeenCalledWith("a");
  });

  it("clickable: etapa com erro e desabilitada ao mesmo tempo não é clicável", async () => {
    const onStepChange = vi.fn();
    render(
      <Stepper
        steps={[
          { id: "a", title: "Carrinho" },
          { id: "b", title: "Entrega", error: true, disabled: true },
          { id: "c", title: "Revisão" },
        ]}
        current="c"
        clickable
        onStepChange={onStepChange}
      />,
    );
    const button = screen.getByRole("button", { name: /Entrega/ });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onStepChange).not.toHaveBeenCalled();
  });

  it("anuncia o erro e a indisponibilidade no nome do item", () => {
    render(<Stepper steps={flaggedSteps} current="d" />);
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveTextContent("Entrega (com erro)");
    expect(items[2]).toHaveTextContent("Pagamento (indisponível)");
  });

  it("etapa com erro e desabilitada anuncia os dois estados", () => {
    render(
      <Stepper
        steps={[
          { id: "a", title: "Carrinho" },
          { id: "b", title: "Entrega", error: true, disabled: true },
          { id: "c", title: "Revisão" },
        ]}
        current="c"
      />,
    );
    expect(screen.getAllByRole("listitem")[1]).toHaveTextContent("(com erro, indisponível)");
  });

  it("slots.content que troca tudo mantém o estado para o leitor de tela", () => {
    render(<Stepper steps={flaggedSteps} current="d" slots={{ content: () => <b>Etapa</b> }} />);
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveTextContent("(com erro)");
    expect(items[2]).toHaveTextContent("(indisponível)");
  });

  it("optional mostra Opcional sob o título", () => {
    render(
      <Stepper
        steps={[
          { id: "a", title: "Carrinho" },
          { id: "b", title: "Cupom", optional: true },
        ]}
        current="a"
      />,
    );
    expect(screen.getByText("Opcional")).toBeInTheDocument();
  });

  it("content da etapa aparece sob o título", () => {
    render(
      <Stepper
        steps={[{ id: "a", title: "Entrega", content: <em>Rua das Flores, 10</em> }]}
        current="a"
      />,
    );
    expect(screen.getByText("Rua das Flores, 10")).toBeInTheDocument();
  });

  it("slots.indicator em função recebe índice, estado e etapa", () => {
    const indicator = vi.fn(() => <b>ind</b>);
    render(<Stepper steps={flaggedSteps} current="d" slots={{ indicator }} />);
    expect(indicator).toHaveBeenCalledWith(
      { index: 1, status: "error", step: flaggedSteps[1] },
      expect.any(Function),
    );
    expect(screen.getAllByText("ind")).toHaveLength(flaggedSteps.length);
  });

  it("slots.content com renderDefault envolve o padrão e o título continua no item", () => {
    render(
      <Stepper
        steps={flaggedSteps}
        current="d"
        slots={{
          content: (_vars, renderDefault) => <div data-testid="wrap">{renderDefault()}</div>,
        }}
      />,
    );
    const wraps = screen.getAllByTestId("wrap");
    expect(wraps).toHaveLength(flaggedSteps.length);
    expect(wraps[1]).toHaveTextContent("Entrega");
  });

  it("a raiz repassa props nativas", () => {
    render(<Stepper steps={steps} current="cart" data-testid="root" id="fluxo" />);
    expect(screen.getByTestId("root")).toHaveAttribute("id", "fluxo");
  });
});

describe("Stepper classNames", () => {
  it("classNames.indicator e label chegam nas partes e a dos padrões soma na descrição", () => {
    render(
      <KitDefaults
        value={{ Stepper: { classNames: { description: "custom-description-defaults" } } }}
      >
        <Stepper
          steps={[
            { id: "cart", title: "Carrinho", description: "Itens escolhidos" },
            { id: "shipping", title: "Entrega" },
          ]}
          current="cart"
          className="custom-root"
          classNames={{ indicator: "custom-indicator", label: "custom-label", step: "custom-step" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByText("1")).toHaveClass("custom-indicator");
    expect(screen.getByText("2")).toHaveClass("custom-indicator");
    expect(screen.getByText("Carrinho")).toHaveClass("custom-label");
    expect(screen.getByText("Itens escolhidos")).toHaveClass("custom-description-defaults");
    expect(screen.getByText("Carrinho").closest("li")).toHaveClass("custom-step");
    expect(screen.getByRole("list").closest("[data-slot=stepper]")).toHaveClass("custom-root");
  });
});
