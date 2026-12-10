import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import { buttonHeights } from "../../actions/button/button-sizes";
import { Chip, type ChipProps } from "./chip";

describe("Chip com fechar", () => {
  it("o botão de fechar tem o nome das mensagens do kit e chama onClose uma vez", async () => {
    const onClose = vi.fn();
    render(
      <Chip closable onClose={onClose}>
        Status: ativo
      </Chip>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Remover Status: ativo" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closeLabel troca o nome do botão de fechar", () => {
    render(
      <Chip closable closeLabel="Remover filtro Status" onClose={() => {}}>
        Status: ativo
      </Chip>,
    );

    expect(screen.getByRole("button", { name: "Remover filtro Status" })).toBeInTheDocument();
  });

  it("onClose sozinho mostra o fechar", () => {
    render(<Chip onClose={() => {}}>Status: ativo</Chip>);

    expect(screen.getByRole("button", { name: "Remover Status: ativo" })).toBeInTheDocument();
  });

  it("closable={false} esconde o fechar mesmo com onClose", () => {
    render(
      <Chip closable={false} onClose={() => {}}>
        Status: ativo
      </Chip>,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Chip classNames", () => {
  it("classNames.close chega no botão de remover e o padrão do Chip soma no rótulo", () => {
    render(
      <KitDefaults
        value={{
          Button: { className: "custom-button-defaults" },
          Chip: { classNames: { label: "custom-label-defaults" } },
        }}
      >
        <Chip closable classNames={{ close: "custom-close-instance" }}>
          Frete grátis
        </Chip>
      </KitDefaults>,
    );

    const close = screen.getByRole("button", { name: /remover/i });
    expect(close).toHaveClass("custom-close-instance", "custom-button-defaults");
    expect(screen.getByText("Frete grátis")).toHaveClass("custom-label-defaults");
  });

  it("classNames.close vence o className dos padrões do Button no conflito", () => {
    render(
      <KitDefaults value={{ Button: { className: "size-9" } }}>
        <Chip closable classNames={{ close: "size-7" }}>
          Frete grátis
        </Chip>
      </KitDefaults>,
    );

    const close = screen.getByRole("button", { name: /remover/i });
    expect(close).toHaveClass("size-7");
    expect(close).not.toHaveClass("size-9");
  });

  it("classNames.prependIcon e appendIcon chegam na casa de cada ícone", () => {
    render(
      <Chip
        prependIcon={<svg data-testid="before" />}
        appendIcon={<svg data-testid="after" />}
        classNames={{ prependIcon: "custom-before", appendIcon: "custom-after" }}
      >
        Frete grátis
      </Chip>,
    );

    expect(screen.getByTestId("before").parentElement).toHaveClass("custom-before");
    expect(screen.getByTestId("after").parentElement).toHaveClass("custom-after");
  });
});

describe("Chip clicável", () => {
  it("com onClick vira botão com o nome do rótulo e chama onClick uma vez", async () => {
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Pedidos</Chip>);

    await userEvent.click(screen.getByRole("button", { name: "Pedidos" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("onClick recebe o evento", async () => {
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Pedidos</Chip>);

    await userEvent.click(screen.getByRole("button", { name: "Pedidos" }));

    expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ type: "click" }));
  });

  it("clicável disabled não chama onClick", async () => {
    const onClick = vi.fn();
    render(
      <Chip disabled onClick={onClick}>
        Pedidos
      </Chip>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Pedidos" }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it("disabled com motivo: focável, sem ação e descrito pelo motivo", async () => {
    const onClick = vi.fn();
    render(
      <Chip disabled="Sem estoque no depósito" onClick={onClick}>
        Calçados
      </Chip>,
    );

    const chip = screen.getByRole("button", { name: "Calçados" });
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(chip);

    expect(chip).toHaveFocus();
    expect(chip).toHaveAttribute("aria-disabled", "true");
    expect(chip).toHaveAttribute("data-disabled");
    expect(chip).toHaveAccessibleDescription("Sem estoque no depósito");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("slotProps.tooltip vem do KitDefaults (chave Chip)", async () => {
    render(
      <KitDefaults value={{ Chip: { slotProps: { tooltip: { className: "dica-padrao" } } } }}>
        <Chip disabled="Sem estoque no depósito" onClick={() => {}}>
          Calçados
        </Chip>
      </KitDefaults>,
    );

    await userEvent.hover(screen.getByRole("button", { name: "Calçados" }));

    expect(
      await screen.findByText("Sem estoque no depósito", { selector: ".dica-padrao" }),
    ).toBeInTheDocument();
  });

  it("slotProps.tooltip chega à dica do motivo", async () => {
    render(
      <Chip
        disabled="Sem estoque no depósito"
        onClick={() => {}}
        slotProps={{ tooltip: { className: "dica-do-app" } }}
      >
        Calçados
      </Chip>,
    );

    await userEvent.hover(screen.getByRole("button", { name: "Calçados" }));

    expect(
      await screen.findByText("Sem estoque no depósito", { selector: ".dica-do-app" }),
    ).toBeInTheDocument();
  });

  it("link desabilitado vira <span> sem as props de <a>", () => {
    render(
      <Chip
        href="/faturas/88.pdf"
        download="fatura-88.pdf"
        rel="noopener"
        hrefLang="pt-BR"
        referrerPolicy="no-referrer"
        target="_blank"
        disabled
      >
        Fatura 88
      </Chip>,
    );

    const link = screen.getByRole("link", { name: "Fatura 88" });
    expect(link.tagName).toBe("SPAN");
    for (const attr of ["download", "rel", "hreflang", "referrerpolicy", "target"]) {
      expect(link).not.toHaveAttribute(attr);
    }
  });

  it("link com motivo: papel de link, focável, sem href e descrito pelo motivo", async () => {
    render(
      <Chip href="/faturas" disabled="Fechamento em andamento">
        Faturas
      </Chip>,
    );

    const link = screen.getByRole("link", { name: "Faturas" });
    await userEvent.tab();

    expect(link).toHaveFocus();
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAccessibleDescription("Fechamento em andamento");
  });

  it("o ref chega no elemento desenhado: span, button e link", () => {
    const span = createRef<HTMLSpanElement>();
    const button = createRef<HTMLButtonElement>();
    const anchor = createRef<HTMLAnchorElement>();
    render(
      <>
        <Chip ref={span}>Pago</Chip>
        <Chip ref={button} onClick={() => {}}>
          Pedidos
        </Chip>
        <Chip ref={anchor} href="/clientes">
          Clientes
        </Chip>
      </>,
    );

    expect(span.current?.tagName).toBe("SPAN");
    expect(button.current?.tagName).toBe("BUTTON");
    expect(anchor.current?.tagName).toBe("A");
  });

  it("selected marca o botão com aria-pressed", () => {
    render(
      <Chip selected onClick={() => {}}>
        Pago
      </Chip>,
    );

    expect(screen.getByRole("button", { name: "Pago" })).toHaveAttribute("aria-pressed", "true");
  });

  it("selected com loading mostra o spinner, não o ✓", () => {
    render(
      <KitProvider
        icons={{ check: <svg data-testid="check" />, loading: <svg data-testid="spin" /> }}
      >
        <Chip selected loading onClick={() => {}}>
          Frete grátis
        </Chip>
      </KitProvider>,
    );

    expect(screen.getByTestId("spin")).toBeInTheDocument();
    expect(screen.queryByTestId("check")).not.toBeInTheDocument();
  });

  it("link disabled segue com papel de link, desabilitado e sem href", () => {
    render(
      <Chip href="/pedidos" disabled>
        Pedidos
      </Chip>,
    );

    const link = screen.getByRole("link", { name: "Pedidos" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).not.toHaveAttribute("href");
  });

  it("selected com prependIcon mostra o ✓ no lugar do ícone", () => {
    render(
      <KitProvider icons={{ check: <svg data-testid="check" /> }}>
        <Chip selected prependIcon={<svg data-testid="own" />} onClick={() => {}}>
          Frete grátis
        </Chip>
      </KitProvider>,
    );

    expect(screen.getByTestId("check")).toBeInTheDocument();
    expect(screen.queryByTestId("own")).not.toBeInTheDocument();
  });

  it("com href desenha o link pelo linkRenderer do kit", () => {
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a href={href} data-router="sim" {...props}>
            {children}
          </a>
        )}
      >
        <Chip href="/pedidos">Pedidos</Chip>
      </KitProvider>,
    );

    const link = screen.getByRole("link", { name: "Pedidos" });
    expect(link).toHaveAttribute("href", "/pedidos");
    expect(link).toHaveAttribute("data-router", "sim");
  });

  it("o clicável aceita variant plain na instância", () => {
    render(
      <Chip variant="plain" onClick={() => {}}>
        Pedidos
      </Chip>,
    );

    expect(screen.getByRole("button", { name: "Pedidos" })).toHaveAttribute(
      "data-variant",
      "plain",
    );
  });
});

describe("Chip carregando", () => {
  it("sem prependIcon desenha o ícone loading do kit", () => {
    render(
      <KitProvider icons={{ loading: <svg data-testid="spin" /> }}>
        <Chip loading>Processando</Chip>
      </KitProvider>,
    );

    expect(screen.getByTestId("spin")).toBeInTheDocument();
  });

  it("com prependIcon só o prependIcon aparece", () => {
    render(
      <KitProvider icons={{ loading: <svg data-testid="spin" /> }}>
        <Chip loading prependIcon={<svg data-testid="own" />}>
          Processando
        </Chip>
      </KitProvider>,
    );

    expect(screen.getByTestId("own")).toBeInTheDocument();
    expect(screen.queryByTestId("spin")).not.toBeInTheDocument();
  });
});

describe("Chip props nativas", () => {
  it("data-testid e aria-describedby chegam na raiz", () => {
    render(
      <Chip data-testid="selo" aria-describedby="ajuda">
        Pago
      </Chip>,
    );

    expect(screen.getByTestId("selo")).toHaveAttribute("aria-describedby", "ajuda");
  });
});

// Contrato de tipos: o `make gate:full` acusa se um destes erros sumir.
// A função nunca roda; só o compilador a lê.
export function chipTypeContract() {
  return (
    <>
      {/* @ts-expect-error plain só vale em chip clicável */}
      <Chip variant="plain">Estático</Chip>
      {/* @ts-expect-error clicável não aceita closable (botão dentro de botão) */}
      <Chip onClick={() => {}} closable>
        Pedidos
      </Chip>
      {/* @ts-expect-error os padrões do Chip não aceitam plain */}
      <KitDefaults value={{ Chip: { variant: "plain" } }}>
        <Chip>Estático</Chip>
      </KitDefaults>
      {/* @ts-expect-error chip estático é `span`: não aceita props de formulário */}
      <Chip form="f">Estático</Chip>
      {/* @ts-expect-error chip estático é `span`: não aceita props de link */}
      <Chip target="_blank">Estático</Chip>
      {/* @ts-expect-error chip botão não aceita props de link */}
      <Chip onClick={() => {}} download>
        Pedidos
      </Chip>
      {/* @ts-expect-error o link não aceita props de formulário */}
      <Chip href="/pedidos" form="f">
        Pedidos
      </Chip>
      {/* @ts-expect-error o chip clicável é sempre `type="button"` */}
      <Chip type="submit" onClick={() => {}}>
        Pedidos
      </Chip>
      {/* @ts-expect-error o link não aceita props de botão */}
      <Chip href="/pedidos" formAction="/salvar">
        Pedidos
      </Chip>
      {/* @ts-expect-error o ref do link é de `<a>`, não de `<button>` */}
      <Chip href="/pedidos" ref={createRef<HTMLButtonElement>()}>
        Pedidos
      </Chip>
      <Chip
        href="/pedidos"
        target="_blank"
        rel="noopener"
        download
        ref={createRef<HTMLAnchorElement>()}
      >
        Pedidos
      </Chip>
      <Chip onClick={() => {}} form="filtros" ref={createRef<HTMLButtonElement>()}>
        Pedidos
      </Chip>
      <Chip ref={createRef<HTMLSpanElement>()}>Estático</Chip>
    </>
  );
}

describe("Chip repassa props nativas e style", () => {
  it("no modo href, o link recebe aria-describedby, style e data-slot", () => {
    render(
      <Chip href="/pedidos" aria-describedby="ajuda" style={{ marginTop: "7px" }}>
        Pedidos
      </Chip>,
    );

    const link = screen.getByRole("link", { name: "Pedidos" });
    expect(link).toHaveAttribute("aria-describedby", "ajuda");
    expect(link).toHaveAttribute("data-slot", "chip");
    expect(link).toHaveStyle({ marginTop: "7px" });
  });

  it("o style do usuário soma à cor livre do kit, no estático e no botão", () => {
    render(
      <>
        <Chip color="#7c3aed" style={{ marginTop: "7px" }}>
          Estático
        </Chip>
        <Chip color="#7c3aed" style={{ marginTop: "7px" }} onClick={() => {}}>
          Botão
        </Chip>
      </>,
    );

    for (const name of ["Estático", "Botão"]) {
      const root = screen.getByText(name).closest("[data-slot=chip]");
      expect(root).toHaveStyle({ marginTop: "7px" });
      expect(root?.getAttribute("style")).toContain("--kit-color");
    }
  });
});

describe("Chip com estado nas classes", () => {
  it("cada parte recebe { selected, disabled, loading } e o estado troca a classe", () => {
    const classNames: ChipProps["classNames"] = {
      label: ({ selected, disabled }) =>
        selected ? "rotulo-marcado" : disabled ? "rotulo-bloqueado" : "rotulo-solto",
      prependIcon: ({ loading }) => (loading ? "icone-girando" : "icone-parado"),
      close: ({ loading }) => (loading ? "fechar-ocupado" : "fechar-livre"),
    };
    const { rerender } = render(
      <Chip onClick={() => {}} selected classNames={classNames}>
        Pagos
      </Chip>,
    );
    expect(screen.getByText("Pagos")).toHaveClass("rotulo-marcado");
    // A casa do ícone é decorativa (`aria-hidden`), sem papel nem nome: só o `data-slot` a acha.
    expect(document.querySelector("[data-slot=icon-slot]")).toHaveClass("icone-parado");

    rerender(
      <Chip onClick={() => {}} disabled loading classNames={classNames}>
        Pagos
      </Chip>,
    );
    expect(screen.getByText("Pagos")).toHaveClass("rotulo-bloqueado");
    expect(document.querySelector("[data-slot=icon-slot]")).toHaveClass("icone-girando");

    rerender(
      <Chip loading onClose={() => {}} classNames={classNames}>
        Pagos
      </Chip>,
    );
    expect(screen.getByText("Pagos")).toHaveClass("rotulo-solto");
    expect(screen.getByRole("button", { name: "Remover Pagos" })).toHaveClass("fechar-ocupado");
  });
});

describe("Chip: densidade da subárvore", () => {
  it("sem density, lê as variáveis da subárvore, inclusive o lado do fechar", () => {
    render(
      <div data-density="compact">
        <Chip closable>Pago</Chip>
      </div>,
    );

    const chip = screen.getByText("Pago").parentElement;
    expect(chip).toHaveClass("gap-(--density-chip-gap)", "px-(--density-chip-padding-x)");
    expect(chip).toHaveClass(
      "[--chip-py:var(--density-chip-padding-y)]",
      "pe-(--density-chip-padding-end)",
    );
  });

  it("com density, lê as variáveis da densidade pedida", () => {
    render(
      <div data-density="compact">
        <Chip density="comfortable">Pago</Chip>
      </div>,
    );

    const chip = screen.getByText("Pago").parentElement;
    expect(chip).toHaveClass("[--chip-py:var(--density-comfortable-chip-padding-y)]");
    expect(chip).not.toHaveClass("[--chip-py:var(--density-chip-padding-y)]");
  });

  it("o fechar leva o texto do chip no nome; o closeLabel vence", () => {
    render(
      <>
        <Chip onClose={() => {}}>Pedidos atrasados</Chip>
        <Chip onClose={() => {}} closeLabel="Tirar filtro">
          Clientes
        </Chip>
        <Chip onClose={() => {}}>
          <b>12</b>
        </Chip>
      </>,
    );
    expect(screen.getByRole("button", { name: "Remover Pedidos atrasados" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tirar filtro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remover" })).toBeInTheDocument();
  });
});

describe("Chip: size", () => {
  it("sem size é o md: raio e respiro de hoje, sem altura fixa", () => {
    render(<Chip>Pago</Chip>);

    const chip = screen.getByText("Pago").parentElement;
    expect(chip).toHaveClass("rounded-xl", "py-(--chip-py)", "text-ui");
    expect(chip?.className).not.toContain("--chip-h");
  });

  it("lg fixa a altura do Button lg (48px no celular, 40px de sm: em diante) e centra o conteúdo", () => {
    render(<Chip size="lg">Pago</Chip>);

    const chip = screen.getByText("Pago").parentElement;
    expect(chip).toHaveClass(
      "[--chip-h:calc(var(--spacing)*12)]",
      "sm:[--chip-h:calc(var(--spacing)*10)]",
      "rounded-[calc(var(--chip-h)/2)]",
      "text-title",
    );
    expect(chip?.className).toContain("py-[max(var(--chip-py),");
    expect(chip).not.toHaveClass("rounded-xl");
  });

  it("size por breakpoint: lg no celular e md de md: em diante", () => {
    render(<Chip size={{ base: "lg", md: "md" }}>Pago</Chip>);

    const chip = screen.getByText("Pago").parentElement;
    expect(chip).toHaveClass(
      "rounded-[calc(var(--chip-h)/2)]",
      "md:rounded-xl",
      "md:py-(--chip-py)",
    );
  });

  it("no stamp o lg muda só a altura: a letra segue a do carimbo", () => {
    render(
      <Chip variant="stamp" size="lg">
        AO VIVO
      </Chip>,
    );

    const chip = screen.getByText("AO VIVO").parentElement;
    expect(chip).toHaveClass("text-label", "rounded-[calc(var(--chip-h)/2)]");
    expect(chip).not.toHaveClass("text-title");
  });

  it("o padrão do KitDefaults (chave Chip) vale; a instância vence", () => {
    render(
      <KitDefaults value={{ Chip: { size: "lg" } }}>
        <Chip>Padrão</Chip>
        <Chip size="md">Instância</Chip>
      </KitDefaults>,
    );

    expect(screen.getByText("Padrão").parentElement).toHaveClass("text-title");
    expect(screen.getByText("Instância").parentElement).toHaveClass("text-ui");
  });

  it("{ mobile: lg } compõe com o padrão do KitDefaults (o md da peça preenche o meio)", () => {
    render(
      <KitDefaults value={{ Chip: { size: { lg: "lg" } } }}>
        <Chip size={{ mobile: "lg" }}>Pago</Chip>
      </KitDefaults>,
    );

    // lg no celular, md de md: (o padrão da peça) e lg de lg: (o do KitDefaults).
    const chip = screen.getByText("Pago").parentElement;
    expect(chip).toHaveClass(
      "rounded-[calc(var(--chip-h)/2)]",
      "md:rounded-xl",
      "lg:rounded-[calc(var(--chip-h)/2)]",
    );
  });
});

describe("Chip: size lg e o Button lg", () => {
  it("a altura do lg é a do buttonHeights.lg (mesma tabela de números)", () => {
    const [mobile, desktop] = [/(?:^|\s)h-(\d+)/, /sm:h-(\d+)/].map(
      (re) => re.exec(buttonHeights.lg.height)?.[1],
    );
    render(<Chip size="lg">Pago</Chip>);

    expect(screen.getByText("Pago").parentElement).toHaveClass(
      `[--chip-h:calc(var(--spacing)*${mobile})]`,
      `sm:[--chip-h:calc(var(--spacing)*${desktop})]`,
    );
  });
});
