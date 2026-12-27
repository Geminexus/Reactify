import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  createEvent,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import { RadioGroup, RadioGroupItem } from "../../../primitives/radio-group";
import { matchesWidth } from "../../../test/match-media";
import { Button } from "../../actions/button/button";
import { Dialog, type DialogProps } from "./dialog";

type HarnessProps = Partial<Omit<DialogProps, "open" | "onOpenChange" | "title" | "children">> & {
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
        description={props.description ?? "Alterações ainda não salvas."}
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
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    // Como o navegador: o Dialog lê `(min-width: 48rem)` pelo store da tela.
    matches: matchesWidth(query, width),
    addEventListener: (_type: string, listener: () => void) => changeListeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => changeListeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
}

/** Muda a largura e avisa quem escuta o breakpoint, como o navegador. */
function resizeTo(width: number) {
  setViewport(width);
  act(() => changeListeners.forEach((listener) => listener()));
}

/**
 * Arrasta a alça do sheet com o mouse na vertical (negativo sobe, positivo
 * desce). Por padrão devagar (meio segundo, sem arremesso); `duration` curta
 * arremessa.
 */
function dragHandle(handle: HTMLElement, deltaY: number, duration = 500) {
  const at = (event: Event, timeStamp: number) => {
    Object.defineProperty(event, "timeStamp", { value: timeStamp });
    fireEvent(handle, event);
  };
  const init = (clientY: number) => ({ pointerId: 1, pointerType: "mouse", clientY });
  at(createEvent.pointerDown(handle, init(400)), 1000);
  at(createEvent.pointerMove(handle, init(400 + deltaY)), 1000 + duration);
  at(createEvent.pointerUp(handle, init(400 + deltaY)), 1016 + duration);
}

/**
 * Dá ao sheet a geometria que o jsdom não tem: 844 px maximizado e 400 px
 * compacto (a altura do conteúdo).
 */
function stubSheetHeights() {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.hasAttribute("data-maximized") ? 844 : 400;
  });
}

const DESKTOP = 1280;
/** A raiz do Dialog na caixa centrada e no sheet (o sheet tem o eixo do gesto). */
const BOX = '[data-slot="dialog"]:not([data-swipe-axis])';
const SHEET = '[data-slot="dialog"][data-swipe-axis]';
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
    // Digitar põe o foco no campo: é para ele que o foco volta.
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

/**
 * Cópia do exemplo da story: o `confirmOnClose` é uma função que lê o estado
 * do app (`name !== saved`), então a resposta muda a cada render.
 */
function StatefulHarness() {
  const [open, setOpen] = useState(true);
  const [name, setName] = useState("Reforma da loja");
  const [saved] = useState("Reforma da loja");
  return (
    <>
      <p>{open ? "estado: aberto" : "estado: fechado"}</p>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Renomear projeto"
        confirmOnClose={() => name !== saved}
        actions={<button onClick={() => setOpen(false)}>Cancelar</button>}
      >
        <input
          aria-label="Nome do projeto"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </Dialog>
    </>
  );
}

