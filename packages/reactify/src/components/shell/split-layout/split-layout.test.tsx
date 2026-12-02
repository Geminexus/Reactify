import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SplitLayout, type SplitLayoutProps } from "./split-layout";

const OFFSET_VAR = "--split-sticky-offset";

// Contrato do `stickyOffset`: o valor que chega ao lado preso (a lateral, com
// `sticky="end"`). Que lado prende é layout e se confere por captura.
function asideOffset(props: Partial<SplitLayoutProps>) {
  render(
    <SplitLayout aside={<p>Resumo do pedido</p>} asideLabel="Resumo" sticky="end" {...props}>
      <p>Itens do pedido</p>
    </SplitLayout>,
  );
  return screen.getByRole("complementary", { name: "Resumo" }).style.getPropertyValue(OFFSET_VAR);
}

describe("SplitLayout — distância do lado fixo", () => {
  it.each([
    ["6", "calc(var(--spacing) * 6)"],
    ["1.5", "calc(var(--spacing) * 1.5)"],
  ])("número puro %s vira token de espaçamento", (value, expected) => {
    expect(asideOffset({ stickyOffset: value })).toBe(expected);
  });

  it.each([
    "4rem",
    "12px",
    ".5rem",
    "1.25rem",
    "-8px",
    "var(--header-h)",
    "calc(var(--header-h) + 8px)",
    "env(safe-area-inset-top)",
    "max(env(safe-area-inset-top), 16px)",
    "clamp(8px, 2vh, 24px)",
  ])("aceita o valor CSS %s como veio", (value) => {
    expect(asideOffset({ stickyOffset: value })).toBe(value);
  });

  it.each([
    "",
    "abc",
    "4 rem",
    "4.rem",
    "red",
    "4rem; color: red",
    "calc(1px) calc(2px)",
    "var(--a))",
    "calc((1px + 2px)",
    "var(--a)) + (var(--b)",
  ])("falha explícito com a distância inválida %j", (value) => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => asideOffset({ stickyOffset: value })).toThrow(/stickyOffset/);

    spy.mockRestore();
  });

  it("o valor inválido só importa quando há lado fixo", () => {
    expect(() =>
      render(
        <SplitLayout aside={<p>Resumo</p>} stickyOffset="abc">
          <p>Itens</p>
        </SplitLayout>,
      ),
    ).not.toThrow();
  });
});
