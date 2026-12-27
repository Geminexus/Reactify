import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import type { FieldConfig, FieldOption } from "../field-types";
import { AutocompleteField } from "./autocomplete-field";
import { Popover } from "../../overlay/popover/popover";

const people: FieldOption[] = [
  { value: "u-01", label: "Ana Lúcia Ferreira" },
  { value: "u-03", label: "Carla Mendonça" },
  { value: "u-05", label: "Caio Prado" },
];

const tagOptions: FieldOption[] = [
  { value: "urgent", label: "Urgente" },
  { value: "wholesale", label: "Atacado" },
  { value: "gift", label: "Presente" },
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
              label: "Etiquetas",
              multiple: true,
              options: tagOptions,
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
      people.filter((person) => String(person.label).includes(query)),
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

  it("a lista tem o rótulo do campo como nome desde que entra no DOM", async () => {
    // O `aria-controls` do input só isenta a lista de nome enquanto ela está
    // aberta; no fechamento animado ela segue montada sem ele, e precisa do
    // próprio nome. A opção indisponível repete o cenário da story.
    // O observador guarda o `aria-labelledby` da lista no commit em que ela entra.
    const labelledAtInsert: (string | null)[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          const list = node.matches('[role="listbox"]')
            ? node
            : node.querySelector('[role="listbox"]');
          if (list) labelledAtInsert.push(list.getAttribute("aria-labelledby"));
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    render(
      <AutocompleteField
        label="Produto"
        options={[
          { value: 1, label: "Caneca esmaltada 350 ml" },
          { value: 2, label: "Jogo de facas inox", description: "Sem estoque", disabled: true },
        ]}
      />,
    );

    await userEvent.type(screen.getByRole("combobox", { name: "Produto" }), "facas");
    await screen.findByRole("listbox", { name: "Produto" });
    observer.disconnect();

    const label = screen.getByText("Produto", { selector: "label, label *" }).closest("label");
    expect(label?.id).toMatch(/-label$/);
    expect(labelledAtInsert[0]).toBe(label?.id);
    expect(screen.getByRole("option", { name: /Jogo de facas inox/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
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
    const input = screen.getByRole("combobox", { name: "Etiquetas" });

    await userEvent.click(input);
    await userEvent.click(await screen.findByRole("option", { name: "Urgente" }));
    await userEvent.click(await screen.findByRole("option", { name: "Atacado" }));
    await userEvent.keyboard("{Escape}");

    expect(screen.getByRole("button", { name: "Remover Urgente" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remover Atacado" }));
    expect(screen.queryByRole("button", { name: "Remover Atacado" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: ["urgent"] }));
  });

  it("o input vazio encolhe ao lado dos chips e abre espaço com texto", async () => {
    setupMultiple({}, ["urgent", "wholesale"]);
    const input = screen.getByRole("combobox", { name: "Etiquetas" });
    // Parado e vazio, cabe ao lado dos chips: não quebra a linha sozinho.
    expect(input).toHaveClass("flex-[1_1_0px]");

    await userEvent.type(input, "a");
    expect(input).toHaveClass("flex-[1_1_4rem]");
  });

  it("Backspace no campo vazio tira o último chip", async () => {
    const { onSubmit } = setupMultiple({}, ["urgent", "wholesale"]);

    await userEvent.click(screen.getByRole("combobox", { name: "Etiquetas" }));
    await userEvent.keyboard("{Escape}{Backspace}");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: ["urgent"] }));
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
      ["wholesale"],
    );

    await userEvent.click(screen.getByRole("combobox", { name: "Etiquetas" }));

    expect(await screen.findByRole("option", { name: "Atacado (escolhida)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Urgente" })).toBeInTheDocument();
  });

  it("allowCreate: digitar um texto novo e Enter adiciona o texto ao valor", async () => {
    const { onSubmit } = setupMultiple({ allowCreate: true }, ["urgent"]);

    const input = screen.getByRole("combobox", { name: "Etiquetas" });

    await userEvent.type(input, "nova{Enter}");

    // O Enter que cria a tag não envia o formulário e limpa o texto.
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("");
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Remover nova" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: ["urgent", "nova"] }));
  });

  it("allowCreate: o rótulo exato de uma opção desabilitada e Enter não a escolhem", async () => {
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
                label: "Etiquetas",
                multiple: true,
                allowCreate: true,
                options: [...tagOptions, { value: "fragile", label: "Frágil", disabled: true }],
              },
            ],
          },
        ]}
        defaultValues={{ tags: ["urgent"] }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    await userEvent.type(screen.getByRole("combobox", { name: "Etiquetas" }), "Frágil{Enter}");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Remover Frágil" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: ["urgent"] }));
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

  describe("allowCreate com o item Criar", () => {
    const labels: FieldOption[] = [
      { value: "finance", label: "Financeiro" },
      { value: "legal", label: "Jurídico" },
    ];

    function setupCreate(multiple = true) {
      const onSubmit = vi.fn(async () => {});
      render(
        <FormBuilder
          schema={z.object({ tags: z.any() })}
          sections={[
            {
              fields: [
                {
                  type: "autocomplete",
                  name: "tags",
                  label: "Etiquetas",
                  multiple,
                  allowCreate: true,
                  options: labels,
                },
              ],
            },
          ]}
          defaultValues={{ tags: multiple ? [] : "" }}
          onSubmit={onSubmit}
          submitLabel="Salvar"
        />,
      );
      return { onSubmit, input: screen.getByRole("combobox", { name: "Etiquetas" }) };
    }

    it("mostra Criar, cria ao clicar e a criada fica na lista, marcada e filtrável", async () => {
      const { input } = setupCreate();

      await userEvent.type(input, "contratos");
      await userEvent.click(await screen.findByRole("option", { name: "Criar “contratos”" }));
      expect(screen.getByRole("button", { name: "Remover contratos" })).toBeInTheDocument();
      expect(input).toHaveValue("");

      // Com `multiple`, a lista segue aberta para a próxima tag, como no Enter.
      expect(input).toHaveAttribute("aria-expanded", "true");
      expect(
        await screen.findByRole("option", { name: "contratos", selected: true }),
      ).toBeInTheDocument();

      await userEvent.type(input, "contr");
      expect(
        await screen.findByRole("option", { name: "contratos", selected: true }),
      ).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "Criar “contr”" })).toBeInTheDocument();
    });

    it("fin mostra Financeiro e Criar; financeiro escolhe a opção sem oferecer Criar", async () => {
      const { onSubmit, input } = setupCreate();

      await userEvent.type(input, "fin");
      expect(await screen.findByRole("option", { name: "Financeiro" })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "Criar “fin”" })).toBeInTheDocument();

      await userEvent.type(input, "anceiro");
      expect(screen.queryByRole("option", { name: /Criar/ })).toBeNull();
      await userEvent.keyboard("{Enter}");
      await userEvent.keyboard("{Escape}");
      await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
      await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: ["finance"] }));
    });

    it("o item Criar é destacável por seta e escolhível por Enter", async () => {
      const { onSubmit, input } = setupCreate(false);

      await userEvent.type(input, "zeta");
      await userEvent.keyboard("{ArrowDown}{Enter}");
      await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
      await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ tags: "zeta" }));
    });

    it("com loadOptions, o item Criar aparece e a criada sobrevive a nova busca", async () => {
      const loadOptions = vi.fn(async (query: string) =>
        labels.filter((option) => String(option.label).toLowerCase().includes(query.toLowerCase())),
      );
      render(
        <FormBuilder
          schema={z.object({ tags: z.any() })}
          sections={[
            {
              fields: [
                {
                  type: "autocomplete",
                  name: "tags",
                  label: "Etiquetas",
                  multiple: true,
                  allowCreate: true,
                  loadOptions,
                },
              ],
            },
          ]}
          defaultValues={{ tags: [] }}
          onSubmit={async () => {}}
        />,
      );
      const input = screen.getByRole("combobox", { name: "Etiquetas" });

      await userEvent.type(input, "novo");
      await userEvent.click(await screen.findByRole("option", { name: "Criar “novo”" }));
      await userEvent.type(input, "nov");
      await waitFor(() => expect(loadOptions).toHaveBeenLastCalledWith("nov"));
      expect(
        await screen.findByRole("option", { name: "novo", selected: true }),
      ).toBeInTheDocument();
    });
  });
});

