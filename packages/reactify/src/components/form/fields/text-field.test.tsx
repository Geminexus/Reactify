import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import { KitDefaults } from "../../../lib/kit-defaults";
import { TextField } from "./text-field";

const schema = z.object({ query: z.string() });

// Sem espera entre as teclas: os testes de digitação não dependem de tempo.
const typing = () => userEvent.setup({ delay: null });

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
                label: "Buscar cliente",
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

    const input = screen.getByLabelText("Buscar cliente");
    expect(input).toBeInstanceOf(HTMLInputElement);

    await userEvent.click(screen.getByTestId("search-icon"));
    expect(input).toHaveFocus();

    await userEvent.keyboard("mercado");
    expect(input).toHaveValue("mercado");
  });
});

describe("campo de texto carregando", () => {
  it("marca o controle como ocupado e segue editável", async () => {
    const user = typing();
    render(
      <FormBuilder
        schema={schema}
        sections={[
          { fields: [{ type: "text", name: "query", label: "Buscar cliente", loading: true }] },
        ]}
        defaultValues={{ query: "" }}
        onSubmit={vi.fn(async () => {})}
        submitLabel="Buscar"
      />,
    );

    const input = screen.getByLabelText("Buscar cliente");
    expect(input).toHaveAttribute("aria-busy", "true");
    expect(input).toBeEnabled();
    expect(input).not.toHaveAttribute("readonly");

    await user.type(input, "mercado");
    expect(input).toHaveValue("mercado");
  });
});

function renderText(field: Record<string, unknown>, query = "") {
  render(
    <FormBuilder
      schema={schema}
      sections={[{ fields: [{ type: "text", name: "query", label: "Buscar cliente", ...field }] }]}
      defaultValues={{ query }}
      onSubmit={vi.fn(async () => {})}
      submitLabel="Buscar"
    />,
  );
}

describe("props comuns do campo de texto", () => {
  it("clearable: Limpar zera o valor e devolve o foco ao input (rótulo em componente)", async () => {
    renderText(
      {
        clearable: true,
        label: (
          <span>
            Buscar <strong>cliente</strong>
          </span>
        ),
      },
      "mercado",
    );

    const input = screen.getByLabelText("Buscar cliente");
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }));

    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Limpar" })).not.toBeInTheDocument();
  });

  it("counter com limite mostra quantos caracteres há de quantos cabem", async () => {
    const user = typing();
    renderText({ counter: 20 });

    await user.type(screen.getByLabelText("Buscar cliente"), "abcde");

    expect(screen.getByText("5/20")).toBeInTheDocument();
  });

  it("counter acima do limite marca o contador como estourado", async () => {
    const user = typing();
    render(<TextField label="Título" counter={5} />);
    const input = screen.getByRole("textbox", { name: "Título" });

    await user.type(input, "abcde");
    expect(screen.getByText("5/5")).not.toHaveAttribute("data-over");

    await user.type(input, "f");
    expect(screen.getByText("6/5")).toHaveAttribute("data-over");
  });

  it("anuncia pela região do kit só ao cruzar o limite do contador", async () => {
    const user = typing();
    render(<TextField label="Título" counter={3} />);
    const input = screen.getByRole("textbox", { name: "Título" });
    const region = () => document.querySelector('[data-kit-announcer="polite"]');

    // O campo não monta região viva própria: o anúncio sai pelo `useAnnounce`.
    expect(document.querySelector("[aria-live]:not([data-kit-announcer])")).toBeNull();
    await user.type(input, "abc");
    const before = region()?.firstElementChild;

    await user.type(input, "d");
    const first = region()?.firstElementChild;
    expect(first).not.toBe(before);
    expect(first).toHaveTextContent("Acima do limite de 3 caracteres");

    // Seguir digitando acima do limite não repete o anúncio.
    await user.type(input, "e");
    expect(region()?.firstElementChild).toBe(first);
  });

  it("readonly não aceita digitação, não fica desabilitado e esconde o Limpar", async () => {
    renderText({ readonly: true, clearable: true }, "mercado");

    const input = screen.getByLabelText("Buscar cliente");
    await userEvent.click(input);
    expect(input).toHaveFocus();
    await userEvent.keyboard("x");

    expect(input).toHaveValue("mercado");
    expect(input).toBeEnabled();
    expect(input).not.toHaveAttribute("aria-disabled");
    expect(screen.queryByRole("button", { name: "Limpar" })).not.toBeInTheDocument();
  });

  it("inputType email vira type=email e autoComplete passa ao input", () => {
    render(<TextField label="E-mail" inputType="email" autoComplete="email" />);

    const input = screen.getByRole("textbox", { name: "E-mail" });
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("autocomplete", "email");
  });

  it("clearable do KitDefaults mostra Limpar e a config false o esconde", () => {
    render(
      <KitDefaults value={{ Field: { clearable: true } }}>
        <TextField label="Cliente" defaultValue="Mercado Bom Preço" />
        <TextField label="Código" defaultValue="CAF-006" clearable={false} />
      </KitDefaults>,
    );

    const clientBox = screen
      .getByRole("textbox", { name: "Cliente" })
      .closest<HTMLElement>("[data-slot=field-box]")!;
    expect(screen.getAllByRole("button", { name: "Limpar" })).toHaveLength(1);
    expect(within(clientBox).getByRole("button", { name: "Limpar" })).toBeInTheDocument();
  });
});

