import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";

const schema = z.object({ query: z.string() });

describe("campo de texto com ícone na moldura", () => {
  it("o ícone fica dentro da moldura: o rótulo segue no input e clicar no ícone foca o input", async () => {
    render(
      <FormBuilder
        schema={schema}
        sections={[
          {
            fields: [
              {
                type: "text",
                name: "query",
                label: "Buscar agente",
                prependIcon: <svg data-testid="search-icon" />,
              },
            ],
          },
        ]}
        defaultValues={{ query: "" }}
        onSubmit={vi.fn(async () => {})}
        submitLabel="Buscar"
      />,
    );

    const input = screen.getByLabelText("Buscar agente");
    expect(input).toBeInstanceOf(HTMLInputElement);

    await userEvent.click(screen.getByTestId("search-icon"));
    expect(input).toHaveFocus();

    await userEvent.keyboard("triagem");
    expect(input).toHaveValue("triagem");
  });
});
