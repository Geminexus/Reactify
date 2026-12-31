import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { ImageCompare, type ImageCompareProps } from "./image-compare";

const before = { src: "/fotos/vitrine-antes.jpg", alt: "Vitrine antes da reforma" };
const after = { src: "/fotos/vitrine-depois.jpg", alt: "Vitrine depois da reforma" };

function Compare(props: Partial<ImageCompareProps>) {
  return <ImageCompare before={before} after={after} {...props} />;
}

const slider = () => screen.getByRole("slider", { name: "Comparar antes e depois" });
const root = (container: HTMLElement) =>
  container.querySelector('[data-slot="image-compare"]') as HTMLElement;

// O jsdom não tem `PointerEvent` nem layout: o evento de mouse leva o tipo e o
// id do ponteiro, e a caixa tem 400 por 200.
function pointer(
  target: Element,
  type: string,
  init: { clientX?: number; clientY?: number; pointerType?: string },
) {
  const { pointerType = "mouse", ...coords } = init;
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...coords });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  Object.defineProperty(event, "pointerId", { value: 1 });
  fireEvent(target, event);
}

function withBox(element: HTMLElement) {
  element.getBoundingClientRect = () =>
    ({ left: 100, top: 50, width: 400, height: 200, right: 500, bottom: 250 }) as DOMRect;
  return element;
}

afterEach(() => vi.restoreAllMocks());

