import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { RadioGroup, RadioGroupItem } from "../../../primitives/radio-group";
import { Dialog, type DialogProps } from "./dialog";

type HarnessProps = Partial<Omit<DialogProps, "open" | "onOpenChange" | "title">> & {
  onOpenChange?: (open: boolean) => void;
};

/** Diálogo controlado que já nasce aberto; o estado fica visível na tela. */
function Harness({ onOpenChange, ...props }: HarnessProps) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <p>{open ? "estado: aberto" : "estado: fechado"}</p>
      <Dialog
        {...props}
        open={open}
        onOpenChange={(next) => {
          onOpenChange?.(next);
          setOpen(next);
        }}
        title="Editar produto"
        description="Alterações ainda não salvas."
      >
        <input aria-label="Nome" />
      </Dialog>
    </>
  );
}

// Listeners `change` registrados no MediaQueryList simulado: o teste do
// breakpoint os dispara como o navegador faria ao girar a tela.
const changeListeners = new Set<() => void>();

function setViewport(width: number) {
  Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: width < 768,
    addEventListener: (_type: string, listener: () => void) => changeListeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => changeListeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
}

/** Muda a largura e avisa quem escuta o breakpoint, como o navegador. */
function resizeTo(width: number) {
  setViewport(width);
  act(() => changeListeners.forEach((listener) => listener()));
}

/** Arrasta a alça do sheet com o mouse na vertical (negativo sobe, positivo desce). */
function dragHandle(handle: HTMLElement, deltaY: number) {
  fireEvent.pointerDown(handle, { pointerId: 1, pointerType: "mouse", clientY: 400 });
  fireEvent.pointerMove(handle, { pointerId: 1, pointerType: "mouse", clientY: 400 + deltaY });
  fireEvent.pointerUp(handle, { pointerId: 1, pointerType: "mouse", clientY: 400 + deltaY });
}

const DESKTOP = 1280;
const PHONE = 390;

afterEach(() => {
  vi.restoreAllMocks();
  changeListeners.clear();
});

const DISCARD = { name: "Descartar alterações?" };

