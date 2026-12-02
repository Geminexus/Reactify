import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, renderHook, screen } from "@testing-library/react";
import { z } from "zod";

import { KitDefaults, useKitDefaults } from "./kit-defaults";
import { KitProvider } from "./kit-provider";
import { Button, type ButtonProps } from "../components/actions/button/button";
import { Chip } from "../components/content/chip/chip";
import { Pagination } from "../components/navigation/pagination/pagination";
import { StatusBadge } from "../components/data/status-badge/status-badge";
import { FormBuilder } from "../components/form/form-builder";

// Monta a árvore de padrões dada, de fora para dentro: os `defaults` do
// provider e depois cada `KitDefaults`.
function tree(
  providerDefaults: KitDefaults | undefined,
  ...levels: KitDefaults[]
): (props: { children: ReactNode }) => ReactNode {
  return function Wrapper({ children }) {
    const inner = levels.reduceRight<ReactNode>(
      (child, value) => <KitDefaults value={value}>{child}</KitDefaults>,
      children,
    );
    return <KitProvider defaults={providerDefaults}>{inner}</KitProvider>;
  };
}

function resolveButton(
  props: { variant?: "flat" | "tonal" | "text" },
  wrapper?: ReturnType<typeof tree>,
) {
  return renderHook(() => useKitDefaults("Button", props), { wrapper }).result.current;
}

describe("useKitDefaults", () => {
  it("sem provider nem KitDefaults, devolve as props como vieram", () => {
    const props: ButtonProps = { size: "sm" };
    expect(renderHook(() => useKitDefaults("Button", props)).result.current).toEqual({
      size: "sm",
    });
  });

  it("segue a precedência: prop, KitDefaults interno, externo, provider", () => {
    const wrapper = tree(
      { Button: { variant: "flat", color: "primary", rounded: "full" } },
      { Button: { variant: "tonal", color: "success" } },
      { Button: { variant: "text" } },
    );
    expect(resolveButton({ variant: "flat" }, wrapper)).toEqual({
      variant: "flat",
      color: "success",
      rounded: "full",
    });
    expect(resolveButton({}, wrapper)).toEqual({
      variant: "text",
      color: "success",
      rounded: "full",
    });
  });

  it("no mesmo nível, a chave do componente vence a global", () => {
    const wrapper = tree({
      global: { variant: "text", rounded: "xs" },
      Button: { variant: "tonal" },
    });
    expect(resolveButton({}, wrapper)).toEqual({ variant: "tonal", rounded: "xs" });
  });

  it("a global de um nível interno vence a chave do componente de um nível externo", () => {
    const wrapper = tree({ Button: { variant: "tonal" } }, { global: { variant: "text" } });
    expect(resolveButton({}, wrapper)).toEqual({ variant: "text" });
  });

  it("a chave do componente num nível interno vence a global do provider", () => {
    const wrapper = tree({ global: { density: "compact" } }, { Card: { density: "comfortable" } });
    const { result } = renderHook(() => useKitDefaults("Card", {}), { wrapper });
    expect(result.current).toEqual({ density: "comfortable" });
  });

  it("aninhado mescla prop a prop: o que o interno não diz vem de fora", () => {
    const wrapper = tree(
      undefined,
      { Button: { variant: "tonal", color: "primary" }, global: { rounded: "lg" } },
      { Button: { color: "success" } },
    );
    expect(resolveButton({}, wrapper)).toEqual({
      variant: "tonal",
      color: "success",
      rounded: "lg",
    });
  });

  it("prop passada como undefined conta como não passada", () => {
    const wrapper = tree({ Button: { variant: "tonal" } });
    expect(resolveButton({ variant: undefined }, wrapper)).toEqual({ variant: "tonal" });
  });

  it("padrão undefined num nível interno não apaga o de fora", () => {
    const wrapper = tree({ Button: { variant: "tonal" } }, { Button: { variant: undefined } });
    expect(resolveButton({}, wrapper)).toEqual({ variant: "tonal" });
  });

  it("a global não alcança a prop de tipo próprio do componente", () => {
    const wrapper = tree({ global: { variant: "text", density: "compact" } });
    const { result } = renderHook(() => useKitDefaults("Card", {}), { wrapper });
    // `Card.variant` é `CardVariant`, sem `text`: só a densidade comum chega.
    expect(result.current).toEqual({ density: "compact" });
  });

  it("preenche só as props de vocabulário do componente", () => {
    const wrapper = tree({ global: { density: "compact", rounded: "full" } });
    const props: ButtonProps = { size: "lg" };
    const { result } = renderHook(() => useKitDefaults("Button", props), { wrapper });
    // O Button não tem densidade: a global dele só traz o raio.
    expect(result.current).toEqual({ size: "lg", rounded: "full" });
  });
});

