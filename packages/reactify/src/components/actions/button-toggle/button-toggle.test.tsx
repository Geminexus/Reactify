import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ButtonToggle, type ButtonToggleProps } from "./button-toggle";
import { KitDefaults } from "../../../lib/kit-defaults";
import { buttonSizeTables } from "../button/button-parts";
import { densityTables } from "../../../lib/density-tables";
import type { KitBreakpointName } from "../../../lib/breakpoints";
import { matchesWidth, stubMatchMedia } from "../../../test/match-media";

describe("ButtonToggle", () => {
  it("iconOnly usa o label como nome", () => {
    render(
      <ButtonToggle
        label="Exibição"
        iconOnly
        defaultValue={["lista"]}
        items={[
          { value: "lista", label: "Lista", icon: <svg /> },
          { value: "grade", label: "Grade", icon: <svg /> },
        ]}
      />,
    );

    expect(screen.getByRole("group", { name: "Exibição" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lista" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Grade" })).toHaveAttribute("aria-pressed", "false");
  });

  it("setas chegam ao item com motivo e Tab sai do grupo", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ButtonToggle
          label="Exibição"
          iconOnly
          defaultValue={["lista"]}
          items={[
            { value: "lista", label: "Lista", icon: <svg /> },
            { value: "mapa", label: "Mapa", icon: <svg />, disabled: "Sem endereço cadastrado" },
          ]}
        />
        <button type="button">Exportar</button>
      </>,
    );

    await user.tab();
    expect(screen.getByRole("button", { name: "Lista" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Mapa" })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("button", { name: "Exportar" })).toHaveFocus();
  });

  it("block divide a largura por igual e prop do Button não vai ao DOM", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    onTestFinished(() => error.mockRestore());
    const items = [
      { value: "a", label: "Dia" },
      { value: "b", label: "Semana" },
    ];
    const { rerender } = render(<ButtonToggle label="Período" items={items} block />);
    expect(screen.getByRole("group")).toHaveClass("w-full");
    expect(screen.getByRole("button", { name: "Dia" })).toHaveClass("flex-1");

    // `fullWidth` não existe no grupo: avisa e não chega ao DOM.
    const loose = { fullWidth: true } as unknown as Partial<ButtonToggleProps>;
    rerender(<ButtonToggle label="Período" items={items} {...loose} />);
    expect(screen.getByRole("group")).not.toHaveAttribute("fullwidth");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`fullWidth`"));
  });

  it("mandatory sem valor inicial avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ButtonToggle
        label="Ordem dos pedidos"
        mandatory
        items={[
          { value: "recentes", label: "Recentes" },
          { value: "antigos", label: "Antigos" },
        ]}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("ButtonToggle.value"));
    error.mockRestore();
  });

  it("valor fora dos items avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ButtonToggle
        label="Período das entregas"
        defaultValue={["60"]}
        items={[
          { value: "7", label: "7 dias" },
          { value: "30", label: "30 dias" },
        ]}
      />,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining('"60"'));
    error.mockRestore();
  });

  it("item desabilitado com motivo descreve o motivo", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ButtonToggle
        label="Período"
        defaultValue={["30"]}
        onValueChange={onValueChange}
        items={[
          { value: "30", label: "30 dias" },
          { value: "365", label: "12 meses", disabled: "Disponível no plano anual" },
        ]}
      />,
    );
    const year = screen.getByRole("button", { name: "12 meses" });

    expect(year).toHaveAccessibleDescription("Indisponível: Disponível no plano anual");

    await user.click(year);

    expect(year).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("setas e End passam pelo item com motivo na ponta do grupo", async () => {
    const user = userEvent.setup();
    render(
      <ButtonToggle
        label="Período"
        defaultValue={["7"]}
        items={[
          { value: "7", label: "7 dias" },
          { value: "30", label: "30 dias" },
          { value: "365", label: "12 meses", disabled: "Disponível no plano anual" },
        ]}
      />,
    );
    const first = screen.getByRole("button", { name: "7 dias" });
    const last = screen.getByRole("button", { name: "12 meses" });

    await user.tab();
    await user.keyboard("{End}");
    expect(last).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(first).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(last).toHaveFocus();

    await user.keyboard("{End}");
    expect(last).toHaveFocus();
  });
});

