import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import type { SearchItem } from "../field-types";
import { AppShell } from "../../shell/app-shell/app-shell";
import { SearchField } from "./search-field";

const products: SearchItem[] = [
  { id: "p1", label: "Caneca esmaltada", group: "Produtos" },
  { id: "p2", label: "Caneca térmica", group: "Produtos" },
  { id: "m1", label: "Cerâmica Sol", group: "Marcas" },
];

describe("SearchField: Enter busca o texto", () => {
  it("Enter sem destaque chama onSubmit com o texto aparado e não envia o <form>", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onFormSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(
      <form onSubmit={(event) => onFormSubmit(event.nativeEvent as SubmitEvent)}>
        <SearchField label="Buscar" items={products} onSubmit={onSubmit} />
      </form>,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.type(input, "  caneca  ");
    await user.keyboard("{Enter}");

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("caneca");
    expect(onFormSubmit).not.toHaveBeenCalled();
  });

  it("durante a composição (IME) e com o texto vazio, o Enter não chama onSubmit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SearchField label="Buscar" onSubmit={onSubmit} />);
    const input = screen.getByRole("combobox", { name: "Buscar" });

    await user.click(input);
    await user.keyboard("   {Enter}");
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(input, "pão");
    fireEvent.keyDown(input, { key: "Enter", keyCode: 229, isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("↓ + Enter chama onSelect, não onSubmit, e o texto fica o digitado", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onSelect = vi.fn();
    render(<SearchField label="Buscar" items={products} onSubmit={onSubmit} onSelect={onSelect} />);
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.type(input, "can");
    await screen.findByRole("listbox");
    await user.keyboard("{ArrowDown}{Enter}");

    expect(onSelect).toHaveBeenCalledWith(products[0]);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("can");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("sugestão em texto sem onSelect preenche o campo e chama onSubmit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SearchField label="Buscar" items={["caneca azul", "prato"]} onSubmit={onSubmit} />);
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.type(input, "ca");
    await user.click(await screen.findByRole("option", { name: "caneca azul" }));

    expect(input).toHaveValue("caneca azul");
    expect(onSubmit).toHaveBeenCalledWith("caneca azul");
  });

  it("o registro do app passa pelo render, e o onSelect recebe o registro", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const records = [{ sku: "C-1", name: "Caneca" }];
    render(
      <SearchField
        label="Buscar"
        items={records}
        render={(record) => ({ id: record.sku, label: record.name })}
        onSelect={onSelect}
      />,
    );
    await user.type(screen.getByRole("combobox", { name: "Buscar" }), "c");
    await user.click(await screen.findByRole("option", { name: "Caneca" }));
    expect(onSelect).toHaveBeenCalledWith(records[0]);
  });

  it("sugestão com href é o link e fecha o painel ao ser escolhida", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <SearchField
        label="Buscar"
        items={[{ id: "p1", label: "Caneca", href: "#produto-1" }]}
        onSubmit={onSubmit}
      />,
    );
    await user.type(screen.getByRole("combobox", { name: "Buscar" }), "ca");
    const option = await screen.findByRole("option", { name: "Caneca" });
    expect(option.tagName).toBe("A");
    expect(option).toHaveAttribute("href", "#produto-1");
    await user.click(option);
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("SearchField: o texto é do campo", () => {
  it("digitar, fechar com Esc e clicar fora: o texto continua", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SearchField label="Buscar" items={products} />
        <button type="button">Fora</button>
      </>,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.type(input, "cer");
    await screen.findByRole("listbox");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(input).toHaveValue("cer");

    await user.type(input, "a");
    await screen.findByRole("listbox");
    // Com o painel aberto, o resto da página fica fora da árvore acessível.
    await user.click(screen.getByText("Fora"));
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(input).toHaveValue("cera");
  });

  it("onQueryChange sai uma vez depois da pausa; Limpar o chama com '' na hora e devolve o foco", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    const onChange = vi.fn();
    render(
      <SearchField
        label="Buscar"
        debounce={300}
        onQueryChange={onQueryChange}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.type(input, "pão");
    expect(onQueryChange).not.toHaveBeenCalled();
    await waitFor(() => expect(onQueryChange).toHaveBeenCalledTimes(1));
    expect(onQueryChange).toHaveBeenLastCalledWith("pão");

    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(onQueryChange).toHaveBeenCalledTimes(2);
    expect(onQueryChange).toHaveBeenLastCalledWith("");
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });

  it("o Enter cancela a busca pendente do onQueryChange", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const onQueryChange = vi.fn();
      render(
        <SearchField
          label="Buscar"
          debounce={300}
          onQueryChange={onQueryChange}
          onSubmit={() => {}}
        />,
      );
      await user.type(screen.getByRole("combobox", { name: "Buscar" }), "pão{Enter}");
      act(() => vi.advanceTimersByTime(400));
      expect(onQueryChange).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("sugestão com rótulo em nó e sem textValue não busca texto vazio: avisa e não envia", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <SearchField
          label="Buscar"
          items={[{ id: "p1", label: <strong>Caneca</strong> }]}
          onSubmit={onSubmit}
        />,
      );
      const input = screen.getByRole("combobox", { name: "Buscar" });
      await user.type(input, "ca");
      await user.click(await screen.findByRole("option"));
      expect(onSubmit).not.toHaveBeenCalled();
      expect(input).toHaveValue("ca");
      expect(error).toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it("escolher a sugestão atualiza o query na hora: o onQueryChange recebe o texto dela", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    render(
      <SearchField
        label="Buscar"
        debounce={5000}
        items={["caneca azul"]}
        onQueryChange={onQueryChange}
        onSubmit={() => {}}
      />,
    );
    await user.type(screen.getByRole("combobox", { name: "Buscar" }), "ca");
    await user.click(await screen.findByRole("option", { name: "caneca azul" }));
    expect(onQueryChange).toHaveBeenLastCalledWith("caneca azul");
  });
});

describe("SearchField: painel", () => {
  it("Tab, Tab: o foco sai pelo Limpar e o painel fecha", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SearchField label="Buscar" items={["caneca", "prato"]} />
        <button type="button">Depois</button>
      </>,
    );
    await user.type(screen.getByRole("combobox", { name: "Buscar" }), "ca");
    await screen.findByRole("listbox");
    await user.tab();
    await user.tab();
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("Limpar não fecha o painel e devolve o foco ao input", async () => {
    const user = userEvent.setup();
    render(<SearchField label="Buscar" items={["caneca", "prato"]} />);
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.type(input, "ca");
    await screen.findByRole("listbox");
    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("não abre sem nada a mostrar; com texto e onSubmit, mostra o vazio padrão", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SearchField label="Buscar" />);
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.type(input, "xyz");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    rerender(<SearchField label="Buscar" onSubmit={() => {}} />);
    await user.type(input, "w");
    expect(
      await screen.findByText("Nenhuma sugestão. Aperte Enter para buscar “xyzw”."),
    ).toBeInTheDocument();
  });

  it("agrupa pelo group, com o nome do grupo, e filtra com filter", async () => {
    const user = userEvent.setup();
    render(<SearchField label="Buscar" items={products} filter />);
    await user.type(screen.getByRole("combobox", { name: "Buscar" }), "ceramica");
    const group = await screen.findByRole("group", { name: "Marcas" });
    expect(group).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Produtos" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });

  it("grupo em nó: o textValue junta e nomeia o grupo", async () => {
    const user = userEvent.setup();
    const brands = () => ({ label: <strong>Marcas</strong>, textValue: "Marcas" });
    render(
      <SearchField
        label="Buscar"
        items={[
          { id: "m1", label: "Cerâmica Sol", group: brands() },
          { id: "m2", label: "Cerâmica Lua", group: brands() },
        ]}
      />,
    );
    await user.type(screen.getByRole("combobox", { name: "Buscar" }), "c");
    const group = await screen.findByRole("group", { name: "Marcas" });
    expect(within(group).getAllByRole("option")).toHaveLength(2);
  });

  it("sugestão desabilitada com motivo: o motivo é a descrição e não se escolhe", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <SearchField
        label="Buscar"
        items={[{ id: "p1", label: "Caneca", disabled: "Sem estoque" }]}
        onSelect={onSelect}
      />,
    );
    await user.type(screen.getByRole("combobox", { name: "Buscar" }), "c");
    const option = await screen.findByRole("option", { name: "Caneca" });
    expect(option).toHaveAccessibleDescription("Sem estoque");
    await user.click(option);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("Tab do input chega ao botão do popupHeader; Esc nele fecha e devolve o foco ao input", async () => {
    const user = userEvent.setup();
    render(
      <SearchField
        label="Buscar"
        items={["caneca", "prato"]}
        openOnFocus
        popupHeader={({ clear }) => (
          <button type="button" onClick={clear}>
            Limpar recentes
          </button>
        )}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.click(input);
    await screen.findByRole("listbox");

    await user.tab();
    expect(screen.getByRole("button", { name: "Limpar recentes" })).toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(input).toHaveFocus();
  });

  it("o painel que fecha com o foco perdido (clique no vazio) não impede o openOnFocus seguinte", async () => {
    const user = userEvent.setup();
    render(
      <SearchField
        label="Buscar"
        items={["caneca", "prato"]}
        openOnFocus
        popupHeader={<button type="button">Limpar recentes</button>}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.click(input);
    await screen.findByRole("listbox");
    await user.tab();
    expect(screen.getByRole("button", { name: "Limpar recentes" })).toHaveFocus();

    // O clique no vazio fecha o painel e o foco fica no `body`, sem `focusin`.
    await user.click(document.body);
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

    await user.tab();
    expect(input).toHaveFocus();
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
  });

  it("close do popupFooter, num clique que não foca o botão, fecha e devolve o foco ao input sem reabrir", async () => {
    const user = userEvent.setup();
    render(
      <SearchField
        label="Buscar"
        items={["caneca", "prato"]}
        openOnFocus
        popupFooter={({ close }) => (
          <button type="button" onClick={close}>
            Fechar
          </button>
        )}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.click(input);
    await screen.findByRole("listbox");

    // O clique do Safari: tira o foco do input e não o põe no botão.
    act(() => input.blur());
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(input).toHaveFocus();
  });

  it("popupHeader vazio ('') não conta como conteúdo: o painel não abre", async () => {
    const user = userEvent.setup();
    render(<SearchField label="Buscar" popupHeader="" openOnFocus />);
    await user.click(screen.getByRole("combobox", { name: "Buscar" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Buscar" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("open controlado sem nada a mostrar fica fechado; com sugestões, abre", () => {
    const { rerender } = render(<SearchField label="Buscar" open />);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    rerender(<SearchField label="Buscar" open items={["caneca"]} />);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("anuncia a contagem uma vez por busca e não anuncia zero sugestões", async () => {
    const user = userEvent.setup();
    const region = () => document.querySelector('[data-kit-announcer="polite"]');
    const { rerender } = render(
      <SearchField label="Buscar" debounce={0} items={["caneca", "cálice"]} />,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.type(input, "ca");
    await waitFor(() => expect(region()).toHaveTextContent("2 sugestões"));

    // Mesma busca, contagem nova (o app trouxe mais): não lê de novo.
    region()?.replaceChildren();
    rerender(<SearchField label="Buscar" debounce={0} items={["caneca", "cálice", "cama"]} />);
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(region()).toHaveTextContent("");

    // Busca nova sem sugestões: nada a ler.
    rerender(<SearchField label="Buscar" debounce={0} items={[]} onSubmit={() => {}} />);
    await user.type(input, "x");
    await screen.findByText(/Nenhuma sugestão/);
    expect(region()).toHaveTextContent("");
  });

  it("sem rótulo, o nome do campo é o de messages.search", () => {
    render(<SearchField onSubmit={() => {}} />);
    expect(screen.getByRole("combobox", { name: "Buscar" })).toHaveAttribute("type", "search");
  });
});

describe("SearchField no FormBuilder", () => {
  it("type: 'search' guarda o texto e o Enter sem onSubmit envia o formulário", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ q: z.string().optional() })}
        sections={[{ fields: [{ type: "search", name: "q", label: "Termo" }] }]}
        onSubmit={onSubmit}
        submitLabel="Buscar"
      />,
    );
    await user.type(screen.getByRole("combobox", { name: "Termo" }), "caneca{Enter}");
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ q: "caneca" }));
  });
});

describe("SearchField: espera padrão", () => {
  it("sem debounce, o onQueryChange espera o Timing.debounce (300 ms)", () => {
    vi.useFakeTimers();
    try {
      const onQueryChange = vi.fn();
      render(<SearchField label="Buscar" onQueryChange={onQueryChange} />);
      fireEvent.change(screen.getByRole("combobox", { name: "Buscar" }), {
        target: { value: "pão" },
      });
      act(() => vi.advanceTimersByTime(299));
      expect(onQueryChange).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(1));
      expect(onQueryChange).toHaveBeenCalledWith("pão");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("SearchField: o painel sem sugestões", () => {
  it("emptyText toma o lugar do convite ao Enter, e o painel abre só com ele", async () => {
    const user = userEvent.setup();
    render(
      <SearchField
        label="Buscar"
        items={[]}
        emptyText="As sugestões não carregaram"
        onSubmit={() => {}}
      />,
    );
    await user.type(screen.getByRole("combobox", { name: "Buscar" }), "ca");

    expect(await screen.findByText("As sugestões não carregaram")).toBeVisible();
    expect(screen.queryByText(/Nenhuma sugestão/)).not.toBeInTheDocument();
  });
});

describe("SearchField: tirar uma sugestão", () => {
  const recents: SearchItem[] = [
    { id: "r1", label: "caneca", removable: true },
    { id: "r2", label: "vaso", removable: true },
    { id: "r3", label: "fixa" },
  ];

  it("o botão da linha tira o item, sem escolhê-lo nem fechar o painel", async () => {
    const user = userEvent.setup();
    const onItemRemove = vi.fn();
    const onSelect = vi.fn();
    render(
      <SearchField
        label="Buscar"
        items={recents}
        onItemRemove={onItemRemove}
        onSelect={onSelect}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.click(input);
    const option = await screen.findByRole("option", { name: "caneca" });
    await user.click(within(option).getByTitle("Remover caneca"));

    expect(onItemRemove).toHaveBeenCalledExactlyOnceWith(recents[0]);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("listbox")).toBeVisible();
    expect(input).toHaveFocus();
    expect(
      within(screen.getByRole("option", { name: "fixa" })).queryByTitle("Remover fixa"),
    ).not.toBeInTheDocument();
  });

  it("Delete tira a destacada só quando não há o que apagar à direita do cursor", async () => {
    const user = userEvent.setup();
    const onItemRemove = vi.fn();
    render(
      <SearchField label="Buscar" items={recents} onItemRemove={onItemRemove} defaultValue="ab" />,
    );
    const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Buscar" });
    await user.click(input);
    await screen.findByRole("listbox");
    await user.keyboard("{ArrowDown}");
    input.setSelectionRange(0, 0);
    fireEvent.keyDown(input, { key: "Delete" });
    expect(onItemRemove).not.toHaveBeenCalled();

    input.setSelectionRange(2, 2);
    fireEvent.keyDown(input, { key: "Delete" });
    expect(onItemRemove).toHaveBeenCalledExactlyOnceWith(recents[0]);
  });
});

describe("SearchField: fundo sobre o conteúdo", () => {
  const backdrop = () => document.querySelector('[data-slot="search-field-backdrop"]');

  it("cobre só o conteúdo do AppShell enquanto o painel está aberto", async () => {
    const user = userEvent.setup();
    render(
      <AppShell appBar={<SearchField label="Buscar" items={products} backdrop="content" />}>
        <p>Página</p>
      </AppShell>,
    );
    expect(backdrop()).not.toHaveAttribute("data-open");
    await user.click(screen.getByRole("combobox", { name: "Buscar" }));
    await screen.findByRole("listbox");

    expect(backdrop()).toHaveAttribute("data-open");
    expect(screen.getByRole("main", { hidden: true })).not.toContainElement(
      backdrop() as HTMLElement,
    );

    await user.keyboard("{Escape}");
    await waitFor(() => expect(backdrop()).not.toHaveAttribute("data-open"));
  });

  it("o toque no fundo fecha o painel e deixa o campo, mesmo com openOnFocus", async () => {
    const user = userEvent.setup();
    render(
      <AppShell
        appBar={<SearchField label="Buscar" items={products} backdrop="content" openOnFocus />}
      >
        <p>Página</p>
      </AppShell>,
    );
    const input = screen.getByRole("combobox", { name: "Buscar" });
    await user.click(input);
    await screen.findByRole("listbox");
    await user.click(backdrop() as HTMLElement);

    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(input).not.toHaveFocus();
  });

  it("não desenha nada fora da casca nem com o campo dentro do conteúdo", () => {
    render(
      <>
        <SearchField label="Solto" backdrop="content" />
        <AppShell>
          <SearchField label="Na página" backdrop="content" />
        </AppShell>
      </>,
    );
    expect(backdrop()).not.toBeInTheDocument();
  });
});

describe("SearchField: ref", () => {
  it("o ref é o campo visível: o foco por código cai onde a pessoa digita", () => {
    const ref = { current: null as HTMLElement | null };
    render(<SearchField label="Buscar" items={products} ref={ref} />);
    const input = screen.getByRole("combobox", { name: "Buscar" });
    expect(ref.current).toBe(input);
    act(() => ref.current?.focus());
    expect(input).toHaveFocus();
  });
});
