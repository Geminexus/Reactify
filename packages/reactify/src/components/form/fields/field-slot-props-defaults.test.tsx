import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { AutocompleteField } from "./autocomplete-field";
import { SelectField } from "./select-field";
import { TextField } from "./text-field";

const products = [
  { value: 1, label: "Caneca" },
  { value: 2, label: "Luminária" },
];

// O `slotProps` dos campos pelos padrões: a chave do campo (`SelectField`,
// `AutocompleteField`) e a da moldura (`Field`), sob o da config.
describe("slotProps dos campos no KitDefaults", () => {
  it("SelectField.slotProps.listItem chega à opção padrão e soma ao da config", () => {
    render(
      <KitDefaults
        value={{ SelectField: { slotProps: { listItem: { className: "opcao-padrao" } } } }}
      >
        <SelectField
          label="Produto"
          options={products}
          defaultOpen
          slotProps={{ listItem: { className: "opcao-local" } }}
        />
      </KitDefaults>,
    );

    const option = screen.getByRole("option", { name: "Caneca" });
    const item = option.querySelector(".opcao-padrao") ?? option.closest(".opcao-padrao");
    expect(item).not.toBeNull();
    expect(item).toHaveClass("opcao-local");
  });

  it("AutocompleteField.slotProps.chip chega ao chip de cada escolha", () => {
    render(
      <KitDefaults
        value={{ AutocompleteField: { slotProps: { chip: { className: "chip-padrao" } } } }}
      >
        <AutocompleteField label="Produtos" multiple options={products} defaultValue={[1]} />
      </KitDefaults>,
    );

    expect(screen.getByText("Caneca").closest(".chip-padrao")).not.toBeNull();
  });

  it("Field.slotProps.popover chega ao popover dos demais erros", async () => {
    render(
      <KitDefaults value={{ Field: { slotProps: { popover: { className: "erros-padrao" } } } }}>
        <TextField label="Código do pedido" error={["Código longo demais", "Só números"]} />
      </KitDefaults>,
    );

    await userEvent.click(screen.getByRole("button", { name: /1/ }));

    expect(await screen.findByRole("dialog")).toHaveClass("erros-padrao");
  });
});
