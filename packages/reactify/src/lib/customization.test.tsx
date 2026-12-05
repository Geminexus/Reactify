import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { renderSlot, resolvePartClass, type ClassNames, type Slot } from "./customization";

interface InvoiceVars {
  number: string;
}

// Desenha o slot dado com o padrão "Fatura padrão", dentro de um contêiner.
function renderInvoiceSlot(slot: Slot<InvoiceVars> | undefined) {
  return render(
    <div data-testid="host">
      {renderSlot(slot, { number: "F-2031" }, () => (
        <span>Fatura padrão</span>
      ))}
    </div>,
  );
}

describe("renderSlot", () => {
  it("sem slot, desenha o padrão", () => {
    renderInvoiceSlot(undefined);
    expect(screen.getByText("Fatura padrão")).toBeInTheDocument();
  });

  it("com um nó, desenha o nó no lugar do padrão", () => {
    renderInvoiceSlot(<strong>Fatura trocada</strong>);
    expect(screen.getByText("Fatura trocada")).toBeInTheDocument();
    expect(screen.queryByText("Fatura padrão")).not.toBeInTheDocument();
  });

  it("com uma função, ela recebe as variáveis e pode embrulhar o padrão", () => {
    renderInvoiceSlot((vars, renderDefault) => (
      <p>
        <span>Nota {vars.number}</span>
        {renderDefault()}
      </p>
    ));
    expect(screen.getByText("Nota F-2031")).toBeInTheDocument();
    expect(screen.getByText("Fatura padrão")).toBeInTheDocument();
  });

  it("null não desenha nada", () => {
    renderInvoiceSlot(null);
    expect(screen.getByTestId("host")).toBeEmptyDOMElement();
  });
});

describe("resolvePartClass", () => {
  interface DeliveryState {
    late: boolean;
  }

  it("string passa como veio; função recebe o estado; ausente fica undefined", () => {
    const state: DeliveryState = { late: true };
    expect(resolvePartClass<DeliveryState>("delivery-row", state)).toBe("delivery-row");
    expect(resolvePartClass<DeliveryState>(({ late }) => (late ? "late" : undefined), state)).toBe(
      "late",
    );
    expect(resolvePartClass<DeliveryState>(undefined, state)).toBeUndefined();
  });

  it("função por parte só compila na peça que declara o estado", () => {
    const stateful: ClassNames<"row", DeliveryState> = { row: ({ late }) => (late ? "late" : "") };
    const plain: ClassNames<"row"> = {
      // @ts-expect-error peça sem estado só aceita string por parte
      row: () => "late",
    };
    void plain;
    expect(resolvePartClass(stateful.row, { late: true })).toBe("late");
  });
});
