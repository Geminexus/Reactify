import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Heading } from "./heading";

describe("Heading", () => {
  it("o nível decide a tag e, sem `size`, o tamanho", () => {
    render(
      <>
        <Heading level={1}>Painel</Heading>
        <Heading>Pedidos</Heading>
        <Heading level={4}>Itens</Heading>
      </>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("data-size", "display");
    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("data-size", "heading");
    expect(screen.getByRole("heading", { level: 4 })).toHaveAttribute("data-size", "title");
  });

  it("`size` muda o desenho sem mudar o nível", () => {
    render(
      <Heading level={3} size="display">
        R$ 48.200,00
      </Heading>,
    );
    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading.tagName).toBe("H3");
    expect(heading).toHaveAttribute("data-size", "display");
  });
});