describe.each([
  ["desktop", DESKTOP],
  ["celular (sheet)", PHONE],
])("Dialog com confirmOnClose lendo estado do app no %s", (_name, width) => {
  beforeEach(() => setViewport(width));

  it("depois de editar, Esc pede confirmação", async () => {
    render(<StatefulHarness />);
    fireEvent.change(await screen.findByRole("textbox", { name: "Nome do projeto" }), {
      target: { value: "Reforma da loja nova" },
    });

    await userEvent.keyboard("{Escape}");

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("depois de editar, o X pede confirmação", async () => {
    render(<StatefulHarness />);
    fireEvent.change(await screen.findByRole("textbox", { name: "Nome do projeto" }), {
      target: { value: "Reforma da loja nova" },
    });

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });

  it("sem editar, Esc fecha direto", async () => {
    render(<StatefulHarness />);
    await screen.findByRole("textbox", { name: "Nome do projeto" });

    await userEvent.keyboard("{Escape}");

    expect(await screen.findByText("estado: fechado")).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog", DISCARD)).not.toBeInTheDocument();
  });
});

describe("Dialog com confirmOnClose lendo estado do app: clique fora (desktop)", () => {
  it("depois de editar, clique no fundo pede confirmação", async () => {
    setViewport(DESKTOP);
    render(<StatefulHarness />);
    fireEvent.change(await screen.findByRole("textbox", { name: "Nome do projeto" }), {
      target: { value: "Reforma da loja nova" },
    });

    await userEvent.click(document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]')!);

    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
    expect(screen.getByText("estado: aberto")).toBeInTheDocument();
  });
});

describe.each([
  ["desktop", DESKTOP],
  ["celular (sheet)", PHONE],
])("Dialog loading no %s", (_name, width) => {
  beforeEach(() => setViewport(width));

  it("o X fica desabilitado e Esc não fecha nem pergunta", async () => {
    const onOpenChange = vi.fn();
    render(<Harness loading confirmOnClose onOpenChange={onOpenChange} />);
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
    // A raiz é `dialog` nos dois modos; o sheet é o que tem o eixo do gesto.
    ["diálogo para sheet", DESKTOP, PHONE, BOX],
    ["sheet para diálogo", PHONE, DESKTOP, SHEET],
  ])(
    "cruzar 768px aberto (%s) não desmonta o corpo: o digitado sobrevive",
    async (_n, from, to, selector) => {
      setViewport(from);
      render(<Harness />);
      const input = await screen.findByRole("textbox", { name: "Nome" });
      fireEvent.change(input, { target: { value: "Caneca" } });

      resizeTo(to);

      expect(screen.getByRole("textbox", { name: "Nome" })).toBe(input);
      expect(input).toHaveValue("Caneca");
      // Segue no modo em que abriu, mesmo depois do breakpoint.
      expect(document.querySelector(selector)).not.toBeNull();
    },
  );

  it("abre já no modo certo: celular abre direto como sheet", async () => {
    setViewport(PHONE);
    render(<Harness />);
    await screen.findByRole("dialog", { name: "Editar produto" });
    expect(document.querySelector(SHEET)).not.toBeNull();
    expect(document.querySelector(BOX)).toBeNull();
  });

  it("display.mobileBreakpoint lg do provider abre como sheet a 900px", async () => {
    // A tela de 900px não é celular em `md` (768px), mas é em `lg` (1024px).
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "not all and (min-width: 64rem)",
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    render(
      <KitProvider display={{ mobileBreakpoint: "lg" }}>
        <Harness />
      </KitProvider>,
    );
    await screen.findByRole("dialog", { name: "Editar produto" });
    expect(document.querySelector(SHEET)).not.toBeNull();
  });

  it('mobile="dialog" abre o diálogo centrado também no celular', async () => {
    setViewport(PHONE);
    render(<Harness mobile="dialog" />);
    await screen.findByRole("dialog", { name: "Editar produto" });
    expect(document.querySelector(BOX)).not.toBeNull();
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
    // De 844 px a 724 px: acima da altura compacta (400 px), volta a ela.
    stubSheetHeights();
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

  it("maximizado, um arrasto longo da alça para baixo fecha num gesto só", async () => {
    stubSheetHeights();
    render(<Harness />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });
    dragHandle(handle, -120);
    expect(handle).toHaveAttribute("aria-expanded", "true");

    // De 844 px a 244 px: abaixo da altura compacta (400 px).
    dragHandle(handle, 600);

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("maximizado, um arremesso curto para baixo fecha", async () => {
    stubSheetHeights();
    render(<Harness />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });
    dragHandle(handle, -120);

    // 150 px em 50 ms (3 px/ms): a projeção passa da altura compacta.
    dragHandle(handle, 150, 50);

    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });

  it("maximizado e persistent, o arrasto longo não fecha e o sheet continua maximizado", async () => {
    stubSheetHeights();
    const onOpenChange = vi.fn();
    render(<Harness persistent onOpenChange={onOpenChange} />);
    const handle = await screen.findByRole("button", { name: "Tela inteira" });
    dragHandle(handle, -120);

    dragHandle(handle, 600);

    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(handle).toHaveAttribute("aria-expanded", "true");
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

  it("loading: arrastar para baixo não fecha nem pergunta", async () => {
    const onOpenChange = vi.fn();
    render(<Harness loading confirmOnClose onOpenChange={onOpenChange} />);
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

describe.each([
  ["desktop", DESKTOP],
  ["celular (sheet)", PHONE],
])("Dialog com className e classNames no %s", (_name, width) => {
  beforeEach(() => setViewport(width));

  it("classNames.title chega no título e o diálogo continua nomeado por ele", async () => {
    render(<Harness className="custom-popup" classNames={{ title: "custom-title" }} />);
    const dialog = await screen.findByRole("dialog", { name: "Editar produto" });
    expect(dialog).toHaveClass("custom-popup");
    expect(within(dialog).getByText("Editar produto")).toHaveClass("custom-title");
  });

  it("description 0 é conteúdo: descreve o diálogo", async () => {
    render(
      <Dialog open onOpenChange={() => {}} title="Pedidos pendentes" description={0}>
        <input aria-label="Nome" />
      </Dialog>,
    );
    expect(
      await screen.findByRole("dialog", { name: "Pedidos pendentes", description: "0" }),
    ).toBeInTheDocument();
  });

  it("defaults.Button.className alcança o X e Dialog.classNames.close vence no conflito", async () => {
    render(
      <KitDefaults value={{ Button: { className: "px-8" } }}>
        <Button>Salvar pedido</Button>
        <Harness classNames={{ close: "px-2" }} />
      </KitDefaults>,
    );
    const dialog = await screen.findByRole("dialog", { name: "Editar produto" });
    const close = within(dialog).getByRole("button", { name: "Fechar" });
    expect(close).toHaveClass("px-2");
    expect(close).not.toHaveClass("px-8");
    expect(screen.getByRole("button", { name: "Salvar pedido", hidden: true })).toHaveClass("px-8");
  });

  it("os padrões da chave Dialog somam às classes da instância", async () => {
    render(
      <KitDefaults
        value={{ Dialog: { classNames: { description: "custom-description-defaults" } } }}
      >
        <Harness classNames={{ description: "custom-description" }} />
      </KitDefaults>,
    );
    const dialog = await screen.findByRole("dialog", { name: "Editar produto" });
    expect(within(dialog).getByText("Alterações ainda não salvas.")).toHaveClass(
      "custom-description",
      "custom-description-defaults",
    );
  });
});

describe("Dialog sheet: classNames.handle", () => {
  beforeEach(() => setViewport(PHONE));

  it("chega na alça", async () => {
    render(<Harness classNames={{ handle: "custom-handle" }} />);
    expect(await screen.findByRole("button", { name: "Tela inteira" })).toHaveClass(
      "custom-handle",
    );
  });
});

describe("Dialog: confirmação Descartar customizada", () => {
  beforeEach(() => setViewport(DESKTOP));

  it("KitDefaults em volta de um Dialog troca o título do Descartar só nele", async () => {
    const { unmount } = render(
      <KitDefaults
        value={{ Confirmation: { slots: { title: "Descartar o cadastro do cliente?" } } }}
      >
        <Harness confirmOnClose />
      </KitDefaults>,
    );
    await screen.findByRole("dialog", { name: "Editar produto" });
    await userEvent.keyboard("{Escape}");
    expect(
      await screen.findByRole("alertdialog", { name: "Descartar o cadastro do cliente?" }),
    ).toBeInTheDocument();
    unmount();

    render(<Harness confirmOnClose />);
    await screen.findByRole("dialog", { name: "Editar produto" });
    await userEvent.keyboard("{Escape}");
    expect(await screen.findByRole("alertdialog", DISCARD)).toBeInTheDocument();
  });

  it("slot confirm em função recebe kind discard e destructive", async () => {
    render(
      <KitDefaults
        value={{
          Confirmation: {
            slots: {
              confirm: (vars, renderDefault) => (
                <>
                  {renderDefault()} ({vars.kind}, {vars.destructive ? "destrutivo" : "comum"})
                </>
              ),
            },
          },
        }}
      >
        <Harness confirmOnClose />
      </KitDefaults>,
    );
    await screen.findByRole("dialog", { name: "Editar produto" });
    await userEvent.keyboard("{Escape}");
    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    await userEvent.click(
      within(confirmation).getByRole("button", { name: "Descartar (discard, destrutivo)" }),
    );
    await waitFor(() => expect(screen.getByText("estado: fechado")).toBeInTheDocument());
  });
});

describe("Dialog não controlado (desktop)", () => {
  beforeEach(() => setViewport(DESKTOP));

  it("abre pelo trigger sem estado no app", async () => {
    render(
      <Dialog trigger={<Button>Novo cliente</Button>} title="Cadastro de cliente">
        <input aria-label="Nome" />
      </Dialog>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Novo cliente" }));

    expect(await screen.findByRole("dialog", { name: "Cadastro de cliente" })).toBeInTheDocument();
  });

  it("close() das actions fecha sem perguntar Descartar", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog
        defaultOpen
        onOpenChange={onOpenChange}
        title="Novo cliente"
        confirmOnClose
        actions={({ close }) => <Button onClick={close}>Cancelar</Button>}
      >
        <input aria-label="Nome" />
      </Dialog>,
    );
    await screen.findByRole("dialog", { name: "Novo cliente" });

    // O X continua perguntando.
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    const confirmation = await screen.findByRole("alertdialog", DISCARD);
    await userEvent.click(within(confirmation).getByRole("button", { name: "Continuar editando" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog", DISCARD)).toBeNull());

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.queryByRole("alertdialog", DISCARD)).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("onSubmit: Enter no campo envia uma vez e não navega", async () => {
    const prevented: boolean[] = [];
    render(
      <Dialog
        defaultOpen
        title="Novo cliente"
        onSubmit={(event) => prevented.push(event.nativeEvent.defaultPrevented)}
        actions={<Button type="submit">Salvar cliente</Button>}
      >
        <input aria-label="Nome" />
      </Dialog>,
    );

    await userEvent.type(await screen.findByRole("textbox", { name: "Nome" }), "{Enter}");

    expect(prevented).toEqual([true]);
  });

  it("onSubmit: o close() do segundo argumento fecha o diálogo", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog
        defaultOpen
        onOpenChange={onOpenChange}
        title="Novo cliente"
        onSubmit={(_event, { close }) => close()}
        actions={<Button type="submit">Salvar cliente</Button>}
      >
        <input aria-label="Nome" />
      </Dialog>,
    );
    await screen.findByRole("dialog", { name: "Novo cliente" });

    await userEvent.click(screen.getByRole("button", { name: "Salvar cliente" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("onSubmit: enviar o diálogo aberto de dentro do corpo não envia o de fora", async () => {
    const outerSubmit = vi.fn();
    const innerSubmit = vi.fn();
    render(
      <Dialog
        defaultOpen
        title="Novo pedido"
        onSubmit={outerSubmit}
        actions={<Button type="submit">Salvar pedido</Button>}
      >
        <Dialog
          trigger={<Button>Novo cliente</Button>}
          title="Cadastro de cliente"
          onSubmit={innerSubmit}
          actions={<Button type="submit">Salvar cliente</Button>}
        >
          <input aria-label="Nome do cliente" />
        </Dialog>
      </Dialog>,
    );
    await userEvent.click(await screen.findByRole("button", { name: "Novo cliente" }));
    const inner = await screen.findByRole("dialog", { name: "Cadastro de cliente" });

    await userEvent.click(within(inner).getByRole("button", { name: "Salvar cliente" }));

    expect(innerSubmit).toHaveBeenCalledTimes(1);
    expect(outerSubmit).not.toHaveBeenCalled();
  });

  it("onSubmit: com loading, o Enter no campo não reenvia", async () => {
    const onSubmit = vi.fn();
    render(
      <Dialog
        defaultOpen
        loading
        title="Novo cliente"
        onSubmit={onSubmit}
        actions={<Button type="submit">Salvar cliente</Button>}
      >
        <input aria-label="Nome" />
      </Dialog>,
    );

    await userEvent.type(await screen.findByRole("textbox", { name: "Nome" }), "{Enter}");

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("o ativador anuncia o diálogo e o aria-expanded segue a abertura", async () => {
    render(
      <Dialog trigger={<Button>Novo cliente</Button>} title="Cadastro de cliente">
        <input aria-label="Nome" />
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Novo cliente" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(trigger);
    await screen.findByRole("dialog", { name: "Cadastro de cliente" });

    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("o aria-haspopup que o app passou no ativador vence o padrão", () => {
    render(
      <Dialog trigger={<Button aria-haspopup="true">Novo cliente</Button>} title="Cadastro">
        <input aria-label="Nome" />
      </Dialog>,
    );

    const trigger = screen.getByRole("button", { name: "Novo cliente" });
    expect(trigger).toHaveAttribute("aria-haspopup", "true");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("closable false tira o X", async () => {
    render(
      <Dialog
        defaultOpen
        closable={false}
        title="Termos de uso"
        actions={<Button>Aceitar</Button>}
      />,
    );
    await screen.findByRole("dialog", { name: "Termos de uso" });

    expect(screen.queryByRole("button", { name: "Fechar" })).toBeNull();
  });

  it("closable { mobile: false } esconde o X e o respiro do cabeçalho só no celular", async () => {
    render(<Dialog defaultOpen closable={{ mobile: false }} title="Termos de uso" />);
    const dialog = await screen.findByRole("dialog", { name: "Termos de uso" });

    expect(screen.getByRole("button", { name: "Fechar" })).toHaveClass("max-md:hidden");
    const header = dialog.querySelector('[data-slot="dialog-header"]');
    expect(header).toHaveClass("pr-6", "md:pr-16");
    expect(header).not.toHaveClass("pr-16");
  });

  it("onOpenChangeComplete chama depois da saída", async () => {
    const calls: string[] = [];
    render(
      <Dialog
        defaultOpen
        title="Novo cliente"
        onOpenChange={(open) => calls.push(`change ${open}`)}
        onOpenChangeComplete={(open) => calls.push(`complete ${open}`)}
      />,
    );
    await screen.findByRole("dialog", { name: "Novo cliente" });

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));

    await waitFor(() => expect(calls).toContain("complete false"));
    expect(calls.indexOf("change false")).toBeLessThan(calls.indexOf("complete false"));
  });

  it("sem open, defaultOpen nem trigger avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Dialog title="Novo cliente" />);

    expect(error).toHaveBeenCalledWith(
      "Dialog: sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre. Passe `trigger={<Button>...</Button>}` (ou `open` com `onOpenChange`).",
    );
  });

  it("closable false com persistent e actions vazias avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Dialog defaultOpen closable={false} persistent title="Termos de uso" actions={null} />);

    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("Dialog: `closable={false}` com `persistent` e sem `actions`"),
    );
  });
});

describe.each([
  ["caixa", DESKTOP],
  ["sheet", PHONE],
])("Dialog: headingLevel e description (%s)", (_mode, viewport) => {
  it("sem headingLevel o título é h2; com ele, o nível pedido e o nome do diálogo segue", async () => {
    setViewport(viewport);
    const { unmount } = render(<Harness description="Dados do produto." />);
    expect(
      await screen.findByRole("heading", { level: 2, name: "Editar produto" }),
    ).toBeInTheDocument();
    unmount();

    render(<Harness description="Dados do produto." headingLevel={4} />);
    expect(
      await screen.findByRole("heading", { level: 4, name: "Editar produto" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Editar produto" })).toBeInTheDocument();
  });

  it("a descrição é um div e segue ligada ao diálogo", async () => {
    setViewport(viewport);
    render(<Harness description={<span>Dados do produto.</span>} />);
    const dialog = await screen.findByRole("dialog", { name: "Editar produto" });
    const description = within(dialog).getByText("Dados do produto.").parentElement;
    expect(description?.tagName).toBe("DIV");
    expect(dialog).toHaveAccessibleDescription("Dados do produto.");
  });
});

describe("Dialog: slots.header", () => {
  it("o slot envolve o padrão e o diálogo segue nomeado e descrito", async () => {
    setViewport(DESKTOP);
    render(
      <Harness
        description="Dados do produto."
        headingLevel={3}
        slots={{
          header: (_, renderDefault) => (
            <>
              <span>Rascunho</span>
              {renderDefault()}
            </>
          ),
        }}
      />,
    );
    const dialog = await screen.findByRole("dialog", { name: "Editar produto" });
    expect(dialog).toHaveAccessibleDescription("Dados do produto.");
    expect(within(dialog).getByRole("heading", { level: 3 })).toHaveTextContent("Editar produto");
    expect(within(dialog).getByText("Rascunho")).toBeInTheDocument();
  });

  it("slot que não desenha o título avisa em dev", async () => {
    setViewport(DESKTOP);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Harness slots={{ header: ({ title }) => <p>{title}</p> }} />);
    await screen.findByRole("dialog");
    await waitFor(() =>
      expect(error).toHaveBeenCalledWith(
        expect.stringContaining("o `slots.header` não desenhou o título do kit"),
      ),
    );
    error.mockRestore();
  });
});

describe("Dialog aberto por toque pelo trigger", () => {
  it.each([
    ["sheet no celular", PHONE],
    ["caixa no desktop", DESKTOP],
  ])("%s: o foco vai ao diálogo, não ao primeiro campo (o teclado não sobe)", async (_, width) => {
    setViewport(width);
    const user = userEvent.setup();
    render(
      <Dialog title="Comprar créditos" trigger={<button type="button">Comprar</button>}>
        <input aria-label="Quantidade" />
      </Dialog>,
    );

    await user.pointer({
      keys: "[TouchA]",
      target: screen.getByRole("button", { name: "Comprar" }),
    });
    const dialog = await screen.findByRole("dialog", { name: "Comprar créditos" });

    await waitFor(() => expect(dialog).toHaveFocus());
    expect(screen.getByRole("textbox", { name: "Quantidade" })).not.toHaveFocus();
  });
});
