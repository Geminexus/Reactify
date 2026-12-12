import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { matchesWidth } from "../../../test/match-media";
import { Dialog, useDialogControls } from "./dialog";

function setViewport(width: number) {
  Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: matchesWidth(query, width),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
}

const PHONE = 390;
const DESKTOP = 1280;
const SHEET = '[data-slot="dialog"][data-swipe-axis]';
const BOX = '[data-slot="dialog"]:not([data-swipe-axis])';

afterEach(() => {
  vi.restoreAllMocks();
});

/** Um conteúdo fundo no diálogo que lê e muda o maximizar pelo hook. */
function ShowMore() {
  const { sheet, maximized, setMaximized } = useDialogControls();
  return (
    <>
      <p>{`sheet: ${String(sheet)}, maximizado: ${String(maximized)}`}</p>
      <button type="button" onClick={() => setMaximized(true)}>
        Ver detalhes do pedido
      </button>
    </>
  );
}

describe("Dialog: maximizar do sheet", () => {
  it("o conteúdo maximiza o sheet pelo useDialogControls", async () => {
    setViewport(PHONE);
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen title="Pedido 1042">
        <ShowMore />
      </Dialog>,
    );

    expect(await screen.findByText("sheet: true, maximizado: false")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ver detalhes do pedido" }));

    expect(screen.getByText("sheet: true, maximizado: true")).toBeInTheDocument();
    expect(document.querySelector(SHEET)).toHaveAttribute("data-maximized");
  });

  it("controlado: o app dita o maximizar, e a alça só avisa onMaximizedChange", async () => {
    setViewport(PHONE);
    const onMaximizedChange = vi.fn();
    render(
      <Dialog
        defaultOpen
        title="Pedido 1042"
        maximized={false}
        onMaximizedChange={onMaximizedChange}
      >
        Itens do pedido
      </Dialog>,
    );

    const handle = await screen.findByRole("button", { name: "Tela inteira" });
    fireEvent.click(handle);

    expect(onMaximizedChange).toHaveBeenCalledWith(true);
    expect(document.querySelector(SHEET)).not.toHaveAttribute("data-maximized");
  });

  it("defaultMaximized abre o sheet já maximizado", async () => {
    setViewport(PHONE);
    render(
      <Dialog defaultOpen defaultMaximized title="Pedido 1042">
        Itens do pedido
      </Dialog>,
    );

    await waitFor(() => expect(document.querySelector(SHEET)).toHaveAttribute("data-maximized"));
  });

  it("na caixa, sheet é false e maximizar não muda nada", async () => {
    setViewport(DESKTOP);
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen title="Pedido 1042">
        <ShowMore />
      </Dialog>,
    );

    expect(await screen.findByText("sheet: false, maximizado: false")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ver detalhes do pedido" }));

    expect(screen.getByText("sheet: false, maximizado: false")).toBeInTheDocument();
    expect(document.querySelector(BOX)).not.toHaveAttribute("data-maximized");
  });

  it("fora de um Dialog, o hook devolve o estado neutro", () => {
    render(<ShowMore />);

    expect(screen.getByText("sheet: false, maximizado: false")).toBeInTheDocument();
  });
});
