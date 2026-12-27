import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { openFormDialog } from "./open-form-dialog";
// O formulário é baixado na primeira abertura. Importado aqui, já está em
// cache quando o host o pede: o `findBy` não esbarra na primeira transformação
// do módulo, e a carga não conta no tempo de nenhum hook.
import "./open-form-dialog-view";
import { KitProvider } from "../../lib/kit-provider";

const schema = z.object({ name: z.string().min(1) });

function open(onSubmit?: (values: z.infer<typeof schema>) => Promise<void>) {
  return openFormDialog({
    title: "Novo cliente",
    submitLabel: "Criar cliente",
    schema,
    fields: [{ type: "text", name: "name", label: "Nome" }],
    onSubmit,
  });
}

describe("openFormDialog()", () => {
  it("abre o formulário sem estado no app e resolve com os valores enviados", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});
    render(<KitProvider>{null}</KitProvider>);

    const result = open(onSubmit);
    const dialog = await screen.findByRole("dialog", { name: "Novo cliente" }, { timeout: 5000 });
    await user.type(screen.getByRole("textbox", { name: /Nome/ }), "Mercado Bom Preço");
    await user.click(screen.getByRole("button", { name: "Criar cliente" }));

    await expect(result).resolves.toEqual({ name: "Mercado Bom Preço" });
    expect(onSubmit).toHaveBeenCalledWith({ name: "Mercado Bom Preço" });
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  });

  it("cancelar resolve undefined", async () => {
    const user = userEvent.setup();
    render(<KitProvider>{null}</KitProvider>);

    const result = open();
    await screen.findByRole("dialog", { name: "Novo cliente" }, { timeout: 5000 });
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    await expect(result).resolves.toBeUndefined();
  });

  it("sem o KitProvider montado, rejeita dizendo o que falta", async () => {
    await expect(open()).rejects.toThrow(/KitProvider/);
  });
});