describe("campo autocomplete: limpar, chips, filtro e busca mínima", () => {
  const channels: FieldOption[] = [
    { value: "c1", label: "Padaria Estrela", description: "CNPJ 11.222.333/0001-44" },
    { value: "c2", label: "Mercado Sol", description: "CNPJ 55.666.777/0001-88" },
    { value: "c3", label: "Café Aurora" },
    { value: "c4", label: "Empório Lua" },
    { value: "c5", label: "Mercearia Norte" },
  ];

  function setupField(field: Record<string, unknown>, defaultValues: Record<string, unknown>) {
    render(
      <FormBuilder
        schema={z.object({ customers: z.any() })}
        sections={[
          {
            fields: [
              {
                type: "autocomplete",
                name: "customers",
                label: "Clientes",
                ...field,
              } as never,
            ],
          },
        ]}
        defaultValues={defaultValues}
        onSubmit={async () => {}}
      />,
    );
    return screen.getByRole("combobox", { name: "Clientes" });
  }

  it("com valor e clearable, Limpar e abrir lista convivem", () => {
    setupField({ options: channels, clearable: true }, { customers: "c1" });

    expect(screen.getByRole("button", { name: "Limpar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir opções" })).toBeInTheDocument();
  });

  it("a moldura tem data-open com a lista aberta, como no SearchField", async () => {
    const user = userEvent.setup();
    const input = setupField({ options: channels }, {});
    const box = input.closest('[data-slot="field-box"]');
    expect(box).not.toHaveAttribute("data-open");
    await user.click(screen.getByRole("button", { name: "Abrir opções" }));
    await screen.findByRole("listbox");
    expect(box).toHaveAttribute("data-open");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(box).not.toHaveAttribute("data-open"));
  });

  it("maxChips mostra os primeiros e o +N", async () => {
    setupField(
      { options: channels, multiple: true, maxChips: 2 },
      { customers: ["c1", "c2", "c3", "c4", "c5"] },
    );

    expect(screen.getAllByRole("button", { name: /^Remover / })).toHaveLength(2);
    const more = screen.getByRole("button", { name: "+3, mostrar mais escolhas" });
    expect(more).toHaveTextContent("+3");

    await userEvent.click(more);
    expect(
      await screen.findByRole("option", { name: /Café Aurora/, selected: true }),
    ).toBeVisible();
  });

  it("filter próprio acha pela descrição", async () => {
    const input = setupField(
      {
        options: channels,
        filter: (option: FieldOption, query: string) =>
          String(option.label).includes(query) || String(option.description).includes(query),
      },
      {},
    );

    await userEvent.type(input, "11.222");

    expect(await screen.findByRole("option", { name: /Padaria Estrela/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Mercado Sol/ })).not.toBeInTheDocument();
  });

  it("minQueryLength não busca ao abrir com texto curto", async () => {
    const loadOptions = vi.fn(async () => channels);
    const input = setupField({ loadOptions, minQueryLength: 2 }, {});

    await userEvent.click(input);
    expect(await screen.findByText("Digite ao menos 2 letras para buscar.")).toBeInTheDocument();
    expect(screen.queryByText("Nada encontrado.")).not.toBeInTheDocument();
    expect(loadOptions).not.toHaveBeenCalled();

    await userEvent.type(input, "ma");
    await waitFor(() => expect(loadOptions).toHaveBeenCalledWith("ma"));
  });
});