describe("densidade da moldura por breakpoint", () => {
  const box = (name: string) =>
    screen.getByRole("textbox", { name }).closest("[data-slot=field-box]");

  it("density por breakpoint da instância e da global gera a altura de cada breakpoint, sem aviso", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <KitDefaults value={{ global: { density: { base: "compact", lg: "comfortable" } } }}>
        <TextField label="SKU" density={{ base: "compact", md: "default" }} />
        <TextField label="Cliente" />
      </KitDefaults>,
    );

    expect(box("SKU")).toHaveClass(
      "min-h-(--density-compact-field-height)",
      "md:min-h-(--density-default-field-height)",
    );
    expect(box("Cliente")).toHaveClass(
      "min-h-(--density-compact-field-height)",
      "lg:min-h-(--density-comfortable-field-height)",
    );
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("na pílula carregando, o raio do traço segue a densidade de cada breakpoint", () => {
    render(
      <>
        <TextField
          label="SKU"
          rounded="full"
          loading
          density={{ base: "compact", md: "comfortable" }}
        />
        <TextField label="Cliente" rounded="full" loading />
      </>,
    );

    expect(box("SKU")).toHaveClass(
      "[--loading-radius:calc(var(--density-compact-field-height)/2)]",
      "md:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
    );
    expect(box("Cliente")).toHaveClass("[--loading-radius:calc(var(--density-field-height)/2)]");
  });
});

describe("campo de texto com botão dentro da moldura", () => {
  it("o botão do appendInner fica dentro da moldura e o clique nele age sem mover o foco para o input", async () => {
    const onSearch = vi.fn();
    render(
      <TextField
        label="CEP"
        mask="cep"
        defaultValue="01310100"
        slots={{
          appendInner: (
            <button type="button" onClick={onSearch}>
              Buscar
            </button>
          ),
        }}
      />,
    );

    const input = screen.getByRole("textbox", { name: "CEP" });
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));

    expect(onSearch).toHaveBeenCalledOnce();
    expect(input).not.toHaveFocus();
    expect(input.closest("[data-slot=field-box]")).toContainElement(
      screen.getByRole("button", { name: "Buscar" }),
    );
  });
});

function renderMasked(field: Record<string, unknown>) {
  const onSubmit = vi.fn(async () => {});
  render(
    <FormBuilder
      schema={z.object({ document: z.string() })}
      sections={[{ fields: [{ type: "text", name: "document", label: "Documento", ...field }] }]}
      defaultValues={{ document: "" }}
      onSubmit={onSubmit}
      submitLabel="Salvar"
    />,
  );
  return onSubmit;
}