describe("ButtonToggle rolagem", () => {
  afterEach(() => vi.restoreAllMocks());

  const items = [
    { value: "7", label: "7 dias" },
    { value: "30", label: "30 dias" },
    { value: "90", label: "90 dias" },
  ];

  // O jsdom não faz layout: o trilho tem 100px de vista e 300px de conteúdo.
  function stubTrack(scrollLeft: number) {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, "scrollLeft", "get").mockReturnValue(scrollLeft);
  }

  it("com item escondido antes, a raiz leva data-scroll-start", () => {
    stubTrack(100);
    render(<ButtonToggle label="Período" items={items} defaultValue={["30"]} />);

    const root = screen.getByRole("group", { name: "Período" });
    expect(root).toHaveAttribute("data-scroll-start");
    expect(root).toHaveAttribute("data-scroll-end");
  });

  it("no começo da rolagem, só há data-scroll-end", () => {
    stubTrack(0);
    render(<ButtonToggle label="Período" items={items} defaultValue={["7"]} />);

    const root = screen.getByRole("group", { name: "Período" });
    expect(root).not.toHaveAttribute("data-scroll-start");
    expect(root).toHaveAttribute("data-scroll-end");
  });

  it("o marcado entra à vista na montagem sem animar e, depois, pelo CSS (suave)", async () => {
    stubTrack(0);
    // Trilho de 0 a 100 e itens de 100px lado a lado.
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
      this: Element,
    ) {
      const index = [...(this.parentElement?.children ?? [])].indexOf(this);
      const left = this.getAttribute("data-slot") === "button-toggle-track" ? 0 : 100 * index;
      return DOMRect.fromRect({ x: left, y: 0, width: 100, height: 0 });
    });
    // O jsdom não implementa a rolagem programática: troca e devolve o método.
    const originalScrollBy = HTMLElement.prototype.scrollBy;
    onTestFinished(() => {
      HTMLElement.prototype.scrollBy = originalScrollBy;
    });
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    const user = userEvent.setup();
    render(<ButtonToggle label="Período" items={items} defaultValue={["90"]} />);

    expect(scrollBy).toHaveBeenLastCalledWith({ left: 200, behavior: "instant" });

    await user.click(screen.getByRole("button", { name: "30 dias" }));

    expect(scrollBy).toHaveBeenLastCalledWith({ left: 100 });
  });

  it("o trilho contém os itens e recebe classNames.track", () => {
    stubTrack(0);
    render(
      <ButtonToggle
        label="Período"
        items={items}
        variant="outlined"
        classNames={{ track: "meu-trilho" }}
      />,
    );

    const frame = screen.getByRole("group", { name: "Período" });
    const track = frame.querySelector('[data-slot="button-toggle-track"]');
    expect(track).not.toBeNull();
    expect(track).not.toBe(frame);
    expect(track).toHaveClass("meu-trilho");
    expect(track).toContainElement(screen.getByRole("button", { name: "7 dias" }));
  });

  it("o onScroll de quem usa dispara no trilho que rola", () => {
    stubTrack(0);
    let target: EventTarget | null = null;
    const onScroll = vi.fn((event: { currentTarget: EventTarget }) => {
      target = event.currentTarget;
    });
    render(<ButtonToggle label="Período" items={items} onScroll={onScroll} />);

    const track = screen
      .getByRole("group", { name: "Período" })
      .querySelector('[data-slot="button-toggle-track"]')!;
    fireEvent.scroll(track);
    expect(onScroll).toHaveBeenCalledTimes(1);
    expect(target).toBe(track);
  });
});