describe("ImageCompare", () => {
  it("as duas imagens têm nome, e a alça é um slider no meio, com a posição em palavras", () => {
    const { container } = render(<Compare />);
    expect(screen.getByRole("img", { name: "Vitrine antes da reforma" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Vitrine depois da reforma" })).toBeInTheDocument();
    expect(slider()).toHaveAttribute("aria-valuenow", "50");
    expect(slider()).toHaveAttribute("aria-valuetext", "50% de antes, 50% de depois");
    expect(slider()).toHaveAttribute("aria-orientation", "horizontal");
    expect(root(container).style.getPropertyValue("--image-compare-position")).toBe("50%");
    expect(screen.getByText("Antes")).toBeInTheDocument();
    expect(screen.getByText("Depois")).toBeInTheDocument();
  });

  it("as setas andam de 1 em 1; Shift, PageUp e PageDown, de 10 em 10; Home e End vão às pontas", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Compare onValueChange={onValueChange} />);
    await user.tab();
    expect(slider()).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(slider()).toHaveAttribute("aria-valuenow", "51");
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(slider()).toHaveAttribute("aria-valuenow", "49");
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(slider()).toHaveAttribute("aria-valuenow", "59");
    await user.keyboard("{PageDown}");
    expect(slider()).toHaveAttribute("aria-valuenow", "49");
    await user.keyboard("{PageUp}");
    expect(slider()).toHaveAttribute("aria-valuenow", "59");
    await user.keyboard("{Home}");
    expect(slider()).toHaveAttribute("aria-valuenow", "0");
    // Na ponta, a seta não passa dela.
    await user.keyboard("{ArrowLeft}");
    expect(slider()).toHaveAttribute("aria-valuenow", "0");
    await user.keyboard("{End}");
    expect(slider()).toHaveAttribute("aria-valuenow", "100");
    expect(onValueChange).toHaveBeenLastCalledWith(100);
  });

  it("da direita para a esquerda, a seta leva a divisa: a esquerda aumenta", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Compare />
      </div>,
    );
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(slider()).toHaveAttribute("aria-valuenow", "51");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(slider()).toHaveAttribute("aria-valuenow", "49");
  });

  it("na vertical, a seta de baixo desce a divisa", async () => {
    const user = userEvent.setup();
    render(<Compare orientation="vertical" />);
    expect(slider()).toHaveAttribute("aria-orientation", "vertical");
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(slider()).toHaveAttribute("aria-valuenow", "51");
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(slider()).toHaveAttribute("aria-valuenow", "49");
  });

  it("o clique em qualquer ponto leva a divisa até ele, e o arrasto a carrega", () => {
    const { container } = render(<Compare />);
    const box = withBox(root(container));
    // 100 de 400: um quarto da caixa.
    pointer(box, "pointerdown", { clientX: 200 });
    expect(slider()).toHaveAttribute("aria-valuenow", "25");
    expect(slider()).toHaveFocus();
    expect(box).not.toHaveAttribute("data-dragging");
    pointer(box, "pointermove", { clientX: 400 });
    expect(slider()).toHaveAttribute("aria-valuenow", "75");
    expect(box).toHaveAttribute("data-dragging");
    // Fora da caixa, a divisa para na ponta.
    pointer(box, "pointermove", { clientX: 900 });
    expect(slider()).toHaveAttribute("aria-valuenow", "100");
    pointer(box, "pointerup", { clientX: 900 });
    expect(box).not.toHaveAttribute("data-dragging");
  });

  it("da direita para a esquerda, o ponteiro mede a partir da direita", () => {
    const { container } = render(
      <div dir="rtl">
        <Compare />
      </div>,
    );
    const box = withBox(root(container));
    pointer(box, "pointerdown", { clientX: 200 });
    expect(slider()).toHaveAttribute("aria-valuenow", "75");
  });

  it("no toque, o dedo que só pousa não desloca a divisa; o toque seco a leva ao ponto", () => {
    const { container } = render(<Compare />);
    const box = withBox(root(container));
    pointer(box, "pointerdown", { clientX: 200, pointerType: "touch" });
    // Pousou: pode ser o começo de uma rolagem da página.
    expect(slider()).toHaveAttribute("aria-valuenow", "50");
    pointer(box, "pointerup", { clientX: 200, pointerType: "touch" });
    expect(slider()).toHaveAttribute("aria-valuenow", "25");
  });

  it("no toque, o dedo que cruza a divisa (para rolar a página) não a move; o que anda no sentido dela, sim", () => {
    const { container } = render(<Compare />);
    const box = withBox(root(container));
    pointer(box, "pointerdown", { clientX: 200, clientY: 150, pointerType: "touch" });
    // Para cima: é rolagem da página, que o navegador assume e cancela o gesto.
    pointer(box, "pointermove", { clientX: 201, clientY: 120, pointerType: "touch" });
    expect(slider()).toHaveAttribute("aria-valuenow", "50");
    expect(box).not.toHaveAttribute("data-dragging");
    pointer(box, "pointercancel", { pointerType: "touch" });
    // De lado: a divisa parte e segue o dedo.
    pointer(box, "pointerdown", { clientX: 200, clientY: 150, pointerType: "touch" });
    pointer(box, "pointermove", { clientX: 260, clientY: 154, pointerType: "touch" });
    expect(slider()).toHaveAttribute("aria-valuenow", "40");
    expect(box).toHaveAttribute("data-dragging");
    pointer(box, "pointerup", { clientX: 260, clientY: 154, pointerType: "touch" });
    expect(box).not.toHaveAttribute("data-dragging");
  });

  it("controlada, a posição é a do `value`, e a mudança só é pedida", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(<Compare value={30} onValueChange={onValueChange} />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith(31);
    expect(slider()).toHaveAttribute("aria-valuenow", "30");
    rerender(<Compare value={31} onValueChange={onValueChange} />);
    expect(slider()).toHaveAttribute("aria-valuenow", "31");
  });

  it("o conteúdo de fora controla a divisa sem estado próprio da peça", async () => {
    const user = userEvent.setup();
    function Panel() {
      const [value, setValue] = useState(50);
      return (
        <>
          <button type="button" onClick={() => setValue(100)}>
            Ver só o antes
          </button>
          <Compare value={value} onValueChange={setValue} />
        </>
      );
    }
    render(<Panel />);
    await user.click(screen.getByRole("button", { name: "Ver só o antes" }));
    expect(slider()).toHaveAttribute("aria-valuetext", "100% de antes, 0% de depois");
  });

  it("presa, não anda pelo teclado nem pelo ponteiro e sai do Tab", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<Compare disabled onValueChange={onValueChange} />);
    const box = withBox(root(container));
    expect(box).toHaveAttribute("data-disabled");
    expect(slider()).toHaveAttribute("aria-disabled", "true");
    await user.tab();
    expect(slider()).not.toHaveFocus();
    pointer(box, "pointerdown", { clientX: 200 });
    fireEvent.keyDown(slider(), { key: "ArrowRight" });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("os rótulos e o nome da alça seguem o idioma, e `null` tira o rótulo", () => {
    render(
      <KitProvider locale="en-US" toaster={false}>
        <Compare afterLabel={null} beforeLabel="Original" />
      </KitProvider>,
    );
    expect(screen.getByRole("slider", { name: "Compare before and after" })).toHaveAttribute(
      "aria-valuetext",
      "50% before, 50% after",
    );
    expect(screen.getByText("Original")).toBeInTheDocument();
    expect(screen.queryByText("After")).not.toBeInTheDocument();
  });

  it("aceita qualquer conteúdo em cada lado", () => {
    render(<ImageCompare before={<p>Preço antigo</p>} after={<p>Preço novo</p>} />);
    expect(screen.getByText("Preço antigo")).toBeInTheDocument();
    expect(screen.getByText("Preço novo")).toBeInTheDocument();
  });

  it("imagem sem `alt` e posição fora da faixa avisam em dev como corrigir", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ImageCompare before={{ src: "/fotos/a.jpg" } as never} after={after} defaultValue={140} />,
    );
    expect(spy).toHaveBeenCalledWith(expect.stringContaining("`before.alt` é obrigatório"));
    expect(spy).toHaveBeenCalledWith(expect.stringContaining("de 0 a 100; chegou 140"));
    // Fora da faixa, a divisa fica na ponta.
    expect(slider()).toHaveAttribute("aria-valuenow", "100");
  });
});