describe.each([
  ["desktop", DESKTOP],
  ["celular (sheet)", PHONE],
])("Dialog com confirmOnClose no %s", (_name, width) => {
  beforeEach(() => setViewport(width));

  it("Esc abre a confirmação e o diálogo segue aberto", async () => {
    const onOpenChange = vi.fn();
    render(<Harness confirmOnClose onOpenChange={onOpenChange} />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.keyboard("{Escape}");

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("Continuar editando mantém aberto, com o valor, e o foco volta ao diálogo", async () => {
    render(<Harness confirmOnClose />);
    const input = await screen.findByRole("textbox", { name: "Nome" });
    await userEvent.type(input, "Caneca");

    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    await userEvent.click(within(confirmation).getByRole("button", { name: "Continuar editando" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument());
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
    expect(input).toHaveValue("Caneca");
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Editar produto" })).toContainElement(
        document.activeElement as HTMLElement,
      ),
    );
  });

  it("Descartar fecha", async () => {
    render(<Harness confirmOnClose />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    await userEvent.click(within(confirmation).getByRole("button", { name: "Descartar" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("o X (Fechar) também pede confirmação", async () => {
    render(<Harness confirmOnClose />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("a função é lida na hora de fechar: false fecha direto", async () => {
    render(<Harness confirmOnClose={() => false} />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
  });
});

describe("Dialog com confirmOnClose: clique fora (desktop)", () => {
  it("clique no fundo abre a confirmação", async () => {
    setViewport(DESKTOP);
    render(<Harness confirmOnClose />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.click(document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]')!);

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe.each([
  ["desktop", DESKTOP],
  ["celular (sheet)", PHONE],
])("Dialog busy no %s", (_name, width) => {
  beforeEach(() => setViewport(width));

  it("o X fica desabilitado e Esc não fecha nem pergunta", async () => {
    const onOpenChange = vi.fn();
    render(<Harness busy confirmOnClose onOpenChange={onOpenChange} />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    expect(screen.getByRole("button", { name: "Fechar" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe("Dialog com confirmOnClose e persistent (desktop)", () => {
  beforeEach(() => setViewport(DESKTOP));

  it("Esc não fecha nem pergunta (o persistent recusa)", async () => {
    render(<Harness confirmOnClose persistent />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("o X pergunta antes de fechar", async () => {
    render(<Harness confirmOnClose persistent />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
  });
});

describe("Dialog e o breakpoint com o diálogo aberto", () => {
  it.each([
    ["diálogo para sheet", DESKTOP, PHONE, "dialog-content"],
    ["sheet para diálogo", PHONE, DESKTOP, "drawer-popup"],
  ])(
    "cruzar 768px aberto (%s) não desmonta o corpo: o digitado sobrevive",
    async (_n, from, to, slot) => {
      setViewport(from);
      render(<Harness />);
      const input = await screen.findByRole("textbox", { name: "Nome" });
      await userEvent.type(input, "Caneca");

      resizeTo(to);

      expect(screen.getByRole("textbox", { name: "Nome" })).toBe(input);
      expect(input).toHaveValue("Caneca");
      // Segue no modo em que abriu, mesmo depois do corte.
      expect(document.querySelector(`[data-slot="${slot}"]`)).not.toBeNull();
    },
  );

  it("abre já no modo certo: celular abre direto como sheet", async () => {
    setViewport(PHONE);
    render(<Harness />);
    await screen.findByRole("dialog", { name: "Editar produto" });
    expect(document.querySelector('[data-slot="drawer-popup"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="dialog-content"]')).toBeNull();
  });

  it('mobile="dialog" abre o diálogo centrado também no celular', async () => {
    setViewport(PHONE);
    render(<Harness mobile="dialog" />);
    await screen.findByRole("dialog", { name: "Editar produto" });
    expect(document.querySelector('[data-slot="dialog-content"]')).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Tela inteira" })).toBeNull();
  });
});

describe.each([
  ["desktop", DESKTOP],
  ["celular (sheet)", PHONE],
])("Dialog persistent no %s", (_name, width) => {
  beforeEach(() => setViewport(width));

  it("Esc não chama onOpenChange(false) e o diálogo segue aberto", async () => {
    const onOpenChange = vi.fn();
    render(<Harness persistent onOpenChange={onOpenChange} />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.keyboard("{Escape}");

    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("o botão Fechar ainda fecha", async () => {
    render(<Harness persistent />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });
});

describe("Dialog persistent: clique fora (desktop)", () => {
  it("clique no fundo não fecha", async () => {
    setViewport(DESKTOP);
    const onOpenChange = vi.fn();
    render(<Harness persistent onOpenChange={onOpenChange} />);
    await screen.findByRole("dialog", { name: "Editar produto" });

    await userEvent.click(document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]')!);

    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe("Dialog sheet no celular", () => {
  beforeEach(() => setViewport(PHONE));

  it("o botão da alça alterna aria-expanded", async () => {
    render(<Harness />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });
    expect(handle).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(handle);
    expect(handle).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(handle);
    expect(handle).toHaveAttribute("aria-expanded", "false");
  });

  it("abre com o foco no primeiro campo do corpo, não na alça nem no Fechar", async () => {
    render(<Harness />);
    const input = await screen.findByRole("textbox", { name: "Nome" });

    await waitFor(() => expect(input).toHaveFocus());
  });

  it("com um grupo de rádio como primeiro campo, o foco vai ao rádio selecionado", async () => {
    render(
      <Dialog open onOpenChange={() => {}} title="Visibilidade">
        <RadioGroup defaultValue="team" name="visibility">
          <RadioGroupItem value="private" aria-label="Privado" />
          <RadioGroupItem value="team" aria-label="Equipe" />
        </RadioGroup>
      </Dialog>,
    );
    const selected = await screen.findByRole("radio", { name: "Equipe" });

    await waitFor(() => expect(selected).toHaveFocus());
  });

  it("arrastar a alça para cima maximiza", async () => {
    render(<Harness />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });

    dragHandle(handle, -120);

    expect(handle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("maximizado, arrastar a alça para baixo volta ao sheet compacto sem fechar", async () => {
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });
    dragHandle(handle, -120);
    expect(handle).toHaveAttribute("aria-expanded", "true");

    dragHandle(handle, 120);

    expect(handle).toHaveAttribute("aria-expanded", "false");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("arrastar a alça para baixo fecha", async () => {
    render(<Harness />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });

    dragHandle(handle, 120);

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("com confirmOnClose, arrastar para baixo pede confirmação", async () => {
    render(<Harness confirmOnClose />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });

    dragHandle(handle, 120);

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("busy: arrastar para baixo não fecha nem pergunta", async () => {
    const onOpenChange = vi.fn();
    render(<Harness busy confirmOnClose onOpenChange={onOpenChange} />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });

    dragHandle(handle, 120);

    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });

  it("persistent: arrastar para baixo não fecha", async () => {
    const onOpenChange = vi.fn();
    render(<Harness persistent onOpenChange={onOpenChange} />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });

    dragHandle(handle, 120);

    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe("Dialog fullscreen", () => {
  it.each([
    ["true no desktop", true, DESKTOP, true],
    ["true no celular", true, PHONE, true],
    ['"mobile" no celular', "mobile", PHONE, true],
    ['"mobile" no desktop', "mobile", DESKTOP, false],
  ] as const)("fullscreen %s", async (_n, fullscreen, width, expected) => {
    setViewport(width);
    render(<Harness fullscreen={fullscreen} />);
    const dialog = await screen.findByRole("dialog", { name: "Editar produto" });
    if (expected) expect(dialog).toHaveAttribute("data-fullscreen");
    else expect(dialog).not.toHaveAttribute("data-fullscreen");
  });
});