describe("padrões nos componentes", () => {
  it("o Button sem variant usa o padrão do provider, e a prop escrita vence", () => {
    render(
      <KitProvider defaults={{ Button: { variant: "tonal", color: "primary" } }}>
        <Button>Salvar pedido</Button>
        <Button variant="flat">Emitir fatura</Button>
      </KitProvider>,
    );
    const save = screen.getByRole("button", { name: "Salvar pedido" });
    expect(save).toHaveAttribute("data-variant", "tonal");
    expect(save).toHaveAttribute("data-color", "primary");
    expect(screen.getByRole("button", { name: "Emitir fatura" })).toHaveAttribute(
      "data-variant",
      "flat",
    );
  });

  it("sem padrão, cada componente fica no próprio", () => {
    render(
      <>
        <Button>Cancelar</Button>
        <Chip>Atrasado</Chip>
      </>,
    );
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveAttribute(
      "data-variant",
      "outlined",
    );
    expect(screen.getByText("Atrasado").closest("[data-slot=chip]")).toHaveAttribute(
      "data-variant",
      "tonal",
    );
  });

  it("KitDefaults vale só para a subárvore", () => {
    render(
      <KitProvider>
        <KitDefaults value={{ Button: { variant: "text" } }}>
          <Button>Ver pedido</Button>
        </KitDefaults>
        <Button>Ver cliente</Button>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Ver pedido" })).toHaveAttribute(
      "data-variant",
      "text",
    );
    expect(screen.getByRole("button", { name: "Ver cliente" })).toHaveAttribute(
      "data-variant",
      "outlined",
    );
  });

  it("a chave Field vale para a moldura dos campos, e a config do campo vence", () => {
    const schema = z.object({ customer: z.string(), code: z.string() });
    render(
      <KitDefaults value={{ Field: { variant: "filled" } }}>
        <FormBuilder
          schema={schema}
          sections={[
            {
              fields: [
                { type: "text", name: "customer", label: "Cliente" },
                { type: "text", name: "code", label: "Código do pedido", variant: "outlined" },
              ],
            },
          ]}
          defaultValues={{ customer: "", code: "" }}
          onSubmit={vi.fn(async () => {})}
          submitLabel="Salvar"
        />
      </KitDefaults>,
    );
    const frameOf = (name: string) =>
      screen.getByRole("textbox", { name }).closest("[data-slot=field-box]");
    expect(frameOf("Cliente")).toHaveAttribute("data-variant", "filled");
    expect(frameOf("Código do pedido")).toHaveAttribute("data-variant", "outlined");
  });

  it("o StatusBadge segue a própria chave, não a do Chip em que se apoia", () => {
    render(
      <KitDefaults value={{ Chip: { variant: "outlined" } }}>
        <StatusBadge status="success" />
        <KitDefaults value={{ StatusBadge: { variant: "flat" } }}>
          <StatusBadge status="danger" />
        </KitDefaults>
      </KitDefaults>,
    );
    expect(screen.getByText("Concluído").closest("[data-slot=chip]")).toHaveAttribute(
      "data-variant",
      "tonal",
    );
    expect(screen.getByText("Com erro").closest("[data-slot=chip]")).toHaveAttribute(
      "data-variant",
      "flat",
    );
  });

  it("as peças internas não seguem a cor padrão do Button", () => {
    render(
      <KitProvider defaults={{ Button: { color: "primary" } }}>
        <Chip closable onClose={() => {}}>
          Status: enviado
        </Chip>
        <Pagination page={2} pageCount={3} onPageChange={() => {}} />
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Remover" })).toHaveAttribute(
      "data-color",
      "neutral",
    );
    expect(screen.getByRole("button", { name: "Página 2" })).toHaveAttribute(
      "data-color",
      "neutral",
    );
  });
});

describe("contrato dos padrões", () => {
  // Conferido pelo typecheck: cada linha deixa de ser erro se o tipo abrir.
  it("chave desconhecida, prop fora do vocabulário e valor errado não compilam", () => {
    const contract: KitDefaults[] = [
      // @ts-expect-error componente que não aceita padrões
      { Dialog: { variant: "flat" } },
      // @ts-expect-error prop fora do vocabulário do Card
      { Card: { color: "primary" } },
      // @ts-expect-error valor fora do tipo da prop das abas
      { Tabs: { variant: "tonal" } },
      // @ts-expect-error a cor não é padrão global
      { global: { color: "primary" } },
    ];
    expect(contract).toHaveLength(4);
  });
});
