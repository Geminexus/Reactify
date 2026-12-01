import { describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import type { FieldConfig, FieldOption } from "../field-types";

const people: FieldOption[] = [
  { value: "u-01", label: "Ana Lúcia Ferreira" },
  { value: "u-03", label: "Carla Mendonça" },
  { value: "u-05", label: "Caio Prado" },
];

const capabilities: FieldOption[] = [
  { value: "web-search", label: "Busca na web" },
  { value: "read-files", label: "Ler arquivos" },
  { value: "send-email", label: "Enviar e-mail" },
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

const tagsSchema = z.object({ tags: z.array(z.string()) });

/** Campo `multiple` de um formulário só, com o valor inicial dado. */
function setupMultiple(
  field: Pick<Extract<FieldConfig, { type: "autocomplete" }>, "allowCreate" | "renderItem">,
  tags: string[] = [],
) {
  const onSubmit = vi.fn(async () => {});
  render(
    <FormBuilder
      schema={tagsSchema}
      sections={[
        {
          fields: [
            {
              type: "autocomplete",
              name: "tags",
              label: "Capacidades",
              multiple: true,
              options: capabilities,
              ...field,
            },
          ],
        },
      ]}
      defaultValues={{ tags }}
      onSubmit={onSubmit}
      submitLabel="Salvar"
    />,
  );
  return { onSubmit };
}

/** Promessa que o teste resolve quando quiser, para controlar a ordem das respostas. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("campo autocomplete", () => {
  it("busca o texto digitado e envia o value da opção escolhida", async () => {
    const loadOptions = vi.fn(async (query: string) =>
      people.filter((person) => person.label.includes(query)),
    );
    const { onSubmit } = setup(loadOptions);

    await userEvent.type(screen.getByRole("combobox", { name: "Responsável" }), "Carla");
    // Espera a busca do texto final sair (depois da pausa na digitação) antes
    // de escolher: nenhuma busca atrasada chega no meio do clique.
    await waitFor(() => expect(loadOptions).toHaveBeenLastCalledWith("Carla"));
    await userEvent.click(await screen.findByRole("option", { name: "Carla Mendonça" }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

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

  it("resposta antiga que chega depois da nova não troca a lista", async () => {
    const calls = new Map<string, ReturnType<typeof deferred<FieldOption[]>>>();
    const loadOptions = vi.fn((query: string) => {
      const call = deferred<FieldOption[]>();
      calls.set(query, call);
      return call.promise;
    });
    setup(loadOptions);
    const input = screen.getByRole("combobox", { name: "Responsável" });

    // Abrir busca "" na hora; a digitação rápida busca só o texto final.
    await userEvent.click(input);
    await userEvent.type(input, "Ca");
    await waitFor(() => expect(loadOptions).toHaveBeenLastCalledWith("Ca"));
    expect(loadOptions.mock.calls.map(([query]) => query)).toEqual(["", "Ca"]);

    // A consulta mais recente responde primeiro; a antiga chega depois.
    await act(async () => calls.get("Ca")!.resolve([people[1]!, people[2]!]));
    await act(async () => calls.get("")!.resolve(people));

    expect(await screen.findByRole("option", { name: "Carla Mendonça" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Caio Prado" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Ana Lúcia Ferreira" })).not.toBeInTheDocument();
  });

  it("fechar a lista com a busca pendente tira o carregando", async () => {
    const pending = deferred<FieldOption[]>();
    setup(() => pending.promise);
    const input = screen.getByRole("combobox", { name: "Responsável" });

    await userEvent.click(input);
    expect(input).toHaveAttribute("aria-busy", "true");

    await userEvent.keyboard("{Escape}");
    expect(input).not.toHaveAttribute("aria-busy");

    // A resposta que chega depois de fechar não devolve o carregando.
    await act(async () => pending.resolve(people));
    expect(input).not.toHaveAttribute("aria-busy");
  });

  it("busca que falha mostra o erro na lista em vez de rejeição solta", async () => {
    setup(() => Promise.reject(new Error("fora do ar")));

    await userEvent.click(screen.getByRole("combobox", { name: "Responsável" }));

    expect(
      await screen.findByText("Não foi possível buscar. Digite de novo para tentar."),
    ).toBeInTheDocument();
  });
});

describe("campo autocomplete com multiple e busca no servidor", () => {
  it("enquanto a busca nova carrega, a lista antiga não fica selecionável", async () => {
    const calls = new Map<string, ReturnType<typeof deferred<FieldOption[]>>>();
    const loadOptions = vi.fn((query: string) => {
      const call = deferred<FieldOption[]>();
      calls.set(query, call);
      return call.promise;
    });
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ owners: z.array(z.string()) })}
        sections={[
          {
            fields: [
              {
                type: "autocomplete",
                name: "owners",
                label: "Responsáveis",
                multiple: true,
                loadOptions,
              },
            ],
          },
        ]}
        defaultValues={{ owners: [] }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const input = screen.getByRole("combobox", { name: "Responsáveis" });

    // Abrir busca "" e a resposta chega: a lista mostra todos.
    await userEvent.click(input);
    await act(async () => calls.get("")!.resolve(people));
    expect(await screen.findByRole("option", { name: "Ana Lúcia Ferreira" })).toBeInTheDocument();

    // Digitar começa a busca nova: a lista anterior sai (nada a escolher) e
    // fica o "Buscando…".
    await userEvent.type(input, "Ca");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    expect(screen.getByText("Buscando…")).toBeInTheDocument();

    await waitFor(() => expect(loadOptions).toHaveBeenLastCalledWith("Ca"));
    await act(async () => calls.get("Ca")!.resolve([people[1]!, people[2]!]));
    expect(await screen.findByRole("option", { name: "Carla Mendonça" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Ana Lúcia Ferreira" })).not.toBeInTheDocument();
  });
});

describe("campo autocomplete com multiple", () => {
  it("cada opção escolhida vira um chip, e fechar o chip tira o valor", async () => {
    const { onSubmit } = setupMultiple({});
    const input = screen.getByRole("combobox", { name: "Capacidades" });

    await userEvent.click(input);
    await userEvent.click(await screen.findByRole("option", { name: "Busca na web" }));
    await userEvent.click(await screen.findByRole("option", { name: "Ler arquivos" }));
    await userEvent.keyboard("{Escape}");

    expect(screen.getByRole("button", { name: "Remover Busca na web" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remover Ler arquivos" }));
    expect(screen.queryByRole("button", { name: "Remover Ler arquivos" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: ["web-search"] }));
  });

  it("Backspace no campo vazio tira o último chip", async () => {
    const { onSubmit } = setupMultiple({}, ["web-search", "read-files"]);

    await userEvent.click(screen.getByRole("combobox", { name: "Capacidades" }));
    await userEvent.keyboard("{Escape}{Backspace}");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: ["web-search"] }));
  });

  it("renderItem recebe selected: true para a opção já escolhida", async () => {
    setupMultiple(
      {
        renderItem: (option, { selected }) => (
          <span>
            {option.label}
            {selected ? " (escolhida)" : ""}
          </span>
        ),
      },
      ["read-files"],
    );

    await userEvent.click(screen.getByRole("combobox", { name: "Capacidades" }));

    expect(
      await screen.findByRole("option", { name: "Ler arquivos (escolhida)" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Busca na web" })).toBeInTheDocument();
  });

  it("allowCreate: digitar um texto novo e Enter adiciona o texto ao valor", async () => {
    const { onSubmit } = setupMultiple({ allowCreate: true }, ["web-search"]);

    const input = screen.getByRole("combobox", { name: "Capacidades" });

    await userEvent.type(input, "nova{Enter}");

    // O Enter que cria a tag não envia o formulário e limpa o texto.
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Remover nova" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: ["web-search", "nova"] }));
  });

  it("allowCreate sem multiple: Enter guarda o texto e fecha a lista", async () => {
    const onSubmit = vi.fn(async () => {});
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
                options: people,
                allowCreate: true,
              },
            ],
          },
        ]}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    const input = screen.getByRole("combobox", { name: "Responsável" });

    await userEvent.type(input, "Zé Ninguém{Enter}");

    expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ ownerId: "Zé Ninguém" }));
  });
});