describe("ButtonToggle por breakpoint", () => {
  afterEach(() => vi.unstubAllGlobals());

  const views = [
    { value: "lista", label: "Lista", icon: <svg data-testid="icone-lista" /> },
    { value: "grade", label: "Grade", icon: <svg /> },
  ];

  it("density por breakpoint resolve a altura de cada item pela tabela", () => {
    render(
      <ButtonToggle
        label="Exibição"
        density={{ base: "compact", md: "comfortable" }}
        defaultValue={["lista"]}
        items={views}
      />,
    );
    expect(screen.getByRole("button", { name: "Lista" })).toHaveClass("h-8", "md:h-10");
  });

  it("density no celular volta, acima, à densidade do KitDefaults", () => {
    render(
      <KitDefaults value={{ ButtonToggle: { density: "comfortable" } }}>
        <ButtonToggle
          label="Exibição"
          density={{ mobile: "compact" }}
          defaultValue={["lista"]}
          items={views}
        />
      </KitDefaults>,
    );
    expect(screen.getByRole("button", { name: "Lista" })).toHaveClass("h-8", "md:h-10");
  });

  it.each([
    [390, false],
    [1280, true],
  ])("iconOnly só no celular, em %ipx: rótulo à vista é %s", (width, labelShown) => {
    stubMatchMedia((query) => matchesWidth(query, width));
    render(
      <ButtonToggle
        label="Exibição"
        iconOnly={{ mobile: true }}
        defaultValue={["lista"]}
        items={views}
      />,
    );
    const item = screen.getByRole("button", { name: "Lista" });
    expect(screen.getByTestId("icone-lista")).toBeInTheDocument();
    expect(item.textContent?.includes("Lista")).toBe(labelShown);
  });

  it("iconOnly só no celular: no servidor sai o da base, só com os ícones", () => {
    const html = renderToString(
      <ButtonToggle
        label="Exibição"
        iconOnly={{ mobile: true }}
        defaultValue={["lista"]}
        items={views}
      />,
    );
    expect(html).toContain('data-testid="icone-lista"');
    expect(html).not.toMatch(/>Lista</);
  });

  it("iconOnly em algum breakpoint com item sem ícone avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ButtonToggle
        label="Período"
        iconOnly={{ lg: true }}
        items={[{ value: "pedidos-30", label: "30 dias" }]}
      />,
    );
    expect(error.mock.calls.map(([message]) => String(message))).toEqual([
      expect.stringContaining('o item "pedidos-30" não tem `icon`'),
    ]);
    error.mockRestore();
  });

  it.each(["variant", "color", "disabled"])("%s por breakpoint avisa e fica no padrão", (prop) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const props = { [prop]: { mobile: "tonal" } } as unknown as Partial<ButtonToggleProps>;
    render(<ButtonToggle label="Exibição" items={views} {...props} />);
    expect(screen.getByRole("group", { name: "Exibição" })).toHaveAttribute(
      "data-variant",
      "outlined",
    );
    expect(screen.getByRole("button", { name: "Lista" })).toBeEnabled();
    expect(error.mock.calls.map(([message]) => String(message))).toEqual([
      expect.stringMatching(new RegExp(`^ButtonToggle\\.${prop}: não aceita valor por breakpoint`)),
    ]);
    error.mockRestore();
  });

  it("a escala `control` da densidade repete a altura dos tamanhos do Button", () => {
    const sizeOf = { compact: "sm", default: "md", comfortable: "lg" } as const;
    for (const scope of ["screen", "container"] as const) {
      for (const [breakpoint, row] of Object.entries(buttonSizeTables[scope])) {
        const control = densityTables.control[scope][breakpoint as KitBreakpointName];
        // O `md` do Button segue a densidade da subárvore (a variável), então só
        // o `compact` e o `comfortable` repetem a tabela fixa do Button.
        for (const density of ["compact", "comfortable"] as const) {
          expect(control[density]).toBe(row[sizeOf[density]]);
        }
        expect(row.md).toContain("h-(--density-control-height)");
      }
    }
  });

  it("iconOnly com rótulo em nó usa o textValue como nome", () => {
    render(
      <ButtonToggle
        label="Exibição"
        iconOnly
        items={[{ value: "lista", label: <b>Lista</b>, textValue: "Lista", icon: <svg /> }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Lista" })).toBeInTheDocument();
  });

  it("rótulo em nó sem textValue no iconOnly avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ButtonToggle
        label="Exibição"
        iconOnly
        items={[{ value: "sem-texto", label: <b>Lista</b>, icon: <svg /> }]}
      />,
    );
    expect(error.mock.calls.map(([message]) => String(message))).toEqual([
      expect.stringContaining("rótulo que não é texto pede `textValue`"),
    ]);
    error.mockRestore();
  });

  it("itemProps chega ao botão; o kit vence no estado", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <ButtonToggle
        label="Exibição"
        items={[{ value: "lista", label: "Lista" }]}
        itemProps={(item) => ({
          "data-testid": `item-${item.value}`,
          "aria-pressed": "true",
          onClick,
        })}
      />,
    );
    const item = screen.getByTestId("item-lista");
    expect(item).toHaveAttribute("aria-pressed", "false");
    await user.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("rótulo em nó sem iconOnly não avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ButtonToggle label="Exibição" items={[{ value: "lista", label: <b>Lista</b> }]} />);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("slotProps.tooltip chega à dica do item só ícone", async () => {
    const user = userEvent.setup();
    render(
      <ButtonToggle
        label="Exibição"
        iconOnly
        slotProps={{ tooltip: { className: "dica-do-app" } }}
        items={[{ value: "lista", label: "Lista", icon: <svg /> }]}
      />,
    );
    await user.hover(screen.getByRole("button", { name: "Lista" }));
    expect(await screen.findByText("Lista", { selector: ".dica-do-app" })).toBeInTheDocument();
  });

  // A marca deslizante do trilho, com a medida simulada (o jsdom não tem layout).
  describe("marca deslizante", () => {
    const boxes: Record<string, { left: number; width: number }> = {
      Dia: { left: 2, width: 40 },
      Semana: { left: 44, width: 70 },
    };
    const stubLayout = () => {
      const spy = vi
        .spyOn(HTMLElement.prototype, "getBoundingClientRect")
        .mockImplementation(function (this: HTMLElement) {
          const box = boxes[this.textContent ?? ""] ?? { left: 0, width: 200 };
          return new DOMRect(box.left, 0, box.width, 32);
        });
      onTestFinished(() => spy.mockRestore());
    };
    const periods = [
      { value: "dia", label: "Dia" },
      { value: "semana", label: "Semana" },
    ];
    const mark = () => document.querySelector<HTMLElement>("[data-slot=button-toggle-indicator]");

    it("cobre o item marcado, que deixa de desenhar o próprio fundo, e desliza na troca", async () => {
      stubLayout();
      const user = userEvent.setup();
      render(
        <ButtonToggle label="Período" variant="tonal" items={periods} defaultValue={["dia"]} />,
      );
      expect(mark()).toHaveStyle({ width: "40px", transform: "translate(2px, 0px)" });
      // A primeira medida não anima: a marca nasce no lugar.
      expect(mark()?.className).not.toContain("transition");
      expect(screen.getByRole("button", { name: "Dia" })).not.toHaveClass("bg-card");

      await user.click(screen.getByRole("button", { name: "Semana" }));
      expect(mark()).toHaveStyle({ width: "70px", transform: "translate(44px, 0px)" });
      expect(mark()?.className).toContain("transition");
      expect(screen.getByRole("button", { name: "Semana" })).not.toHaveClass("bg-card");
    });

    it("sem medida (servidor) ou com `multiple`, o item marcado desenha o próprio relevo", () => {
      render(
        <ButtonToggle label="Período" variant="tonal" items={periods} defaultValue={["dia"]} />,
      );
      expect(mark()).toBeNull();
      expect(screen.getByRole("button", { name: "Dia" })).toHaveClass("bg-card");

      stubLayout();
      render(
        <ButtonToggle
          label="Dias"
          variant="tonal"
          multiple
          items={periods}
          defaultValue={["dia", "semana"]}
        />,
      );
      expect(mark()).toBeNull();
    });
  });
});
