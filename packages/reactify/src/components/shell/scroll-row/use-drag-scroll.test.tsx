import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { useDragScroll } from "./use-drag-scroll";

const onOpen = vi.fn();

function Viewport({ overflowX = "auto" }: { overflowX?: "auto" | "hidden" }) {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const dragging = useDragScroll(element);
  return (
    <div
      ref={setElement}
      data-testid="viewport"
      data-dragging={dragging || undefined}
      style={{ overflowX }}
    >
      <a href="#pedido" onClick={onOpen}>
        Pedido 1042
      </a>
    </div>
  );
}

// O jsdom não tem `PointerEvent`: o evento de mouse leva o `pointerType` e o `pointerId`.
function pointer(target: Element, type: string, init: { clientX: number; button?: number }) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, ...init });
  Object.defineProperty(event, "pointerType", { value: "mouse" });
  Object.defineProperty(event, "pointerId", { value: 1 });
  fireEvent(target, event);
}

let setScrollLeft: ReturnType<typeof vi.fn<(value: number) => void>>;

beforeEach(() => {
  onOpen.mockClear();
  setScrollLeft = vi.fn<(value: number) => void>();
  vi.spyOn(Element.prototype, "scrollLeft", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "scrollLeft", "set").mockImplementation(setScrollLeft);
});

afterEach(() => vi.restoreAllMocks());

describe("useDragScroll", () => {
  it("abaixo de 6px é clique: não rola e o link recebe o clique", () => {
    render(<Viewport />);
    const link = screen.getByRole("link", { name: "Pedido 1042" });
    pointer(link, "pointerdown", { clientX: 200 });
    pointer(link, "pointermove", { clientX: 205 });
    pointer(link, "pointerup", { clientX: 205 });
    fireEvent.click(link);
    expect(setScrollLeft).not.toHaveBeenCalled();
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("depois do limiar rola com o mouse, marca o arraste e engole o clique ao soltar", () => {
    render(<Viewport />);
    const viewport = screen.getByTestId("viewport");
    const link = screen.getByRole("link", { name: "Pedido 1042" });
    pointer(link, "pointerdown", { clientX: 200 });
    pointer(link, "pointermove", { clientX: 150 });
    expect(setScrollLeft).toHaveBeenLastCalledWith(150);
    expect(viewport).toHaveAttribute("data-dragging");
    pointer(link, "pointerup", { clientX: 150 });
    expect(viewport).not.toHaveAttribute("data-dragging");
    fireEvent.click(link);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("com overflow-x hidden (gesto desligado), não arrasta", () => {
    render(<Viewport overflowX="hidden" />);
    const link = screen.getByRole("link", { name: "Pedido 1042" });
    pointer(link, "pointerdown", { clientX: 200 });
    pointer(link, "pointermove", { clientX: 100 });
    expect(setScrollLeft).not.toHaveBeenCalled();
  });

  it("botão que não é o principal não arrasta", () => {
    render(<Viewport />);
    const link = screen.getByRole("link", { name: "Pedido 1042" });
    pointer(link, "pointerdown", { clientX: 200, button: 2 });
    pointer(link, "pointermove", { clientX: 100 });
    expect(setScrollLeft).not.toHaveBeenCalled();
  });
});
