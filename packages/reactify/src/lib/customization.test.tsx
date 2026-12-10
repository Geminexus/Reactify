import { createRef, type CSSProperties, type Ref } from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import {
  mergeSlotProps,
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type Slot,
  type SlotProps,
} from "./customization";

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

describe("mergeSlotProps", () => {
  interface ChipLikeProps {
    variant?: "flat" | "tonal";
    size?: string | null;
    className?: string;
    classNames?: Record<string, string | ((state: { late: boolean }) => string | undefined)>;
    slots?: Record<string, unknown>;
    style?: CSSProperties;
    ref?: Ref<HTMLElement>;
    onClick?: (label: string) => void;
  }

  it("sem camada definida, devolve objeto vazio; com uma só, devolve a própria camada", () => {
    const only = { variant: "tonal" } as const;
    expect(mergeSlotProps<ChipLikeProps>(undefined, undefined)).toEqual({});
    expect(mergeSlotProps<ChipLikeProps>(undefined, only)).toBe(only);
  });

  it("valor: vence a camada mais forte que define; undefined não conta, null conta", () => {
    expect(
      mergeSlotProps<ChipLikeProps>(
        { variant: "flat", size: "md" },
        { variant: "tonal", size: null },
        { variant: undefined, size: undefined },
      ),
    ).toEqual({ variant: "tonal", size: null });
  });

  it("className soma pelo cn, a mais forte por último", () => {
    expect(
      mergeSlotProps<ChipLikeProps>({ className: "p-2 text-body" }, { className: "p-6" }),
    ).toEqual({ className: "text-body p-6" });
  });

  it("classNames soma parte a parte, strings pelo cn", () => {
    expect(
      mergeSlotProps<ChipLikeProps>(
        { classNames: { label: "px-2", icon: "size-4" } },
        { classNames: { label: "px-4" } },
      ).classNames,
    ).toEqual({ label: "px-4", icon: "size-4" });
  });

  it("classNames com função em qualquer camada vira função que avalia cada camada", () => {
    const merged = mergeSlotProps<ChipLikeProps>(
      {
        classNames: { label: ({ late }: { late: boolean }) => (late ? "text-danger" : undefined) },
      },
      { classNames: { label: "font-bold" } },
    ).classNames?.label;
    expect(typeof merged).toBe("function");
    expect((merged as (state: { late: boolean }) => string)({ late: true })).toBe(
      "text-danger font-bold",
    );
    expect((merged as (state: { late: boolean }) => string)({ late: false })).toBe("font-bold");
  });

  it("slots: parte a parte, vence a mais forte que define, null conta", () => {
    expect(
      mergeSlotProps<ChipLikeProps>(
        { slots: { icon: "A", title: "T" } },
        { slots: { icon: null, title: undefined } },
      ).slots,
    ).toEqual({ icon: null, title: "T" });
  });

  it("slotProps: subpeça a subpeça, pelas mesmas regras (o filterOptions da DataTable)", () => {
    type Panel = { slotProps?: Record<string, { className?: string; title?: string }> };
    expect(
      mergeSlotProps<Panel>(
        { slotProps: { card: { className: "a", title: "Filtros" }, dialog: { title: "D" } } },
        { slotProps: { card: { className: "b" } } },
      ).slotProps,
    ).toEqual({ card: { className: "a b", title: "Filtros" }, dialog: { title: "D" } });
  });

  it("on…: encadeadas, a camada mais forte primeiro, todas rodam", () => {
    const calls: string[] = [];
    const merged = mergeSlotProps<ChipLikeProps>(
      { onClick: (label) => calls.push(`fraca:${label}`) },
      { onClick: (label) => calls.push(`forte:${label}`) },
    );
    merged.onClick?.("x");
    expect(calls).toEqual(["forte:x", "fraca:x"]);
  });

  it("style: raso por propriedade, vence a mais forte", () => {
    expect(
      mergeSlotProps<ChipLikeProps>(
        { style: { color: "red", margin: 1 } },
        { style: { color: "blue" } },
      ).style,
    ).toEqual({ color: "blue", margin: 1 });
  });

  it("ref: composta, todas recebem o elemento (função e objeto)", () => {
    const received: Array<HTMLElement | null> = [];
    const object = createRef<HTMLElement>();
    const ref = mergeSlotProps<ChipLikeProps>(
      {
        ref: (element) => {
          received.push(element);
        },
      },
      { ref: object },
    ).ref as (element: HTMLElement | null) => void;
    const element = document.createElement("span");
    ref(element);
    expect(received).toEqual([element]);
    expect(object.current).toBe(element);
  });

  it("ref única volta idêntica; a limpeza composta chama as limpezas", () => {
    const single = createRef<HTMLElement>();
    expect(mergeSlotProps<ChipLikeProps>(undefined, { ref: single }).ref).toBe(single);
    const cleaned: string[] = [];
    const object = createRef<HTMLElement>();
    const composed = mergeSlotProps<ChipLikeProps>(
      {
        ref: () => () => {
          cleaned.push("a");
        },
      },
      { ref: object },
    ).ref as (element: HTMLElement | null) => () => void;
    const cleanup = composed(document.createElement("span"));
    cleanup();
    expect(cleaned).toEqual(["a"]);
    expect(object.current).toBeNull();
  });

  it("subpeça fora do mapa não compila", () => {
    // @ts-expect-error `dialog` não está no mapa
    const props: SlotProps<{ pagination: { density: string } }> = { dialog: {} };
    void props;
  });
});
