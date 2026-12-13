import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ChipGroup, type ChipGroupItem } from "./chip-group";

const statuses: ChipGroupItem[] = [
  { value: "pago", label: "Pago" },
  { value: "enviado", label: "Enviado" },
  { value: "entregue", label: "Entregue" },
];

describe("ChipGroup", () => {
  it("setas movem o foco e Tab sai do grupo", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ChipGroup label="Status do pedido" items={statuses} />
        <button type="button">Aplicar filtros</button>
      </>,
    );

    await user.tab();
    expect(screen.getByRole("button", { name: "Pago" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Enviado" })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole("button", { name: "Aplicar filtros" })).toHaveFocus();
  });

  it("Espaço marca e desmarca com aria-pressed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ChipGroup label="Status do pedido" items={statuses} onValueChange={onValueChange} />);
    const paid = screen.getByRole("button", { name: "Pago" });

    await user.tab();
    await user.keyboard(" ");
    expect(paid).toHaveAttribute("aria-pressed", "true");
    expect(onValueChange).toHaveBeenLastCalledWith(["pago"]);

    await user.keyboard(" ");
    expect(paid).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("mandatory não desmarca o último", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChipGroup
        label="Status do pedido"
        items={statuses}
        defaultValue={["pago"]}
        mandatory
        onValueChange={onValueChange}
      />,
    );
    const paid = screen.getByRole("button", { name: "Pago" });

    await user.click(paid);

    expect(paid).toHaveAttribute("aria-pressed", "true");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("chip desabilitado com motivo descreve o motivo e não marca", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChipGroup
        label="Status do pedido"
        onValueChange={onValueChange}
        items={[
          { value: "pago", label: "Pago" },
          { value: "estornado", label: "Estornado", disabled: "Só para pedidos pagos no cartão" },
        ]}
      />,
    );
    const refunded = screen.getByRole("button", { name: "Estornado" });

    expect(refunded).toHaveAccessibleDescription("Indisponível: Só para pedidos pagos no cartão");

    await user.click(refunded);

    expect(refunded).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("ArrowRight no último chip, com motivo, volta ao primeiro", async () => {
    const user = userEvent.setup();
    render(
      <ChipGroup
        label="Status do pedido"
        items={[
          ...statuses,
          { value: "estornado", label: "Estornado", disabled: "Só para pedidos pagos no cartão" },
        ]}
      />,
    );

    await user.tab();
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Estornado" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Pago" })).toHaveFocus();
  });

  it("disabled bloqueia o grupo todo", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChipGroup
        label="Status do pedido"
        items={statuses}
        disabled
        onValueChange={onValueChange}
      />,
    );

    for (const chip of screen.getAllByRole("button")) expect(chip).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Pago" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("multiple marca dois, e com mandatory não desmarca o último", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChipGroup
        label="Status do pedido"
        items={statuses}
        multiple
        mandatory
        onValueChange={onValueChange}
      />,
    );
    const paid = screen.getByRole("button", { name: "Pago" });
    const shipped = screen.getByRole("button", { name: "Enviado" });

    await user.click(paid);
    await user.click(shipped);
    expect(paid).toHaveAttribute("aria-pressed", "true");
    expect(shipped).toHaveAttribute("aria-pressed", "true");
    expect(onValueChange).toHaveBeenLastCalledWith(["pago", "enviado"]);

    await user.click(paid);
    expect(paid).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).toHaveBeenLastCalledWith(["enviado"]);

    onValueChange.mockClear();
    await user.click(shipped);
    expect(shipped).toHaveAttribute("aria-pressed", "true");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("sem multiple marcar outro troca a seleção", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChipGroup
        label="Status do pedido"
        items={statuses}
        defaultValue={["pago"]}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Enviado" }));

    expect(screen.getByRole("button", { name: "Enviado" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Pago" })).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).toHaveBeenCalledWith(["enviado"]);
  });

  it("rótulo em nó leva o textValue como nome acessível", () => {
    render(
      <ChipGroup
        label="Status do pedido"
        items={[
          {
            value: "pago",
            label: (
              <span>
                Pago <b>12</b>
              </span>
            ),
            textValue: "Pago",
          },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Pago" })).toBeInTheDocument();
  });

  it("itemProps chega ao botão; o kit vence no estado e os eventos encadeiam", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <ChipGroup
        label="Status do pedido"
        items={statuses}
        itemProps={(item, state) => ({
          "data-testid": `chip-${item.value}`,
          "data-seen-pressed": String(state.pressed),
          "aria-pressed": "true",
          onClick,
        })}
      />,
    );
    const paid = screen.getByTestId("chip-pago");
    expect(paid).toHaveAttribute("aria-pressed", "false");
    await user.click(paid);
    expect(paid).toHaveAttribute("aria-pressed", "true");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(paid).toHaveAttribute("data-seen-pressed", "true");
  });

  it("slotProps.chip troca o estilo do chip solto", () => {
    render(<ChipGroup label="Status" items={statuses} slotProps={{ chip: { variant: "text" } }} />);
    expect(screen.getByRole("button", { name: "Pago" })).toHaveAttribute("data-variant", "text");
  });

  it("slotProps.chip.color vale para o chip marcado", () => {
    render(
      <ChipGroup
        label="Status"
        items={statuses}
        defaultValue={["pago"]}
        slotProps={{ chip: { color: "success" } }}
      />,
    );
    expect(screen.getByRole("button", { name: "Pago" })).toHaveAttribute("data-color", "success");
    expect(screen.getByRole("button", { name: "Enviado" })).toHaveAttribute(
      "data-color",
      "neutral",
    );
  });
});

describe("ChipGroup: size", () => {
  it("repassa o size a cada chip", () => {
    render(<ChipGroup label="Status do pedido" items={statuses} size="lg" />);

    expect(screen.getByRole("button", { name: "Pago" })).toHaveClass("text-title");
  });

  it("slotProps.chip.size vence o do grupo", () => {
    render(
      <ChipGroup
        label="Status do pedido"
        items={statuses}
        size="lg"
        slotProps={{ chip: { size: "md" } }}
      />,
    );

    expect(screen.getByRole("button", { name: "Pago" })).toHaveClass("text-ui");
  });

  it("density { mobile: compact } dá o compact na base e a subárvore acima do celular", () => {
    render(<ChipGroup label="Status do pedido" items={statuses} density={{ mobile: "compact" }} />);
    const chip = screen.getByRole("button", { name: "Pago" });

    expect(chip).toHaveClass("gap-(--density-compact-chip-gap)");
    expect(chip).toHaveClass("md:gap-(--density-chip-gap)");
    expect(chip).not.toHaveClass("md:gap-(--density-default-chip-gap)");
  });
});

describe("ChipGroup: wrap", () => {
  it("quebra por padrão e, com wrap={false}, vira uma linha que rola com os chips inteiros", () => {
    const { rerender } = render(<ChipGroup label="Status do pedido" items={statuses} />);
    const group = screen.getByRole("group", { name: "Status do pedido" });
    expect(group).toHaveClass("flex-wrap");
    expect(group).not.toHaveClass("overflow-x-auto");

    rerender(<ChipGroup label="Status do pedido" items={statuses} wrap={false} />);
    expect(group).toHaveClass("flex-nowrap", "overflow-x-auto", "*:shrink-0");
  });

  it("wrap por breakpoint volta a quebrar acima dele", () => {
    render(
      <ChipGroup label="Status do pedido" items={statuses} wrap={{ base: false, md: true }} />,
    );
    const group = screen.getByRole("group", { name: "Status do pedido" });
    expect(group).toHaveClass("flex-nowrap", "md:flex-wrap", "md:overflow-x-visible");
  });
});