describe("campo de texto com máscara", () => {
  it("CPF: mostra a máscara e guarda só os dígitos", async () => {
    const user = typing();
    const onSubmit = renderMasked({ mask: "cpf" });

    const input = screen.getByLabelText("Documento");
    await user.type(input, "12345678901");
    expect(input).toHaveValue("123.456.789-01");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "12345678901" });
  });

  it("CNPJ alfanumérico: maiusculiza e guarda sem pontuação", async () => {
    const user = typing();
    const onSubmit = renderMasked({ mask: "cnpj" });

    const input = screen.getByLabelText("Documento");
    await user.type(input, "12abc34501de35");
    expect(input).toHaveValue("12.ABC.345/01DE-35");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "12ABC34501DE35" });
  });

  it("com preserveMask, guarda o valor mascarado", async () => {
    const user = typing();
    const onSubmit = renderMasked({ mask: "cpf", preserveMask: true });

    await user.type(screen.getByLabelText("Documento"), "12345678901");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "123.456.789-01" });
  });

  it("telefone: fixo com 10 dígitos e celular com 11", async () => {
    const user = typing();
    renderMasked({ mask: "phone" });

    const input = screen.getByLabelText("Documento");
    await user.type(input, "1133334444");
    expect(input).toHaveValue("(11) 3333-4444");

    await user.clear(input);
    await user.type(input, "11987654321");
    expect(input).toHaveValue("(11) 98765-4321");
  });

  it("padrão próprio: # aceita dígito, A aceita letra e o resto é fixo", async () => {
    const user = typing();
    const onSubmit = renderMasked({ mask: "AAA-####" });

    const input = screen.getByLabelText("Documento");
    await user.type(input, "abc1234x5");
    expect(input).toHaveValue("abc-1234");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "abc1234" });
  });

  it("máscara cpf abre teclado numérico e phone, o de telefone", () => {
    render(
      <>
        <TextField label="CPF" mask="cpf" />
        <TextField label="Telefone" mask="phone" />
        <TextField label="Código" mask="AAA-####" />
      </>,
    );

    expect(screen.getByRole("textbox", { name: "CPF" })).toHaveAttribute("inputmode", "numeric");
    expect(screen.getByRole("textbox", { name: "Telefone" })).toHaveAttribute("inputmode", "tel");
    expect(screen.getByRole("textbox", { name: "Código" })).not.toHaveAttribute("inputmode");
  });
});

describe("máscara: caractere fixo digitado", () => {
  it("o traço digitado aparece, o próximo caractere entra depois dele e o valor segue cru", async () => {
    const user = typing();
    const onSubmit = renderMasked({ mask: "XXXX-XXXX" });

    const input = screen.getByLabelText<HTMLInputElement>("Documento");
    await user.type(input, "ABCD-");
    expect(input).toHaveValue("ABCD-");
    expect(input.selectionStart).toBe(5);

    await user.keyboard("2345");
    expect(input).toHaveValue("ABCD-2345");

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "ABCD2345" });
  });

  it("Backspace apaga o ponto digitado; depois, o dígito", async () => {
    const user = typing();
    renderMasked({ mask: "cpf" });

    const input = screen.getByLabelText("Documento");
    await user.type(input, "529.");
    expect(input).toHaveValue("529.");

    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("529");
    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("52");
  });

  it("ao sair do campo, o caractere fixo solto no fim some", async () => {
    const user = typing();
    renderMasked({ mask: "cep" });

    const input = screen.getByLabelText("Documento");
    await user.type(input, "01310-");
    expect(input).toHaveValue("01310-");

    await user.tab();
    expect(input).toHaveValue("01310");
  });

  it("valor trocado de fora não traz de volta o texto digitado antes", async () => {
    const user = typing();
    const { rerender } = render(<TextField label="CEP" mask="cep" value="01310" />);
    const input = screen.getByRole("textbox", { name: "CEP" });
    await user.type(input, "-");
    expect(input).toHaveValue("01310-");

    rerender(<TextField label="CEP" mask="cep" value="20040" />);
    expect(input).toHaveValue("20040");
    rerender(<TextField label="CEP" mask="cep" value="01310" />);
    expect(input).toHaveValue("01310");
  });
});

describe("máscara: cursor, função e valor desconhecido", () => {
  it("corrigir um dígito no meio mantém o cursor no lugar", async () => {
    const user = typing();
    const onSubmit = renderMasked({ mask: "cpf" });

    const input = screen.getByLabelText<HTMLInputElement>("Documento");
    await user.type(input, "12345678901");
    // Cursor logo depois do "4" de "123.456.789-01".
    input.setSelectionRange(5, 5);
    await userEvent.keyboard("{Backspace}");
    expect(input.selectionStart).toBe(3);
    await userEvent.keyboard("9");

    expect(input).toHaveValue("123.956.789-01");
    expect(input.selectionStart).toBe(5);

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "12395678901" });
  });

  it("máscara por função troca de padrão conforme o que foi digitado", async () => {
    const user = typing();
    const onSubmit = renderMasked({
      mask: (typed: string) => (typed.replace(/\D/g, "").length > 8 ? "#####-####" : "####-####"),
    });

    const input = screen.getByLabelText("Documento");
    await user.type(input, "33334444");
    expect(input).toHaveValue("3333-4444");

    await user.clear(input);
    await user.type(input, "987654321");
    expect(input).toHaveValue("98765-4321");

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ document: "987654321" });
  });

  it("preset digitado errado falha dizendo qual", () => {
    // O React registra o erro de renderização no console; aqui ele é o esperado.
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderMasked({ mask: "cfp" })).toThrow(/"cfp"/);
    consoleError.mockRestore();
  });
});

