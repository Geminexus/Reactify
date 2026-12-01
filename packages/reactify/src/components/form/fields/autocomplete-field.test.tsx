import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import type { FieldOption } from "../field-types";

const people: FieldOption[] = [
  { value: "u-01", label: "Ana Lúcia Ferreira" },
  { value: "u-03", label: "Carla Mendonça" },
];

const schema = z.object({ ownerId: z.string().min(1) });

function setup(loadOptions: (query: string) => Promise<FieldOption[]>, ownerId?: string) {
  const onSubmit = vi.fn(async () => {});
  render(
    <FormBuilder
      schema={schema}
      sections={[
        { fields: [{ type: "autocomplete", name: "ownerId", label: "Responsável", loadOptions }] },
      ]}
      defaultValues={ownerId ? { ownerId } : {}}
      onSubmit={onSubmit}
      submitLabel="Salvar"
    />,
  );
  return { onSubmit };
}

describe("campo autocomplete", () => {
  it("valor inicial aparece com o rótulo vindo da primeira busca", async () => {
    const loadOptions = vi.fn(async (query: string) =>
      people.filter((person) => person.label.includes(query)),
    );
    setup(loadOptions, "u-03");

    await waitFor(() =>
      expect(screen.getByRole("combobox", { name: "Responsável" })).toHaveValue("Carla Mendonça"),
    );
  });

  it("busca o texto digitado e envia o value da opção escolhida", async () => {
    const loadOptions = vi.fn(async (query: string) =>
      people.filter((person) => person.label.includes(query)),
    );
    const { onSubmit } = setup(loadOptions);

    await userEvent.type(screen.getByRole("combobox", { name: "Responsável" }), "Carla");
    await userEvent.click(await screen.findByRole("option", { name: "Carla Mendonça" }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(loadOptions).toHaveBeenCalledWith("Carla");
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ ownerId: "u-03" }));
  });

  it("valor inicial fora da primeira busca pede o rótulo a loadOption", async () => {
    const loadOption = vi.fn(async (value: string) =>
      value === "u-09" ? { value: "u-09", label: "Diego Albuquerque" } : null,
    );
    render(
      <FormBuilder
        schema={schema}
        sections={[
          {
            fields: [
              {
                type: "autocomplete",
                name: "ownerId",
                label: "Responsável",
                loadOptions: async () => people,
                loadOption,
              },
            ],
          },
        ]}
        defaultValues={{ ownerId: "u-09" }}
        onSubmit={async () => {}}
      />,
    );

    await waitFor(() =>
      expect(screen.getByRole("combobox", { name: "Responsável" })).toHaveValue(
        "Diego Albuquerque",
      ),
    );
    expect(loadOption).toHaveBeenCalledWith("u-09");
  });
});
