import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Stepper, stepStatuses, type StepConfig } from "./stepper";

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

// O original, guardado antes de qualquer dublê: o teste que chama o
// `stubStepperLayout` duas vezes não embrulha o dublê no dublê.
const realGetComputedStyle = window.getComputedStyle;

/**
 * O jsdom não faz layout: a largura da faixa, a do conteúdo e a posição de
 * cada etapa entram por dublê. A faixa vai de 0 a 400px; a etapa de índice i
 * vai de `8 + 120i` a `108 + 120i`. A folga da ponta esmaecida é o
 * `scroll-padding-inline` da faixa (`--scroll-fade-size`, 24px), que o jsdom
 * não calcula: entra pelo `getComputedStyle`.
 */
function stubStepperLayout({ scrollWidth }: { scrollWidth: number }) {
  vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
    const style = realGetComputedStyle(element, pseudo);
    return new Proxy(style, {
      get: (target, key) =>
        key === "scrollPaddingInlineStart" || key === "scrollPaddingInlineEnd"
          ? "24px"
          : Reflect.get(target, key),
    });
  });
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

    render(<Stepper steps={steps} value="shipping" />);
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Entrega");
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Carrinho (concluída)");
  });

  it("etapa atual desconhecida falha explícito", () => {
    expect(() => stepStatuses(steps, "nada")).toThrow(/nada/);
  });

  it("steps vazio não desenha nada e avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(<Stepper steps={[]} />);

    expect(container).toBeEmptyDOMElement();
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("Stepper: nenhuma etapa habilitada"),
    );
  });

  it("todas as etapas desabilitadas não desenha nada e avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <Stepper steps={steps.map((step) => ({ ...step, disabled: true }))} />,
    );

    expect(container).toBeEmptyDOMElement();
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("Stepper: nenhuma etapa habilitada"),
    );
  });

  it("defaultValue inexistente cai na primeira etapa habilitada e avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Stepper steps={steps} defaultValue="devolucao" />);

    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Carrinho");
    expect(error).toHaveBeenCalledWith(expect.stringContaining('"devolucao" não existe'));
  });

  it("etapa atual removida (não controlado) cai na primeira habilitada, sem lançar", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<Stepper steps={steps} defaultValue="payment" />);

    rerender(<Stepper steps={steps.filter((step) => step.id !== "payment")} />);

    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Carrinho");
  });

  it("value controlado desabilitado avisa e cai na primeira habilitada, sem lançar", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Stepper
        steps={[{ ...steps[0], disabled: true }, steps[1], steps[2]]}
        value="cart"
        onValueChange={() => {}}
      />,
    );

    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Entrega");
    expect(error).toHaveBeenCalledWith(expect.stringContaining('"cart" está desabilitada'));
  });

  it("com clickable, clicar num passo anterior ou posterior chama onValueChange com o id dele", async () => {
    const onValueChange = vi.fn();
    render(<Stepper steps={steps} value="shipping" clickable onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("button", { name: /Carrinho/ }));
    expect(onValueChange).toHaveBeenLastCalledWith("cart");

    await userEvent.click(screen.getByRole("button", { name: /Pagamento/ }));
    expect(onValueChange).toHaveBeenLastCalledWith("payment");
  });

  it("com clickable, clicar na etapa desenhada no lugar de um valor inválido não chama onValueChange", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const onValueChange = vi.fn();
    render(<Stepper steps={steps} value="estorno" clickable onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("button", { name: /Carrinho/ }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("não controlado montado sem etapas não avisa de etapa atual vazia quando elas chegam", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<Stepper steps={[]} />);

    rerender(<Stepper steps={steps} />);

    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("Carrinho");
    expect(error).not.toHaveBeenCalledWith(expect.stringContaining('atual "" não existe'));
  });

  it("com clickable, clicar na etapa atual não chama onValueChange", async () => {
    const onValueChange = vi.fn();
    render(<Stepper steps={steps} value="shipping" clickable onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("button", { name: /Entrega/ }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("sem clickable, nenhum passo é botão", () => {
    render(<Stepper steps={steps} value="shipping" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("sem clickable, a faixa que estoura recebe o Tab para rolar pelo teclado; a que cabe, não", async () => {
    const user = userEvent.setup();
    HTMLElement.prototype.scrollBy = vi.fn();
    stubStepperLayout({ scrollWidth: 1000 });
    const { unmount } = render(<Stepper steps={invoiceSteps} value="items" />);

    await user.tab();
    // A faixa é quem rola: o pai direto da lista das etapas. O foco cai numa
    // região com nome, não num genérico mudo.
    const strip = screen.getByRole("region", { name: "Etapas" });
    expect(strip).toHaveFocus();
    expect(strip).toContainElement(screen.getByRole("list"));
    unmount();

    stubStepperLayout({ scrollWidth: VIEW_WIDTH });
    render(<Stepper steps={invoiceSteps} value="items" />);
    await user.tab();
    expect(document.body).toHaveFocus();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("com a linha rolando, traz a etapa atual escondida para a vista já ao montar e a cada troca", () => {
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    stubStepperLayout({ scrollWidth: 1000 });

    const { rerender } = render(<Stepper steps={invoiceSteps} value="send" />);
    // "Envio" termina em 828px; a vista acaba em 400px menos os 24px da ponta esmaecida.
    // Na montagem, sem animar; a troca depois segue a rolagem do CSS (suave).
    expect(scrollBy).toHaveBeenLastCalledWith({
      left: 828 - (VIEW_WIDTH - 24),
      behavior: "instant",
    });

    rerender(<Stepper steps={invoiceSteps} value="paid" />);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 948 - (VIEW_WIDTH - 24) });
  });

  it("não rola quando a etapa atual já está à vista ou quando tudo cabe", () => {
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    stubStepperLayout({ scrollWidth: 1000 });
    const { unmount } = render(<Stepper steps={invoiceSteps} value="items" />);
    unmount();

    stubStepperLayout({ scrollWidth: VIEW_WIDTH });
    render(<Stepper steps={invoiceSteps} value="paid" />);

    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("depois de montar, só volta a revelar a etapa atual quando a largura muda", () => {
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    stubStepperLayout({ scrollWidth: 1000 });
    const resize = stubResizeObserver();
    render(<Stepper steps={invoiceSteps} value="send" />);
    resize({ width: VIEW_WIDTH, height: 40 });
    scrollBy.mockClear();

    // Só a altura mudou (ou nada): a rolagem feita à mão fica onde está.
    resize({ width: VIEW_WIDTH, height: 80 });
    expect(scrollBy).not.toHaveBeenCalled();

    // A faixa estreitou: a etapa atual volta para a vista.
    resize({ width: VIEW_WIDTH - 100, height: 80 });
    expect(scrollBy).toHaveBeenCalledTimes(1);
  });

  it("horizontal que não cabe leva data-overflow=collapsed e data-layout=compact", () => {
    HTMLElement.prototype.scrollBy = vi.fn();
    stubStepperLayout({ scrollWidth: 1000 });
    const resize = stubResizeObserver();
    const { container } = render(<Stepper steps={invoiceSteps} value="items" />);
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-overflow", "none");
    expect(root).toHaveAttribute("data-layout", "horizontal");

    resize({ width: VIEW_WIDTH, height: 40 });

    expect(root).toHaveAttribute("data-overflow", "collapsed");
    expect(root).toHaveAttribute("data-layout", "compact");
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
    const onValueChange = vi.fn();
    render(<Stepper steps={flaggedSteps} value="d" clickable onValueChange={onValueChange} />);

    const disabled = screen.getByRole("button", { name: /Pagamento/ });
    expect(disabled).toBeDisabled();
    await userEvent.click(disabled);
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: /Carrinho/ }));
    expect(onValueChange).toHaveBeenCalledWith("a");
  });

  it("disabled com motivo: segue focável, é descrita pelo motivo e o clique não troca", async () => {
    const onValueChange = vi.fn();
    render(
      <Stepper
        steps={[
          { id: "a", title: "Carrinho" },
          { id: "b", title: "Pagamento", disabled: "Disponível após o endereço" },
          { id: "c", title: "Revisão" },
        ]}
        value="a"
        clickable
        onValueChange={onValueChange}
      />,
    );

    const payment = screen.getByRole("button", { name: /Pagamento/ });
    expect(payment).toBeEnabled();
    expect(payment).toHaveAccessibleDescription("Indisponível: Disponível após o endereço");
    await userEvent.tab();
    await userEvent.tab();
    expect(payment).toHaveFocus();
    await userEvent.click(payment);
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("clickable: etapa com erro e desabilitada ao mesmo tempo não é clicável", async () => {
    const onValueChange = vi.fn();
    render(
      <Stepper
        steps={[
          { id: "a", title: "Carrinho" },
          { id: "b", title: "Entrega", error: true, disabled: true },
          { id: "c", title: "Revisão" },
        ]}
        value="c"
        clickable
        onValueChange={onValueChange}
      />,
    );
    const button = screen.getByRole("button", { name: /Entrega/ });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("anuncia o erro e a indisponibilidade no nome do item", () => {
    render(<Stepper steps={flaggedSteps} value="d" />);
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
        value="c"
      />,
    );
    expect(screen.getAllByRole("listitem")[1]).toHaveTextContent("(com erro, indisponível)");
  });

  it("slots.content que troca tudo mantém o estado para o leitor de tela", () => {
    render(<Stepper steps={flaggedSteps} value="d" slots={{ content: () => <b>Etapa</b> }} />);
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
        value="a"
      />,
    );
    expect(screen.getByText("Opcional")).toBeInTheDocument();
  });

  it("content da etapa aparece sob o título", () => {
    render(
      <Stepper
        steps={[{ id: "a", title: "Entrega", content: <em>Rua das Flores, 10</em> }]}
        value="a"
      />,
    );
    expect(screen.getByText("Rua das Flores, 10")).toBeInTheDocument();
  });

  it("slots.indicator em função recebe índice, estado e etapa", () => {
    const indicator = vi.fn(() => <b>ind</b>);
    render(<Stepper steps={flaggedSteps} value="d" slots={{ indicator }} />);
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
        value="d"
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
    render(<Stepper steps={steps} value="cart" data-testid="root" id="fluxo" />);
    expect(screen.getByTestId("root")).toHaveAttribute("id", "fluxo");
  });
});

const wizard: StepConfig[] = [
  { id: "cart", title: "Carrinho", panel: <p>Itens do carrinho</p> },
  { id: "gift", title: "Embrulho", disabled: true, panel: <p>Papel de presente</p> },
  { id: "shipping", title: "Entrega", panel: <p>Endereço de entrega</p> },
  { id: "payment", title: "Pagamento", panel: <p>Cartão ou Pix</p> },
];

const notesWizard: StepConfig[] = [
  {
    id: "notes",
    title: "Observações",
    panel: (
      <label>
        Observação
        <input type="text" />
      </label>
    ),
  },
  { id: "review", title: "Revisão", panel: <p>Revise o pedido</p> },
];

describe("Stepper assistente", () => {
  it("Continuar avança e Voltar volta sem estado no app", async () => {
    const user = userEvent.setup();
    render(<Stepper steps={wizard} onFinish={vi.fn()} />);

    // Na montagem, o foco fica onde está e não há Voltar na primeira etapa.
    expect(screen.getByRole("region", { name: "Carrinho" })).toHaveTextContent("Itens do carrinho");
    expect(screen.getByRole("region", { name: "Carrinho" })).not.toHaveFocus();
    expect(screen.queryByRole("button", { name: "Voltar" })).not.toBeInTheDocument();

    // Continuar pula a etapa desabilitada e leva o foco ao painel novo.
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    const shipping = screen.getByRole("region", { name: "Entrega" });
    expect(shipping).toHaveTextContent("Endereço de entrega");
    expect(shipping).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.getByRole("region", { name: "Carrinho" })).toHaveFocus();
  });

  it("controlado, Continuar pede a próxima etapa por onValueChange", async () => {
    const onValueChange = vi.fn();
    render(
      <Stepper steps={wizard} value="cart" onValueChange={onValueChange} onFinish={vi.fn()} />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onValueChange).toHaveBeenCalledWith("shipping");
    // Quem controla não aceitou: a etapa continua a mesma.
    expect(screen.getByRole("region", { name: "Carrinho" })).toBeInTheDocument();
  });

  it("canAdvance recusando segura a etapa e mostra carregando", async () => {
    const user = userEvent.setup();
    let answer!: (ok: boolean) => void;
    const canAdvance = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          answer = resolve;
        }),
    );
    render(<Stepper steps={wizard} canAdvance={canAdvance} onFinish={vi.fn()} />);

    const next = screen.getByRole("button", { name: "Continuar" });
    await user.click(next);
    expect(next).toHaveAttribute("aria-busy", "true");
    // Outro clique enquanto valida não empilha uma segunda validação.
    await user.click(next);
    expect(canAdvance).toHaveBeenCalledTimes(1);
    expect(canAdvance).toHaveBeenCalledWith("cart");

    await act(async () => answer(false));
    expect(next).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("region", { name: "Carrinho" })).toBeInTheDocument();
  });

  it("done mantém o ✓ ao voltar por clique", async () => {
    const done = [
      { id: "cart", title: "Carrinho", done: true },
      { id: "shipping", title: "Entrega", done: true },
      { id: "payment", title: "Pagamento" },
    ];
    expect(stepStatuses(done, "cart")).toEqual(["current", "done", "upcoming"]);

    render(<Stepper steps={done} defaultValue="payment" clickable />);
    await userEvent.click(screen.getByRole("button", { name: /Carrinho/ }));

    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveAttribute("aria-current", "step");
    expect(items[1]).toHaveTextContent("Entrega (concluída)");
  });

  it("clickable visited só deixa clicar nas etapas concluídas e na atual", async () => {
    render(
      <Stepper
        steps={[
          { id: "cart", title: "Carrinho" },
          { id: "shipping", title: "Entrega" },
          { id: "payment", title: "Pagamento" },
          { id: "confirm", title: "Confirmação", done: true },
          { id: "review", title: "Revisão", clickable: true },
        ]}
        defaultValue="shipping"
        clickable="visited"
      />,
    );

    expect(screen.getByRole("button", { name: /Carrinho/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Entrega/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Pagamento/ })).not.toBeInTheDocument();
    // `done` conta como concluída; `clickable` da etapa vence o do Stepper.
    expect(screen.getByRole("button", { name: /Confirmação/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Revisão/ })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Carrinho/ }));
    expect(screen.getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "step");
  });

  it("Concluir chama onFinish e mostra carregando até resolver", async () => {
    const user = userEvent.setup();
    let settle!: () => void;
    const onFinish = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          settle = resolve;
        }),
    );
    render(<Stepper steps={wizard} defaultValue="payment" onFinish={onFinish} />);

    expect(screen.queryByRole("button", { name: "Continuar" })).not.toBeInTheDocument();
    const finish = screen.getByRole("button", { name: "Concluir" });
    await user.click(finish);
    await user.click(finish);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(finish).toHaveAttribute("aria-busy", "true");

    await act(async () => settle());
    expect(finish).not.toHaveAttribute("aria-busy");
  });

  it("onFinish que rejeita devolve o botão ao normal e registra o erro em dev", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const failure = new Error("Pedido recusado");
    const onFinish = vi.fn(() => Promise.reject(failure));
    render(<Stepper steps={wizard} defaultValue="payment" onFinish={onFinish} />);

    const finish = screen.getByRole("button", { name: "Concluir" });
    await userEvent.click(finish);

    await vi.waitFor(() => expect(finish).not.toHaveAttribute("aria-busy"));
    expect(error).toHaveBeenCalledWith(failure);
  });

  it("o painel em função recebe next e finish", async () => {
    const onFinish = vi.fn();
    render(
      <Stepper
        actions={false}
        onFinish={onFinish}
        steps={[
          {
            id: "cart",
            title: "Carrinho",
            panel: ({ next, isFirst }) => (
              <button type="button" onClick={next}>
                {isFirst ? "Começar a entrega" : "Ir para a entrega"}
              </button>
            ),
          },
          {
            id: "shipping",
            title: "Entrega",
            panel: ({ finish, isLast }) => (
              <button type="button" onClick={finish}>
                {isLast ? "Fechar o pedido" : "Seguir"}
              </button>
            ),
          },
        ]}
      />,
    );

    // `actions={false}`: a linha de ações do kit some, o painel conduz.
    expect(screen.queryByRole("button", { name: "Continuar" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Começar a entrega" }));
    await userEvent.click(screen.getByRole("button", { name: "Fechar o pedido" }));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it("value sem onValueChange avisa só quando há o que trocar", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Stepper steps={steps} value="cart" />);
    expect(error).not.toHaveBeenCalled();

    render(<Stepper steps={wizard} value="cart" onFinish={vi.fn()} />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`value` sem `onValueChange`"));
  });

  it("goTo para etapa inexistente ou desabilitada avisa e não troca", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Stepper
        steps={[
          {
            id: "cart",
            title: "Carrinho",
            panel: ({ goTo }) => (
              <button type="button" onClick={() => goTo("gift")}>
                Embrulhar
              </button>
            ),
          },
          { id: "gift", title: "Embrulho", disabled: true },
        ]}
        onFinish={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Embrulhar" }));
    expect(error).toHaveBeenCalledWith(expect.stringContaining('"gift"'));
    expect(screen.getByRole("region", { name: "Carrinho" })).toBeInTheDocument();
  });

  it("o painel já visitado fica montado: o digitado volta com o Voltar", async () => {
    const user = userEvent.setup();
    render(<Stepper steps={notesWizard} onFinish={vi.fn()} />);

    await user.type(screen.getByRole("textbox", { name: "Observação" }), "Deixar na portaria");
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    // O painel escondido sai da árvore acessível: só a etapa atual é região.
    expect(screen.getAllByRole("region")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Voltar" }));

    expect(screen.getByRole("textbox", { name: "Observação" })).toHaveValue("Deixar na portaria");
  });

  it("keepMounted false monta só o painel da etapa atual", async () => {
    const user = userEvent.setup();
    render(<Stepper steps={notesWizard} keepMounted={false} onFinish={vi.fn()} />);

    await user.type(screen.getByRole("textbox", { name: "Observação" }), "Deixar na portaria");
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await user.click(screen.getByRole("button", { name: "Voltar" }));

    expect(screen.getByRole("textbox", { name: "Observação" })).toHaveValue("");
  });

  it("keepMounted true monta desde o início o painel ainda não visitado, escondido", () => {
    render(<Stepper steps={notesWizard} keepMounted onFinish={vi.fn()} />);

    const review = screen.getByText("Revise o pedido").closest("[data-slot=stepper-panel]");
    expect(review).toBeInTheDocument();
    expect(review).not.toBeVisible();
    expect(screen.getAllByRole("region")).toHaveLength(1);
  });

  it("a resposta do canAdvance que chega depois de trocar pelo cabeçalho não age", async () => {
    const user = userEvent.setup();
    let answer!: (ok: boolean) => void;
    const canAdvance = () =>
      new Promise<boolean>((resolve) => {
        answer = resolve;
      });
    render(
      <Stepper
        steps={wizard}
        canAdvance={canAdvance}
        clickable
        defaultValue="shipping"
        onFinish={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await user.click(screen.getByRole("button", { name: /Carrinho/ }));
    await act(async () => answer(true));

    expect(screen.getByRole("region", { name: "Carrinho" })).toBeInTheDocument();
  });

  it("o clique no cabeçalho troca a etapa sem levar o foco ao painel", async () => {
    const user = userEvent.setup();
    render(<Stepper steps={wizard} clickable onFinish={vi.fn()} />);

    const shipping = screen.getByRole("button", { name: /Entrega/ });
    await user.click(shipping);
    expect(screen.getByRole("region", { name: "Entrega" })).toBeInTheDocument();
    expect(shipping).toHaveFocus();
  });

  it("controlado, a troca recusada não deixa o foco armado para o clique seguinte", async () => {
    const user = userEvent.setup();
    function RefusesFirst() {
      const [value, setValue] = useState("cart");
      const refused = useRef(false);
      return (
        <Stepper
          steps={wizard}
          value={value}
          clickable
          onFinish={vi.fn()}
          onValueChange={(id) => {
            // Recusa o primeiro pedido (o Continuar); aceita os seguintes.
            if (!refused.current) refused.current = true;
            else setValue(id);
          }}
        />
      );
    }
    render(<RefusesFirst />);

    await user.click(screen.getByRole("button", { name: "Continuar" }));
    const shipping = screen.getByRole("button", { name: /Entrega/ });
    await user.click(shipping);

    expect(screen.getByRole("region", { name: "Entrega" })).toBeInTheDocument();
    expect(shipping).toHaveFocus();
  });

  it("assistente com a linha de ações e sem onFinish avisa na montagem", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Stepper steps={wizard} />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("sem `onFinish`"));
  });

  it("props do assistente sem panel em etapa nenhuma avisam", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Stepper steps={steps} canAdvance={() => true} nextLabel="Seguir" />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("sem `panel`"));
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
          value="cart"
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

describe("Stepper — slots.step e slotProps do assistente", () => {
  const wizard: StepConfig[] = [
    { id: "cart", title: "Carrinho", description: "Itens do pedido", panel: <p>a</p> },
    { id: "shipping", title: "Entrega", panel: <p>b</p> },
  ];

  it("slots.step troca a etapa inteira e renderDefault devolve a do kit", () => {
    render(
      <Stepper
        steps={wizard}
        defaultValue="cart"
        onFinish={() => undefined}
        slots={{
          step: ({ index, status }, renderDefault) => (
            <span data-testid={`step-${index}`} data-s={status}>
              {renderDefault()}
            </span>
          ),
        }}
      />,
    );

    expect(screen.getByTestId("step-0")).toHaveAttribute("data-s", "current");
    expect(screen.getByTestId("step-1")).toHaveAttribute("data-s", "upcoming");
    expect(screen.getByText("Carrinho")).toBeInTheDocument();
    // Com `renderDefault`, o painel segue nomeado só pelo título.
    expect(screen.getByRole("region", { name: "Carrinho" })).toBeInTheDocument();
  });

  it("slots.step sem renderDefault ainda nomeia o painel e mantém o li e o aria-current", () => {
    render(
      <Stepper
        steps={wizard}
        defaultValue="cart"
        onFinish={() => undefined}
        slots={{ step: ({ step }) => <em>{`Etapa ${step.id}`}</em> }}
      />,
    );

    expect(screen.getByText("Etapa cart").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("region", { name: "Etapa cart" })).toBeInTheDocument();
  });

  it("slotProps.back e next chegam aos botões, inclusive o Concluir", async () => {
    const user = userEvent.setup();
    render(
      <Stepper
        steps={wizard}
        defaultValue="shipping"
        onFinish={() => undefined}
        slotProps={{ back: { className: "meu-voltar" }, next: { className: "meu-seguir" } }}
      />,
    );

    expect(screen.getByRole("button", { name: "Voltar" })).toHaveClass("meu-voltar");
    expect(screen.getByRole("button", { name: "Concluir" })).toHaveClass("meu-seguir");
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.getByRole("button", { name: "Continuar" })).toHaveClass("meu-seguir");
  });

  it("slots.step recebe onSelect só na etapa clicável, e ele troca a etapa", async () => {
    const user = userEvent.setup();
    const seen: Array<boolean> = [];
    render(
      <Stepper
        steps={wizard}
        defaultValue="cart"
        onFinish={() => undefined}
        clickable="visited"
        slots={{
          step: ({ index, onSelect }, renderDefault) => {
            seen[index] = onSelect !== undefined;
            return (
              <>
                {renderDefault()}
                {onSelect && <button onClick={onSelect}>ir {index}</button>}
              </>
            );
          },
        }}
      />,
    );

    expect(seen).toEqual([true, false]);
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(seen).toEqual([true, true]);
    await user.click(screen.getByRole("button", { name: "ir 0" }));
    expect(screen.getByRole("region", { name: "Carrinho" })).toBeVisible();
  });

  it("slotProps.finish vale só no Concluir, vence o next e os botões aceitam ícone", async () => {
    const user = userEvent.setup();
    render(
      <Stepper
        steps={wizard}
        defaultValue="cart"
        onFinish={() => undefined}
        slotProps={{
          next: { className: "meu-seguir", prependIcon: <i data-testid="next-icon" /> },
          back: { appendIcon: <i data-testid="back-icon" /> },
          finish: { className: "meu-concluir" },
        }}
      />,
    );

    const next = screen.getByRole("button", { name: "Continuar" });
    expect(next).toHaveClass("meu-seguir");
    expect(next).not.toHaveClass("meu-concluir");
    expect(screen.getByTestId("next-icon")).toBeInTheDocument();
    await user.click(next);
    const finish = screen.getByRole("button", { name: "Concluir" });
    expect(finish).toHaveClass("meu-seguir", "meu-concluir");
    expect(screen.getByTestId("back-icon")).toBeInTheDocument();
  });

  it("se a faixa passa a estourar depois de montar, a etapa atual entra na vista de uma vez", () => {
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    stubStepperLayout({ scrollWidth: VIEW_WIDTH });
    const resize = stubResizeObserver();
    render(<Stepper steps={invoiceSteps} value="send" />);
    resize({ width: VIEW_WIDTH, height: 40 });
    scrollBy.mockClear();

    stubStepperLayout({ scrollWidth: 1000 });
    resize({ width: VIEW_WIDTH - 50, height: 40 });

    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ behavior: "instant" }));
  });

  it("slots.step que chama o renderDefault duas vezes põe o id do título só na primeira", () => {
    render(
      <Stepper
        steps={wizard}
        defaultValue="cart"
        onFinish={() => undefined}
        slots={{
          step: ({ index }, renderDefault) =>
            index === 0 ? (
              <>
                {renderDefault()}
                {renderDefault()}
              </>
            ) : (
              renderDefault()
            ),
        }}
      />,
    );

    const region = screen.getByRole("region", { name: "Carrinho" });
    const id = region.getAttribute("aria-labelledby")!;
    expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
  });

  it("slots.step condicional: o id fica no título se chamou o padrão e no envoltório se não", () => {
    render(
      <Stepper
        steps={wizard}
        defaultValue="cart"
        onFinish={() => undefined}
        keepMounted
        slots={{
          step: ({ index, step }, renderDefault) =>
            index === 0 ? renderDefault() : <em>{`Outra ${step.id}`}</em>,
        }}
      />,
    );

    const panels = document.querySelectorAll("[data-slot=stepper-panel]");
    const target = (index: number) =>
      document.getElementById(panels[index].getAttribute("aria-labelledby")!);
    expect(target(0)).toHaveTextContent(/^Carrinho$/);
    expect(target(1)).toHaveClass("contents");
  });
});