describe("moldura: rótulo, largura, atributos do input e tonal", () => {
  it("labelPlacement hidden: o rótulo sai da tela e segue como nome do input", () => {
    render(<TextField label="Buscar pedidos" labelPlacement="hidden" />);

    expect(screen.getByRole("textbox", { name: "Buscar pedidos" })).toBeInTheDocument();
    expect(screen.getByText("Buscar pedidos")).toHaveClass("sr-only");
  });

  it("labelPlacement inline põe o rótulo e a moldura na mesma linha, com o padrão do KitDefaults", () => {
    const { container } = render(
      <KitDefaults value={{ Field: { labelPlacement: "inline" } }}>
        <TextField label="Cliente" hint="Nome fantasia." />
      </KitDefaults>,
    );

    const row = container.querySelector('[data-slot="field-inline"]');
    expect(row).toContainElement(screen.getByText("Cliente"));
    expect(row).toContainElement(screen.getByRole("textbox", { name: "Cliente" }));
    // A ajuda fica fora da linha, embaixo.
    expect(row).not.toContainElement(screen.getByText("Nome fantasia."));
    expect(container.querySelector('[data-label-placement="inline"]')).toBeInTheDocument();
  });

  it("labelPlacement por breakpoint resolve por CSS, com o base no data-*", () => {
    const { container } = render(
      <TextField label="Buscar" labelPlacement={{ base: "hidden", md: "inline" }} />,
    );

    expect(screen.getByRole("textbox", { name: "Buscar" })).toBeInTheDocument();
    expect(screen.getByText("Buscar")).toHaveClass("sr-only", "md:not-sr-only");
    expect(container.querySelector('[data-slot="field-inline"]')).toHaveClass(
      "flex-col",
      "md:flex-row",
    );
    expect(container.querySelector('[data-label-placement="hidden"]')).toBeInTheDocument();
  });

  it("width liga a largura por breakpoint na raiz do campo", () => {
    render(<TextField label="Cliente" width={{ base: "full", md: "auto" }} data-testid="campo" />);

    const root = screen.getByTestId("campo");
    expect(root).toHaveClass("w-(--fw-base)", "md:w-(--fw-md)");
    expect(root.style.getPropertyValue("--fw-base")).toBe("100%");
    expect(root.style.getPropertyValue("--fw-md")).toBe("fit-content");
  });

  it("slotProps.input leva os atributos nativos ao input, sob o padrão do KitDefaults", () => {
    render(
      <KitDefaults value={{ Field: { slotProps: { input: { autoComplete: "off" } } } }}>
        <TextField label="Apelido" slotProps={{ input: { maxLength: 20, enterKeyHint: "send" } }} />
      </KitDefaults>,
    );

    const input = screen.getByRole("textbox", { name: "Apelido" });
    expect(input).toHaveAttribute("maxlength", "20");
    expect(input).toHaveAttribute("enterkeyhint", "send");
    expect(input).toHaveAttribute("autocomplete", "off");
  });

  it("tonal com rounded full arredonda os quatro cantos (a pílula preenchida)", () => {
    const { container } = render(<TextField label="Buscar" variant="tonal" rounded="full" />);

    const box = container.querySelector('[data-slot="field-box"]');
    expect(box).toHaveAttribute("data-variant", "tonal");
    expect(box).toHaveClass("rounded-full", "bg-muted");
    expect(box).not.toHaveClass("rounded-b-none");
  });

  it("solo tem o fundo muted sem fio fora do foco, e o fio do foco segue na moldura", () => {
    const { container } = render(<TextField label="Buscar" variant="solo" />);

    const box = container.querySelector('[data-slot="field-box"]');
    expect(box).toHaveAttribute("data-variant", "solo");
    expect(box).toHaveClass(
      "bg-muted",
      "border-transparent",
      "has-[[data-field-control]:focus-visible]:border-ring",
    );
    expect(box).not.toHaveClass("border-muted-foreground");
  });
});
