import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckIcon, DownloadIcon, SaveIcon } from "lucide-react";
import { createRef, type ReactNode } from "react";
import { renderToString } from "react-dom/server";

import { DEFAULT_SUCCESS_MS as SUCCESS_VISIBLE_MS } from "../../../lib/timing-defaults";
import { Button, type ButtonProps } from "./button";
import { KitProvider, type LinkRenderProps } from "../../../lib/kit-provider";
import { KitDefaults } from "../../../lib/kit-defaults";
import { Tooltip } from "../../overlay/tooltip/tooltip";
import { ResponsiveScopeProvider } from "../../../lib/responsive-scope";
import { matchesWidth, stubMatchMedia } from "../../../test/match-media";

const announced = () => document.querySelector('[data-kit-announcer="polite"]')?.textContent ?? "";

afterEach(() => {
  document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
});

/**
 * Carregando, o botão bloqueia novo clique mas segue no foco e com o nome:
 * quem estava no meio do formulário não perde o lugar, e o leitor de tela
 * continua lendo o que acontece. Vale com e sem o ícone à esquerda, que seguem
 * caminhos diferentes na troca pelo indicador.
 */
describe("Button carregando", () => {
  const cases = [
    {
      name: "sem ícone",
      renderButton: (onClick: () => void) => (
        <Button variant="flat" color="primary" loading onClick={onClick}>
          Salvando
        </Button>
      ),
    },
    {
      name: "com ícone",
      renderButton: (onClick: () => void) => (
        <Button variant="flat" color="primary" loading onClick={onClick}>
          <SaveIcon aria-hidden />
          Salvando
        </Button>
      ),
    },
    {
      name: "com prependIcon",
      renderButton: (onClick: () => void) => (
        <Button variant="flat" color="primary" loading prependIcon={<SaveIcon />} onClick={onClick}>
          Salvando
        </Button>
      ),
    },
  ];

  it.each(cases)(
    "$name: não dispara clique, continua focável e mantém o nome",
    async ({ renderButton }) => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(renderButton(onClick));

      const button = screen.getByRole("button", { name: "Salvando" });
      await user.tab();
      expect(button).toHaveFocus();

      await user.keyboard("{Enter}");
      await user.click(button);
      expect(onClick).not.toHaveBeenCalled();
    },
  );

  // Com a borda animada, o andamento aparece na borda: o rótulo fica à vista
  // e o botão segue bloqueado e marcado como ocupado.
  it("com a borda: mantém o rótulo visível, marca aria-busy e não dispara clique", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button variant="flat" color="primary" loading loadingVariant="border" onClick={onClick}>
        Salvar
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Salvar" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Salvar")).toBeVisible();

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("loading com filho elemento mantém o rótulo no nome acessível", () => {
    render(
      <Button loading>
        <span>Salvar pedido</span>
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Salvar pedido" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("loading com prependIcon troca só o ícone", () => {
    render(
      <Button loading prependIcon={<SaveIcon data-testid="own" />}>
        Salvar pedido
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Salvar pedido" });
    expect(screen.queryByTestId("own")).not.toBeInTheDocument();
    expect(button.querySelector("[data-slot=button-spinner]")).not.toBeNull();
    expect(screen.getByText("Salvar pedido")).toBeVisible();
  });

  it("volta a disparar o clique quando termina de carregar", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button loading onClick={onClick}>
        Salvando
      </Button>,
    );
    rerender(<Button onClick={onClick}>Salvar</Button>);

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

/**
 * Sucesso: o botão troca o conteúdo pelo ✓ e um rótulo curto e anuncia esse
 * rótulo ao leitor de tela; carregando sempre vence, porque a ação ainda não
 * terminou.
 */
describe("Button em sucesso", () => {
  it("montar já com sucesso mostra o rótulo e não anuncia", () => {
    render(<Button success>Salvar</Button>);

    expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();
    expect(announced()).toBe("");
    // A região é a do kit; o Button não põe irmão `status` ao lado.
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("anuncia só quando o sucesso chega, não antes", () => {
    const { rerender } = render(<Button success={false}>Salvar</Button>);
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
    expect(announced()).toBe("");

    rerender(<Button success>Salvar</Button>);
    expect(announced()).toBe("Salvo");
  });

  it("anuncia também quando success passa de undefined a true", () => {
    const { rerender } = render(<Button>Salvar</Button>);
    expect(announced()).toBe("");

    rerender(<Button success>Salvar</Button>);
    expect(announced()).toBe("Salvo");
  });

  it("successLabel troca o texto", () => {
    const { rerender } = render(
      <Button success={false} successLabel="Publicado">
        Publicar
      </Button>,
    );
    rerender(
      <Button success successLabel="Publicado">
        Publicar
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Publicado" })).toBeInTheDocument();
    expect(announced()).toBe("Publicado");
  });

  it("com loading junto, fica só o carregando", () => {
    render(
      <Button loading success>
        Salvando
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Salvando" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(announced()).toBe("");
  });

  it("success volta sozinho e chama onSuccessEnd", () => {
    vi.useFakeTimers();
    try {
      const onSuccessEnd = vi.fn();
      render(
        <Button success onSuccessEnd={onSuccessEnd}>
          Salvar
        </Button>,
      );
      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));

      expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
      expect(onSuccessEnd).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("Timing.success do KitDefaults muda quanto o sucesso fica à vista", () => {
    vi.useFakeTimers();
    try {
      render(
        <KitDefaults value={{ Timing: { success: 500 } }}>
          <Button success>Salvar</Button>
        </KitDefaults>,
      );
      act(() => vi.advanceTimersByTime(500));
      expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("sucesso que chega durante o loading só conta o tempo quando o loading acaba", () => {
    vi.useFakeTimers();
    try {
      const onSuccessEnd = vi.fn();
      const { rerender } = render(
        <Button loading success onSuccessEnd={onSuccessEnd}>
          Salvar
        </Button>,
      );
      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));
      expect(onSuccessEnd).not.toHaveBeenCalled();

      rerender(
        <Button success onSuccessEnd={onSuccessEnd}>
          Salvar
        </Button>,
      );
      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));
      expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
      expect(onSuccessEnd).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("novo loading com success parado em true não traz o sucesso de volta", () => {
    vi.useFakeTimers();
    try {
      const onSuccessEnd = vi.fn();
      const renderWith = (loading: boolean) => (
        <Button success loading={loading} onSuccessEnd={onSuccessEnd}>
          Salvar
        </Button>
      );
      const { rerender } = render(renderWith(false));
      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));
      expect(onSuccessEnd).toHaveBeenCalledTimes(1);

      rerender(renderWith(true));
      rerender(renderWith(false));

      expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));
      expect(onSuccessEnd).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("novo loading com o sucesso à vista encerra o sucesso, que não volta", () => {
    vi.useFakeTimers();
    try {
      const onSuccessEnd = vi.fn();
      const renderWith = (loading: boolean) => (
        <Button success loading={loading} onSuccessEnd={onSuccessEnd}>
          Salvar
        </Button>
      );
      const { rerender } = render(renderWith(false));
      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();

      rerender(renderWith(true));
      expect(onSuccessEnd).toHaveBeenCalledTimes(1);
      rerender(renderWith(false));

      expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));
      expect(onSuccessEnd).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("cada novo true mostra o sucesso de novo; outro render com true não", () => {
    vi.useFakeTimers();
    try {
      const onSuccessEnd = vi.fn();
      const renderWith = (success: boolean) => (
        <Button success={success} onSuccessEnd={onSuccessEnd}>
          Salvar
        </Button>
      );
      const { rerender } = render(renderWith(false));
      rerender(renderWith(true));
      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));
      expect(onSuccessEnd).toHaveBeenCalledTimes(1);

      // Mesmo `true` num render novo: o sucesso não volta nem termina de novo.
      rerender(renderWith(true));
      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));
      expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
      expect(onSuccessEnd).toHaveBeenCalledTimes(1);

      rerender(renderWith(false));
      rerender(renderWith(true));
      expect(screen.getByRole("button", { name: "Salvo" })).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(SUCCESS_VISIBLE_MS));
      expect(onSuccessEnd).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('com size="icon", mantém o aria-label e anuncia o sucesso', () => {
    const { rerender } = render(
      <Button size="icon" aria-label="Salvar rascunho" success={false}>
        <SaveIcon aria-hidden />
      </Button>,
    );
    rerender(
      <Button size="icon" aria-label="Salvar rascunho" success>
        <SaveIcon aria-hidden />
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Salvar rascunho" })).toBeInTheDocument();
    expect(announced()).toBe("Salvo");
  });
});

/**
 * `variant` diz o estilo e `color` o papel. Os ícones entram antes e depois do
 * rótulo e ficam fora do nome acessível, que segue sendo só o texto.
 */
describe("Button com variant, color e ícones", () => {
  it("põe o prependIcon antes do rótulo e mantém o nome acessível", () => {
    render(
      <Button variant="tonal" color="success" prependIcon={<CheckIcon data-testid="i" />}>
        Ok
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Ok" });
    const [first, last] = Array.from(button.childNodes);
    expect(first).toContainElement(screen.getByTestId("i"));
    expect(last).toHaveTextContent("Ok");
  });

  it("põe o appendIcon depois do rótulo", () => {
    render(<Button appendIcon={<CheckIcon data-testid="i" />}>Ok</Button>);

    const [first, last] = Array.from(screen.getByRole("button", { name: "Ok" }).childNodes);
    expect(first).toHaveTextContent("Ok");
    expect(last).toContainElement(screen.getByTestId("i"));
  });

  it("cor livre vira --kit-color no style, junto do style de quem usa", () => {
    render(
      <Button variant="flat" color="#3366ff" style={{ marginTop: 4 }}>
        Marca
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Marca" });
    expect(button.style.getPropertyValue("--kit-color")).toBe("#3366ff");
    expect(button.style.marginTop).toBe("4px");
  });

  it("disabled com motivo é focável e descreve o motivo", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled="Sem estoque no depósito" onClick={onClick}>
        Reservar produto
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Reservar produto" });

    await user.tab();
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleDescription("Sem estoque no depósito");

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("disabled com motivo abre o motivo no toque, sem chamar o onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const reason = "Sem estoque no depósito";
    render(
      <Button disabled={reason} onClick={onClick}>
        Reservar produto
      </Button>,
    );

    await user.pointer({
      keys: "[TouchA]",
      target: screen.getByRole("button", { name: "Reservar produto" }),
    });

    // O balão aberto soma o texto ao da descrição `sr-only`, que fica sempre.
    await waitFor(() => expect(screen.getAllByText(reason)).toHaveLength(2));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('size="icon" sem aria-label segue sendo erro de tipo', () => {
    // @ts-expect-error `aria-label` é obrigatório com `size="icon"`.
    const missing = <Button size="icon" />;
    expect(missing).toBeDefined();
  });

  it("com href, as props são de <a>: as de <button> não compilam", () => {
    const anchor = createRef<HTMLAnchorElement>();
    const elements = [
      // @ts-expect-error link não envia formulário: sem `type`.
      <Button key="1" href="/pedidos" type="submit">
        Pedidos
      </Button>,
      // @ts-expect-error link não envia formulário: sem `form`.
      <Button key="2" href="/pedidos" form="pedido">
        Pedidos
      </Button>,
      // @ts-expect-error o ref do link é de `<a>`.
      <Button key="3" href="/pedidos" ref={createRef<HTMLButtonElement>()}>
        Pedidos
      </Button>,
      // @ts-expect-error `download` é de `<a>`: sem `href`, não compila.
      <Button key="d" download>
        Pedidos
      </Button>,
      // @ts-expect-error `target` é de `<a>`: sem `href`, não compila.
      <Button key="t" target="_blank">
        Pedidos
      </Button>,
      <Button
        key="6"
        href="/faturas/88.pdf"
        download
        rel="noopener"
        hrefLang="pt-BR"
        referrerPolicy="no-referrer"
        ref={anchor}
      >
        Baixar fatura
      </Button>,
      <Button key="7" type="submit" form="pedido" ref={createRef<HTMLButtonElement>()}>
        Salvar
      </Button>,
      <Button key="8" href="/pedidos" size="icon" aria-label="Pedidos" />,
    ];
    expect(elements).toHaveLength(8);
  });

  it.each([
    [undefined, "noopener noreferrer"],
    ["external", "external noopener noreferrer"],
    ["noopener external", "noopener external noreferrer"],
  ])("em _blank, o rel %s soma noopener noreferrer sem repetir", (rel, expected) => {
    render(
      <Button href="/faturas" target="_blank" rel={rel}>
        Faturas
      </Button>,
    );

    expect(screen.getByRole("link", { name: "Faturas" })).toHaveAttribute("rel", expected);
  });

  it("fora de _blank, o rel dado chega como veio", () => {
    render(
      <Button href="/faturas" rel="external">
        Faturas
      </Button>,
    );

    expect(screen.getByRole("link", { name: "Faturas" })).toHaveAttribute("rel", "external");
  });

  it("link desabilitado vira <button> sem as props de <a>", () => {
    render(
      <Button
        href="/faturas/88.pdf"
        download="fatura-88.pdf"
        rel="noopener"
        hrefLang="pt-BR"
        referrerPolicy="no-referrer"
        target="_blank"
        disabled
      >
        Baixar fatura
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Baixar fatura" });
    for (const attr of ["download", "rel", "hreflang", "referrerpolicy", "target"]) {
      expect(button).not.toHaveAttribute(attr);
    }
  });

  it("com href, o ref recebe o <a> e as props de link chegam nele", () => {
    const anchor = createRef<HTMLAnchorElement>();
    render(
      <Button href="/faturas/88.pdf" download="fatura-88.pdf" ref={anchor}>
        Baixar fatura
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Baixar fatura" });
    expect(anchor.current).toBe(link);
    expect(link).toHaveAttribute("download", "fatura-88.pdf");
  });
});

describe("Button customização", () => {
  it("dentro de uma dica, o data-slot e o aria-pressed do app ficam", () => {
    render(
      <KitProvider>
        <Tooltip content="Mostra o valor">
          <Button aria-pressed={false}>Mostrar</Button>
        </Tooltip>
      </KitProvider>,
    );
    const button = screen.getByRole("button", { name: "Mostrar" });
    expect(button).toHaveAttribute("data-slot", "button");
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("classNames.prependIcon chega na casa do ícone, e defaults.Button.className soma na raiz", () => {
    render(
      <KitDefaults value={{ Button: { className: "custom-defaults" } }}>
        <Button
          prependIcon={<SaveIcon />}
          className="custom-instance"
          classNames={{ prependIcon: "custom-icon" }}
        >
          Imprimir
        </Button>
      </KitDefaults>,
    );

    const button = screen.getByRole("button", { name: "Imprimir" });
    expect(button).toHaveClass("custom-defaults", "custom-instance");
    expect(button.querySelector("[aria-hidden]")).toHaveClass("custom-icon");
  });

  it("classNames.spinner chega no indicador de carregamento", () => {
    render(
      <Button loading classNames={{ spinner: "custom-spinner" }}>
        Enviando
      </Button>,
    );

    // A casa do indicador é o `span` com `data-slot="button-spinner"` (o ícone vai dentro).
    expect(
      screen.getByRole("button", { name: "Enviando" }).querySelector("[data-slot=button-spinner]"),
    ).toHaveClass("custom-spinner");
  });
});

/**
 * Com `href`, o botão é o link do app (`linkRenderer` do kit), com a cara de
 * botão. Desabilitado ou carregando, volta a ser `<button>`: link não tem
 * estado desabilitado e não pode navegar.
 */
describe("Button com href", () => {
  const linkRenderer = vi.fn((href: string, children: ReactNode, props: LinkRenderProps) => (
    <a href={href} data-router="1" {...props}>
      {children}
    </a>
  ));

  function renderInKit(ui: ReactNode) {
    linkRenderer.mockClear();
    return render(<KitProvider linkRenderer={linkRenderer}>{ui}</KitProvider>);
  }

  it("vira link pelo linkRenderer, com a cara de botão e sem <button> dentro", () => {
    renderInKit(<Button href="/pedidos/novo">Novo pedido</Button>);

    const link = screen.getByRole("link", { name: "Novo pedido" });
    expect(link).toHaveAttribute("href", "/pedidos/novo");
    expect(link).toHaveAttribute("data-router", "1");
    expect(link).toHaveAttribute("data-slot", "button");
    expect(link.querySelector("button")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("clicar chama o onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    renderInKit(
      <Button href="/pedidos/novo" onClick={onClick}>
        Novo pedido
      </Button>,
    );

    await user.click(screen.getByRole("link", { name: "Novo pedido" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("desabilitado vira botão desabilitado e não chama o renderer", () => {
    renderInKit(
      <Button href="/pedidos/novo" disabled>
        Novo pedido
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Novo pedido" })).toBeDisabled();
    expect(screen.queryByRole("link")).toBeNull();
    expect(linkRenderer).not.toHaveBeenCalled();
  });

  it("carregando vira botão aria-busy e não navega", () => {
    renderInKit(
      <Button href="/pedidos/novo" loading>
        Novo pedido
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Novo pedido" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).not.toHaveAttribute("href");
    expect(linkRenderer).not.toHaveBeenCalled();
  });

  it('target="_blank" leva o rel seguro', () => {
    renderInKit(
      <Button href="https://exemplo.com/nota" target="_blank">
        Ver nota
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Ver nota" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("href junto de render: vale o render e avisa uma vez", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    renderInKit(
      <Button href="/pedidos/novo" nativeButton={false} render={<span data-custom="1" />}>
        Novo pedido
      </Button>,
    );

    expect(document.querySelector("[data-custom]")).not.toBeNull();
    expect(linkRenderer).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("Button"));
    error.mockRestore();
  });
});

/** Link nativo não ativa com Space, só com Enter: o botão com `href` segue o mesmo. */
describe("Button com href e teclado", () => {
  function setup(extra?: { onKeyUp?: () => void }) {
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <Button href="/pedidos/novo" onClick={onClick} {...extra}>
        Novo pedido
      </Button>,
    );
    screen.getByRole("link", { name: "Novo pedido" }).focus();
    return onClick;
  }

  it("Space não ativa o link", async () => {
    const user = userEvent.setup();
    const onClick = setup();

    await user.keyboard(" ");

    expect(onClick).not.toHaveBeenCalled();
  });

  it("Enter ativa o link", async () => {
    const user = userEvent.setup();
    const onClick = setup();

    await user.keyboard("{Enter}");

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("preserva o onKeyUp de quem usa", async () => {
    const user = userEvent.setup();
    const onKeyUp = vi.fn();
    const onClick = setup({ onKeyUp });

    await user.keyboard(" ");

    expect(onKeyUp).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("desabilitado e focável (com motivo) não navega e segue no foco", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button href="/pedidos/novo" disabled focusableWhenDisabled onClick={onClick}>
        Novo pedido
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Novo pedido" });

    await user.tab();
    await user.keyboard("{Enter} ");
    await user.click(button);

    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(onClick).not.toHaveBeenCalled();
  });
});

/**
 * Por breakpoint: `size` (sm, md, lg) e `block` saem de uma tabela de classes,
 * na tela ou no contêiner; o `icon` de um breakpoint troca o conteúdo por JS,
 * e o nome passa a ser o `aria-label`.
 */
describe("Button por breakpoint", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each<[string, Partial<ButtonProps>, "screen" | "container", string[]]>([
    ["block só no celular", { block: { mobile: true } }, "screen", ["w-full", "md:w-auto"]],
    ["tamanho por breakpoint", { size: { base: "sm", md: "lg" } }, "screen", ["h-8", "md:h-10"]],
    // Sem `base`, abaixo do primeiro breakpoint vale o padrão `md`, não nada.
    [
      "tamanho sem base",
      { size: { md: "lg" } },
      "screen",
      ["h-(--density-control-height)", "px-4", "md:h-10"],
    ],
    [
      "tamanho no contêiner",
      { size: { base: "sm", md: "lg" } },
      "container",
      ["h-8", "@kit-md:h-10"],
    ],
    [
      "só ícone no celular",
      { size: { mobile: "icon" }, "aria-label": "Exportar pedidos", prependIcon: <DownloadIcon /> },
      "screen",
      ["aspect-square", "md:aspect-auto", "md:h-(--density-control-height)"],
    ],
  ])("%s resolve as classes da tabela", (_, props, scope, classes) => {
    render(
      <ResponsiveScopeProvider scope={scope}>
        <Button {...(props as ButtonProps)}>Exportar</Button>
      </ResponsiveScopeProvider>,
    );
    expect(screen.getByRole("button")).toHaveClass(...classes);
  });

  it("só ícone no celular: no servidor sai o da base, sem o rótulo", () => {
    const html = renderToString(
      <Button
        size={{ mobile: "icon" }}
        aria-label="Exportar pedidos"
        prependIcon={<DownloadIcon />}
      >
        Baixar planilha
      </Button>,
    );
    expect(html).toContain('aria-label="Exportar pedidos"');
    expect(html).not.toContain("Baixar planilha");
  });

  // O padrão por breakpoint do `KitDefaults` compõe com a instância: onde a
  // instância define, vale ela; onde não, as entradas do padrão.
  it.each<[string, Partial<ButtonProps>, string[]]>([
    ["sem size na instância, o padrão por breakpoint vai direto", {}, ["h-8", "lg:h-10"]],
    [
      "o ícone no celular compõe com o padrão",
      { size: { mobile: "icon" }, "aria-label": "Exportar pedidos", prependIcon: <DownloadIcon /> },
      ["aspect-square", "md:h-8", "md:aspect-auto", "lg:h-10"],
    ],
  ])("%s", (_, props, classes) => {
    render(
      <KitDefaults value={{ Button: { size: { base: "sm", lg: "lg" } } }}>
        <Button {...(props as ButtonProps)}>Exportar</Button>
      </KitDefaults>,
    );
    expect(screen.getByRole("button")).toHaveClass(...classes);
  });

  it("size local por breakpoint vence o padrão inteiro", () => {
    render(
      <KitDefaults value={{ Button: { size: { base: "sm", lg: "lg" } } }}>
        <Button size={{ base: "md" }}>Exportar</Button>
      </KitDefaults>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveClass("h-(--density-control-height)");
    expect(button).not.toHaveClass("lg:h-10");
  });

  it("block no celular volta, acima, ao padrão do KitDefaults", () => {
    render(
      <KitDefaults value={{ Button: { block: { lg: true } } }}>
        <Button block={{ mobile: true }}>Salvar pedido</Button>
      </KitDefaults>,
    );
    expect(screen.getByRole("button")).toHaveClass("w-full", "md:w-auto", "lg:w-full");
  });

  it("a borda de carregamento da pílula segue o raio do tamanho em cada breakpoint", () => {
    render(
      <Button size={{ base: "sm", md: "lg" }} rounded="full" loading loadingVariant="border">
        Enviar faturas
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveClass(
      "[--loading-radius:calc(var(--spacing)*4)]",
      "md:[--loading-radius:calc(var(--spacing)*5)]",
    );
  });

  it.each([
    [390, false],
    [1280, true],
  ])("só ícone no celular, em %ipx: rótulo à vista é %s", (width, labelShown) => {
    stubMatchMedia((query) => matchesWidth(query, width));
    render(
      <Button
        size={{ mobile: "icon" }}
        aria-label="Exportar pedidos"
        prependIcon={<DownloadIcon data-testid="icone-exportar" />}
      >
        Exportar
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Exportar pedidos" });
    expect(screen.getByTestId("icone-exportar")).toBeInTheDocument();
    expect(button.textContent?.includes("Exportar")).toBe(labelShown);
  });

  it("icon por breakpoint sem aria-label avisa com a origem", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const props = { size: { md: "icon" } } as unknown as ButtonProps;
    render(
      <Button {...props} prependIcon={<DownloadIcon />}>
        Exportar
      </Button>,
    );
    expect(error.mock.calls.map(([message]) => String(message))).toEqual([
      expect.stringMatching(/^Button\.size: .*`aria-label`/),
    ]);
    error.mockRestore();
  });

  it("icon por breakpoint sem ícone avisa: na faixa do ícone o botão ficaria vazio", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Button size={{ lg: "icon" }} aria-label="Imprimir faturas">
        Imprimir
      </Button>,
    );
    expect(error.mock.calls.map(([message]) => String(message))).toEqual([
      expect.stringMatching(/^Button\.size: .*`prependIcon`/),
    ]);
    error.mockRestore();
  });

  it.each(["variant", "color", "disabled", "loading"])(
    "%s por breakpoint avisa e fica no padrão",
    (prop) => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const props = { [prop]: { mobile: true } } as unknown as ButtonProps;
      render(<Button {...props}>Salvar pedido</Button>);
      const button = screen.getByRole("button", { name: "Salvar pedido" });
      expect(button).toBeEnabled();
      expect(button).toHaveAttribute("data-variant", "outlined");
      expect(button).toHaveAttribute("data-color", "neutral");
      expect(error.mock.calls.map(([message]) => String(message))).toEqual([
        expect.stringMatching(new RegExp(`^Button\\.${prop}: não aceita valor por breakpoint`)),
      ]);
      error.mockRestore();
    },
  );
});

describe("Button com estado nas classes e nos data-*", () => {
  const classNames: ButtonProps["classNames"] = {
    prependIcon: ({ disabled }) => (disabled ? "icone-bloqueado" : "icone-livre"),
    appendIcon: ({ loading }) => (loading ? "seta-carregando" : "seta-parada"),
    spinner: ({ loading }) => (loading ? "girando" : undefined),
    success: ({ success }) => (success ? "salvo" : "esperando"),
  };

  it("cada parte recebe { loading, success, disabled }", () => {
    const { rerender } = render(
      <Button
        disabled
        success={false}
        prependIcon={<SaveIcon />}
        appendIcon={<CheckIcon />}
        classNames={classNames}
      >
        Salvar
      </Button>,
    );
    const slots = () => document.querySelectorAll("[data-slot=icon-slot]");
    expect(slots()[0]).toHaveClass("icone-bloqueado");
    expect(slots()[1]).toHaveClass("seta-parada");
    expect(document.querySelector("[data-slot=button-success]")).toHaveClass("esperando");

    rerender(
      <Button loading success={false} appendIcon={<CheckIcon />} classNames={classNames}>
        Salvar
      </Button>,
    );
    expect(document.querySelector("[data-slot=button-spinner]")).toHaveClass("girando");
    expect(slots()[0]).toHaveClass("seta-carregando");

    rerender(
      <Button success prependIcon={<SaveIcon />} classNames={classNames}>
        Salvar
      </Button>,
    );
    expect(document.querySelector("[data-slot=button-success]")).toHaveClass("salvo");
    expect(slots()[0]).toHaveClass("icone-livre");
  });

  it("data-loading e data-success só quando verdadeiros", () => {
    const { rerender } = render(<Button success={false}>Salvar</Button>);
    const button = screen.getByRole("button", { name: "Salvar" });
    expect(button).not.toHaveAttribute("data-loading");
    expect(button).not.toHaveAttribute("data-success");

    rerender(
      <Button loading success={false}>
        Salvar
      </Button>,
    );
    expect(button).toHaveAttribute("data-loading");
    expect(button).toHaveAttribute("aria-busy", "true");

    rerender(<Button success>Salvar</Button>);
    expect(button).not.toHaveAttribute("data-loading");
    expect(button).toHaveAttribute("data-success");
  });
});

describe("Button de alternância", () => {
  it("defaultPressed alterna no clique: aria-pressed, data-pressed e onPressedChange", async () => {
    const onPressedChange = vi.fn();
    render(
      <Button defaultPressed={false} onPressedChange={onPressedChange}>
        Seguir pedido
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Seguir pedido" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).not.toHaveAttribute("data-pressed");

    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAttribute("data-pressed");
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
  });

  it("controlado, o clique só pede a troca: o estado segue o pressed", async () => {
    const onPressedChange = vi.fn();
    render(
      <Button pressed={false} onPressedChange={onPressedChange}>
        Seguir pedido
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Seguir pedido" });
    await userEvent.click(button);
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("sem ícone, o pressedIcon guarda o lugar invisível desmarcado: a largura não muda", async () => {
    render(
      <Button defaultPressed={false} pressedIcon={<CheckIcon data-testid="marcado" aria-hidden />}>
        Seguir pedido
      </Button>,
    );
    expect(screen.getByTestId("marcado").parentElement).toHaveClass("invisible");
    await userEvent.click(screen.getByRole("button", { name: "Seguir pedido" }));
    expect(screen.getByTestId("marcado").parentElement).not.toHaveClass("invisible");
  });

  it("flat em alternância sem pressedIcon avisa que o estado não aparece", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <Button variant="flat" defaultPressed={false}>
        Seguir pedido
      </Button>,
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining("sem `pressedIcon`"));
    error.mockRestore();
  });

  it("pressedIcon toma o lugar do ícone no botão só de ícone marcado", async () => {
    render(
      <Button
        size="icon"
        variant="text"
        aria-label="Favoritar produto"
        defaultPressed={false}
        pressedIcon={<CheckIcon data-testid="marcado" aria-hidden />}
      >
        <SaveIcon data-testid="desmarcado" aria-hidden />
      </Button>,
    );
    expect(screen.getByTestId("desmarcado")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Favoritar produto" }));
    expect(screen.getByTestId("marcado")).toBeInTheDocument();
    expect(screen.queryByTestId("desmarcado")).not.toBeInTheDocument();
  });
});
