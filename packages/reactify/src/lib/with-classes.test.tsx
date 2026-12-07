import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";

import { cn } from "./utils";
import { withClasses } from "./with-classes";

// Uma peça no formato das cópias do shadcn: classe base + `className` de fora.
function Base({ className, ...props }: ComponentProps<"button">) {
  return <button type="button" className={cn("rounded-md p-2", className)} {...props} />;
}

describe("withClasses", () => {
  it("a classe da camada vence a da cópia no mesmo grupo", () => {
    const Layer = withClasses(Base, "rounded-sm");
    render(<Layer>Salvar</Layer>);
    const classes = screen.getByRole("button", { name: "Salvar" }).classList;
    expect(classes.contains("rounded-sm")).toBe(true);
    expect(classes.contains("rounded-md")).toBe(false);
  });

  it("a classe de quem usa vence a da camada", () => {
    const Layer = withClasses(Base, "rounded-sm");
    render(<Layer className="rounded-lg">Salvar</Layer>);
    const classes = screen.getByRole("button", { name: "Salvar" }).classList;
    expect(classes.contains("rounded-lg")).toBe(true);
    expect(classes.contains("rounded-sm")).toBe(false);
  });

  it("repassa as outras props", () => {
    const Layer = withClasses(Base, "rounded-sm");
    render(<Layer aria-label="Excluir pedido" disabled />);
    expect(screen.getByRole("button", { name: "Excluir pedido" })).toHaveProperty("disabled", true);
  });
});