describe("campo autocomplete: avisos de config inválida", () => {
  const items: FieldOption[] = [
    { value: "a", label: "Alfa" },
    { value: "b", label: "Beta" },
    { value: "c", label: "Gama" },
  ];

  function renderWith(field: Record<string, unknown>, name: string) {
    render(
      <FormBuilder
        schema={z.object({ [name]: z.any() })}
        sections={
          [
            { fields: [{ type: "autocomplete", name, label: "Itens", options: items, ...field }] },
          ] as never
        }
        defaultValues={{ [name]: field.multiple ? ["a", "b", "c"] : "a" }}
        onSubmit={async () => {}}
      />,
    );
  }

  it("maxChips sem multiple avisa e não limita", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    renderWith({ maxChips: 1 }, "soloItem");

    expect(error).toHaveBeenCalledWith(expect.stringContaining('AutocompleteField "soloItem"'));
    expect(error).toHaveBeenCalledWith(expect.stringContaining("multiple"));
    error.mockRestore();
  });

  it("maxChips menor que 1 avisa e mostra todos os chips", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    renderWith({ multiple: true, maxChips: 0 }, "zeroItems");

    expect(error).toHaveBeenCalledWith(expect.stringContaining('AutocompleteField "zeroItems"'));
    expect(screen.getAllByRole("button", { name: /^Remover / })).toHaveLength(3);
    error.mockRestore();
  });

  it("autocomplete com opções fixas avisa valor fora das opções", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <AutocompleteField
        name="responsavelFixo"
        label="Responsável"
        options={people}
        value="u-09"
      />,
    );
    // Com `allowCreate`, o valor fora das opções é uma etiqueta criada: não avisa.
    render(
      <AutocompleteField
        name="etiquetaCriada"
        label="Etiqueta"
        options={tagOptions}
        allowCreate
        value="retirar na loja"
      />,
    );

    expect(error).toHaveBeenCalledWith(
      'AutocompleteField "responsavelFixo": o valor "u-09" não está nas opções.',
    );
    expect(error).not.toHaveBeenCalledWith(expect.stringContaining('"etiquetaCriada"'));
    error.mockRestore();
  });

  it("rótulo em nó: o textValue é o nome, o texto do campo e o filtro; o selo não entra", async () => {
    const onChange = vi.fn();
    render(
      <AutocompleteField
        label="Produto"
        onChange={onChange}
        options={[
          {
            value: 1,
            label: (
              <>
                Caneca esmaltada <span>novo</span>
              </>
            ),
            textValue: "Caneca esmaltada",
          },
          { value: 2, label: "Jogo de facas", textValue: "Jogo de facas", disabled: "Sem estoque" },
        ]}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Produto" });
    await userEvent.type(input, "cane");
    const option = await screen.findByRole("option", { name: "Caneca esmaltada" });
    await userEvent.click(option);
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(input).toHaveValue("Caneca esmaltada");

    await userEvent.clear(input);
    await userEvent.type(input, "facas");
    const locked = await screen.findByRole("option", { name: "Jogo de facas" });
    expect(locked).toHaveAccessibleDescription("Sem estoque");
  });
});

