import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "./form-builder";
import type { FormSection } from "./form-sections";
import { KitDefaults } from "../../lib/kit-defaults";

const schema = z.object({ name: z.string().min(1) });
type Values = z.infer<typeof schema>;

const sections: FormSection<Values>[] = [
  { title: "Cliente", fields: [{ type: "text", name: "name", label: "Nome" }] },
];

function setup(onSubmit: (values: Values) => Promise<void> = async () => {}) {
  render(
    <FormBuilder
      schema={schema}
      sections={sections}
      defaultValues={{ name: "Mercado Central" }}
      onSubmit={onSubmit}
      saveBar
    />,
  );
  const name = () => screen.getByRole("textbox", { name: "Nome" });
  const bar = () => screen.queryByRole("region", { name: "Alterações não salvas" });
  const edit = async (text: string) => {
    await userEvent.clear(name());
    await userEvent.type(name(), text);
  };
  return { name, bar, edit };
}

describe("FormBuilder com saveBar", () => {
  it("sem edição não há barra; digitar mostra a barra", async () => {
    const { bar, edit } = setup();
    expect(bar()).not.toBeInTheDocument();

    await edit("Padaria Bom Pão");

    expect(await screen.findByRole("region", { name: "Alterações não salvas" })).toBeVisible();
  });

  it("Descartar volta ao valor inicial e esconde a barra", async () => {
    const { name, bar, edit } = setup();
    await edit("Padaria Bom Pão");

    await userEvent.click(await screen.findByRole("button", { name: "Descartar" }));

    await waitFor(() => expect(bar()).not.toBeInTheDocument());
    expect(name()).toHaveValue("Mercado Central");
  });

  it("Salvar envia os valores e, resolvido, a barra some", async () => {
    const onSubmit = vi.fn(async () => {});
    const { bar, edit } = setup(onSubmit);
    await edit("Padaria Bom Pão");

    await userEvent.click(await screen.findByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({ name: "Padaria Bom Pão" });
    await waitFor(() => expect(bar()).not.toBeInTheDocument());
  });

  it("depois de salvar, Descartar volta ao valor salvo, não ao inicial", async () => {
    const { name, bar, edit } = setup();
    await edit("Padaria Bom Pão");
    await userEvent.click(await screen.findByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(bar()).not.toBeInTheDocument());

    await edit("Açougue Boi Gordo");
    await userEvent.click(await screen.findByRole("button", { name: "Descartar" }));

    await waitFor(() => expect(bar()).not.toBeInTheDocument());
    expect(name()).toHaveValue("Padaria Bom Pão");
  });

  it("KitDefaults SaveBar.placement top, sem placement na instância, põe a barra antes dos campos", async () => {
    render(
      <KitDefaults value={{ SaveBar: { placement: "top" } }}>
        <FormBuilder
          schema={schema}
          sections={sections}
          defaultValues={{ name: "Mercado Central" }}
          onSubmit={async () => {}}
          saveBar
        />
      </KitDefaults>,
    );
    // Sem edição não há barra; edita para ela aparecer.
    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "x");
    const bar = await screen.findByRole("region", { name: "Alterações não salvas" });
    const field = screen.getByRole("textbox", { name: "Nome" });
    expect(bar.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("schema que transforma (trim): salvar com espaços faz a barra sumir", async () => {
    const trimmed = z.object({ name: z.string().trim().min(1) });
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={trimmed}
        sections={sections}
        defaultValues={{ name: "Mercado Central" }}
        onSubmit={onSubmit}
        saveBar
      />,
    );
    const name = screen.getByRole("textbox", { name: "Nome" });
    await userEvent.clear(name);
    await userEvent.type(name, " x ");

    await userEvent.click(await screen.findByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: "x" }));
    await waitFor(() =>
      expect(
        screen.queryByRole("region", { name: "Alterações não salvas" }),
      ).not.toBeInTheDocument(),
    );
    expect(name).toHaveValue(" x ");
  });

  it("envio que falha mantém a barra e o valor editado", async () => {
    const onSubmit = vi.fn(async () => {
      throw new Error("falha de rede");
    });
    const { name, bar, edit } = setup(onSubmit);
    await edit("Padaria Bom Pão");

    await userEvent.click(await screen.findByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(bar()).toBeVisible();
    expect(name()).toHaveValue("Padaria Bom Pão");
  });

  it("Salvar valida pelo fluxo normal: campo vazio mostra o erro e não envia", async () => {
    const onSubmit = vi.fn(async () => {});
    const { name, edit } = setup(onSubmit);
    await userEvent.clear(name());
    await edit("x");
    await userEvent.clear(name());

    await userEvent.click(await screen.findByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(name()).toHaveAttribute("aria-invalid", "true"));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
