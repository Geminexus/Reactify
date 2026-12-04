import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";

describe("segredo revealable", () => {
  it("o botão alterna o texto entre oculto e à vista, sem mudar o valor", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ apiKey: z.string() })}
        sections={[
          { fields: [{ type: "secret", name: "apiKey", label: "Chave de API", revealable: true }] },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    const input = screen.getByLabelText("Chave de API");
    await userEvent.type(input, "sk-123");
    expect(input).toHaveAttribute("type", "password");

    // O nome é fixo; o estado está no `aria-pressed`.
    const toggle = screen.getByRole("button", { name: "Mostrar valor" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(toggle);
    expect(input).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(toggle);
    expect(input).toHaveAttribute("type", "password");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ apiKey: "sk-123" });
  });
});