describe("campo autocomplete: cabeçalho e rodapé do painel", () => {
  const products: FieldOption[] = [
    { value: 1, label: "Caneca" },
    { value: 2, label: "Prato" },
  ];

  it("Tab do input chega ao botão do popupFooter; Esc nele fecha e devolve o foco ao input", async () => {
    const user = userEvent.setup();
    render(
      <>
        <AutocompleteField
          label="Produto"
          options={products}
          popupFooter={<button type="button">Ver catálogo</button>}
        />
        <button type="button">Depois</button>
      </>,
    );
    const input = screen.getByRole("combobox", { name: "Produto" });
    await user.type(input, "ca");
    await screen.findByRole("listbox");

    await user.tab();
    expect(screen.getByRole("button", { name: "Ver catálogo" })).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(input).toHaveFocus();
  });

  it("Shift+Tab no header volta ao input; Tab no último do painel segue a página e fecha", async () => {
    const user = userEvent.setup();
    render(
      <>
        <AutocompleteField
          label="Produto"
          options={products}
          popupHeader={<button type="button">Recentes</button>}
          popupFooter={<button type="button">Ver catálogo</button>}
        />
        <button type="button">Depois</button>
      </>,
    );
    const input = screen.getByRole("combobox", { name: "Produto" });
    await user.type(input, "ca");
    await screen.findByRole("listbox");

    await user.tab();
    expect(screen.getByRole("button", { name: "Recentes" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(input).toHaveFocus();

    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Ver catálogo" })).toHaveFocus();
    await user.tab();
    expect(screen.getByText("Depois")).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    // Fechar com o foco já fora do painel não o puxa de volta ao input.
    expect(screen.getByText("Depois")).toHaveFocus();
  });

  it("clear do header apaga o texto digitado por cima da escolha, e a escolha fica", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <AutocompleteField
        label="Produto"
        options={products}
        onChange={onChange}
        popupHeader={({ clear }) => (
          <button type="button" onClick={clear}>
            Apagar
          </button>
        )}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Produto" });
    await user.type(input, "can");
    await user.click(await screen.findByRole("option", { name: "Caneca" }));
    expect(onChange).toHaveBeenLastCalledWith(1);
    onChange.mockClear();

    // Digita por cima da escolha (sem passar pelo vazio, que a desfaria).
    await user.tripleClick(input);
    await user.keyboard("pra");
    expect(input).toHaveValue("pra");
    await user.click(await screen.findByRole("button", { name: "Apagar" }));
    expect(input).toHaveValue("");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("dentro de um diálogo, Tab na última ação volta ao começo do diálogo, não sai dele", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Antes</button>
        <div role="dialog" aria-label="Pedido">
          <button type="button">Primeiro</button>
          <AutocompleteField
            label="Produto"
            options={products}
            popupFooter={<button type="button">Ver catálogo</button>}
          />
        </div>
        <button type="button">Fora</button>
      </>,
    );
    const input = screen.getByRole("combobox", { name: "Produto" });
    await user.type(input, "ca");
    await screen.findByRole("listbox");
    await user.tab();
    expect(screen.getByRole("button", { name: "Ver catálogo" })).toHaveFocus();
    await user.tab();
    expect(screen.getByText("Primeiro")).toHaveFocus();
  });

  it("dentro do Popover do kit (não modal), Tab na última ação não dá a volta no Popover", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Popover defaultOpen trigger={<button type="button">Filtros</button>} label="Filtros">
          <button type="button">Primeiro</button>
          <AutocompleteField
            label="Produto"
            options={products}
            popupFooter={<button type="button">Ver catálogo</button>}
          />
        </Popover>
        <button type="button">Fora</button>
      </>,
    );
    await user.type(await screen.findByRole("combobox", { name: "Produto" }), "ca");
    await screen.findByRole("listbox");
    await user.tab();
    expect(screen.getByRole("button", { name: "Ver catálogo" })).toHaveFocus();
    await user.tab();
    // O foco sai do Popover (que fecha por isso), em vez de voltar ao "Primeiro".
    expect(document.activeElement?.closest('[data-slot="popover"]')).toBeNull();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("com o input num shadow DOM, o Tab entra no painel", async () => {
    const user = userEvent.setup();
    const host = document.createElement("div");
    document.body.append(host);
    const container = host
      .attachShadow({ mode: "open" })
      .appendChild(document.createElement("div"));
    try {
      render(
        <AutocompleteField
          label="Produto"
          options={products}
          popupFooter={<button type="button">Ver catálogo</button>}
        />,
        { container },
      );
      const input = container.querySelector<HTMLInputElement>('[role="combobox"]')!;
      await user.type(input, "ca");
      await screen.findByRole("listbox");
      fireEvent.keyDown(input, { key: "Tab" });
      expect(screen.getByRole("button", { name: "Ver catálogo" })).toHaveFocus();
    } finally {
      host.remove();
    }
  });

  it("Tab já tratado pelo app (preventDefault) não entra no painel", async () => {
    const user = userEvent.setup();
    render(
      <AutocompleteField
        label="Produto"
        options={products}
        onKeyDown={(event) => {
          if (event.key === "Tab") event.preventDefault();
        }}
        popupFooter={<button type="button">Ver catálogo</button>}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Produto" });
    await user.type(input, "ca");
    await screen.findByRole("listbox");
    await user.tab();
    expect(input).toHaveFocus();
  });

  it('header ou footer vazio ("") não desenha a faixa', async () => {
    const user = userEvent.setup();
    render(<AutocompleteField label="Produto" options={products} popupHeader="" popupFooter="" />);
    await user.type(screen.getByRole("combobox", { name: "Produto" }), "ca");
    const listbox = await screen.findByRole("listbox");
    const popup = listbox.closest("[data-slot=autocomplete-field-popup]");
    expect(popup?.querySelector("[data-slot=autocomplete-field-popup-header]")).toBeNull();
    expect(popup?.querySelector("[data-slot=autocomplete-field-popup-footer]")).toBeNull();
  });

  it("o conteúdo em função recebe o texto e age no campo: limpa e fecha", async () => {
    const user = userEvent.setup();
    render(
      <AutocompleteField
        label="Produto"
        options={products}
        popupHeader={({ value, clear, close }) => (
          <>
            <span>Texto: {value}</span>
            <button type="button" onClick={clear}>
              Apagar
            </button>
            <button type="button" onClick={close}>
              Fechar
            </button>
          </>
        )}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Produto" });
    await user.type(input, "ca");
    expect(await screen.findByText("Texto: ca")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Apagar" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(input).toHaveFocus();
  });
});

describe("AutocompleteField: espera da digitação", () => {
  it("a busca espera o Timing.debounce (300 ms por padrão) depois da última tecla", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const loadOptions = vi.fn(async () => people);
      setup(loadOptions);
      const input = screen.getByRole("combobox", { name: "Responsável" });
      await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(input);
      loadOptions.mockClear();
      fireEvent.change(input, { target: { value: "Ca" } });
      act(() => vi.advanceTimersByTime(299));
      expect(loadOptions).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(1));
      expect(loadOptions).toHaveBeenCalledWith("Ca");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("campo autocomplete: ref", () => {
  it("o ref é o campo visível: o foco por código cai onde a pessoa digita", () => {
    const ref = { current: null as HTMLElement | null };
    render(<AutocompleteField label="Cliente" options={["Ana", "Bruno"]} ref={ref} />);
    const input = screen.getByRole("combobox", { name: "Cliente" });
    expect(ref.current).toBe(input);
    act(() => ref.current?.focus());
    expect(input).toHaveFocus();
  });
});
