import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { z } from "zod";

import { FormBuilder } from "./form-builder";
import { FormDialog } from "./form-dialog";
import type { FormSection } from "./form-sections";

const schema = z.object({
  name: z.string().min(1),
  items: z.array(z.object({ product: z.string().optional() })).optional(),
});
type Values = z.infer<typeof schema>;

const sections: FormSection<Values>[] = [
  {
    id: "main",
    title: "Dados",
    fields: [{ type: "text", name: "name", label: "Nome" }],
  },
  {
    id: "items",
    title: "Itens",
    collapsible: true,
    fields: [
      {
        type: "repeat",
        name: "items",
        fields: [{ type: "text", name: "product", label: "Produto" }],
      },
    ],
  },
];

describe("slotProps do formulário (precedência sobre o padrão do kit)", () => {
  it("slotProps.card troca a variante do Card da seção", () => {
    render(
      <FormBuilder
        schema={schema}
        sections={sections}
        onSubmit={() => {}}
        slotProps={{ card: { variant: "outlined", className: "mine" } }}
      />,
    );
    const card = screen.getByText("Dados").closest("[data-slot=card]");
    expect(card).toHaveAttribute("data-variant", "outlined");
    expect(card).toHaveClass("mine");
  });

  it("slotProps.repeatItemCard e submitButton chegam às subpeças", () => {
    render(
      <FormBuilder
        schema={schema}
        sections={sections}
        defaultValues={{ items: [{ product: "Caneca" }] }}
        submitLabel="Salvar"
        onSubmit={() => {}}
        slotProps={{
          repeatItemCard: { variant: "tonal" },
          submitButton: { variant: "tonal", className: "send" },
        }}
      />,
    );
    const item = screen.getByRole("group", { name: /Item 1/ }).querySelector("[data-slot=card]");
    expect(item).toHaveAttribute("data-variant", "tonal");
    const submit = screen.getByRole("button", { name: "Salvar" });
    expect(submit).toHaveAttribute("data-variant", "tonal");
    expect(submit).toHaveClass("send");
  });

  it("classNames.sectionToggle chega ao botão da seção recolhível", () => {
    render(
      <FormBuilder
        schema={schema}
        sections={sections}
        onSubmit={() => {}}
        classNames={{ sectionToggle: "toggle-mine" }}
      />,
    );
    expect(screen.getByRole("button", { name: /Itens/ })).toHaveClass("toggle-mine");
  });

  it("loadErrorAlert.className vence e o tom danger fica", async () => {
    render(
      <FormBuilder
        schema={schema}
        sections={sections}
        loadDefaults={() => Promise.reject(new Error("falhou"))}
        onSubmit={() => {}}
        slotProps={{ loadErrorAlert: { className: "load-error" } }}
      />,
    );
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveClass("load-error");
    expect(alert).toHaveAttribute("data-tone", "danger");
  });

  it("FormDialog: dialog.size vence o size e stepper.layout vence o compact", () => {
    render(
      <FormDialog
        defaultOpen
        title="Novo"
        submitLabel="Salvar"
        schema={schema}
        sections={sections}
        steps={[
          { title: "Dados", sectionIds: ["main"] },
          { title: "Itens", sectionIds: ["items"] },
        ]}
        size="lg"
        onSubmit={() => {}}
        slotProps={{ dialog: { size: "sm" }, stepper: { layout: "vertical" } }}
      />,
    );
    const popup = screen.getByRole("dialog");
    expect(popup.className).toContain("sm:max-w-sm");
    expect(popup.className).not.toContain("sm:max-w-2xl");
    expect(popup.querySelector("[data-slot=stepper]")).toHaveAttribute("data-layout", "vertical");
  });

  it("FormDialog: classNames.loading e os botões do rodapé", async () => {
    render(
      <FormDialog
        defaultOpen
        title="Novo"
        submitLabel="Salvar"
        schema={schema}
        sections={sections}
        loadDefaults={() => new Promise<never>(() => {})}
        formClassNames={{ loading: "skeleton-mine" }}
        onSubmit={() => {}}
        slotProps={{
          cancelButton: { className: "cancel-mine" },
          submitButton: { variant: "tonal" },
        }}
      />,
    );
    await waitFor(() => expect(screen.getByRole("status")).toHaveClass("skeleton-mine"));
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveClass("cancel-mine");
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveAttribute("data-variant", "tonal");
  });
});
