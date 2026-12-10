import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CheckboxField, type CheckboxFieldProps } from "./checkbox-field";

// Um invólucro do app que repassa a união inteira: precisa compilar.
function AppCheckbox(props: CheckboxFieldProps) {
  return <CheckboxField {...props} />;
}

const channels = [
  { value: "email", label: "E-mail" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push", disabled: true },
];

describe("campo checkbox", () => {
  it("checkbox com options guarda a lista marcada", async () => {
    const onChange = vi.fn();
    render(<CheckboxField label="Avisos por" options={channels} onChange={onChange} />);

    const group = screen.getByRole("group", { name: "Avisos por" });
    expect(group).toBeInTheDocument();

    await userEvent.click(screen.getByRole("checkbox", { name: "E-mail" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "SMS" }));
    expect(onChange).toHaveBeenLastCalledWith(["email", "sms"]);

    await userEvent.click(screen.getByRole("checkbox", { name: "E-mail" }));
    expect(onChange).toHaveBeenLastCalledWith(["sms"]);
  });

  it("marcar uma opção mantém o valor que está fora das opções", async () => {
    // O valor solto avisa em dev; aqui o que importa é ele não sumir.
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const onChange = vi.fn();
    render(
      <CheckboxField
        label="Etapas"
        options={["a", "b"]}
        value={["arquivado", "a"]}
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "b" }));

    expect(onChange).toHaveBeenLastCalledWith(["arquivado", "a", "b"]);
    error.mockRestore();
  });

  it('opção 42 e opção "42" se distinguem', async () => {
    const onChange = vi.fn();
    render(
      <form aria-label="Pedido">
        <CheckboxField
          name="referencias"
          label="Referências"
          options={[
            { value: 42, label: "Pedido 42" },
            { value: "42", label: "Código 42" },
          ]}
          onChange={onChange}
        />
      </form>,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "Código 42" }));
    expect(onChange).toHaveBeenLastCalledWith(["42"]);
    expect(screen.getByRole("checkbox", { name: "Pedido 42" })).not.toBeChecked();
    // O envio nativo do `<form>` leva o valor, nunca a chave interna.
    const form = screen.getByRole("form", { name: "Pedido" }) as HTMLFormElement;
    expect(new FormData(form).getAll("referencias")).toEqual(["42"]);

    await userEvent.click(screen.getByRole("checkbox", { name: "Pedido 42" }));
    expect(onChange).toHaveBeenLastCalledWith([42, "42"]);
  });

  it("opção desabilitada não se marca", async () => {
    const onChange = vi.fn();
    render(<CheckboxField label="Avisos por" options={channels} onChange={onChange} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Push" }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("o onChange do grupo recebe os valores com o tipo das opções", async () => {
    const seen: string[][] = [];
    render(
      <CheckboxField
        label="Avisos por"
        options={channels}
        // Sem anotação: o tipo vem das `options` (texto), e `toUpperCase` compila.
        onChange={(values) => seen.push(values.map((value) => value.toUpperCase()))}
      />,
    );

    await userEvent.click(screen.getByRole("checkbox", { name: "SMS" }));

    expect(seen).toEqual([["SMS"]]);
  });

  it("selectAll marca e desmarca as que se escolhem, fica misto e conta", async () => {
    const onChange = vi.fn();
    render(
      <CheckboxField
        label="Avisos por"
        options={channels}
        defaultValue={["sms"]}
        selectAll
        onChange={onChange}
      />,
    );
    const master = screen.getByRole("checkbox", { name: "Marcar todas" });
    expect(master).toHaveAttribute("aria-checked", "mixed");
    // O total conta só as que se escolhem; a forma segue o plural.
    expect(master).toHaveAccessibleDescription("1 de 2 marcada");

    await userEvent.click(master);
    // A desabilitada ("push") fica como estava.
    expect(onChange).toHaveBeenLastCalledWith(["email", "sms"]);
    expect(master).toHaveAttribute("aria-checked", "true");
    expect(master).toHaveAccessibleDescription("2 de 2 marcadas");

    await userEvent.click(master);
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(master).toHaveAttribute("aria-checked", "false");
  });

  it("labelPlacement hidden tira o rótulo da tela e mantém o nome", () => {
    render(<CheckboxField label="Com nota fiscal" labelPlacement="hidden" />);

    const box = screen.getByRole("checkbox", { name: "Com nota fiscal" });
    expect(screen.getByText("Com nota fiscal")).toHaveClass("sr-only");
    expect(box).toBeInTheDocument();
  });

  it("a caixa tem o raio com teto de um quarto do lado", () => {
    render(<CheckboxField label="Com nota fiscal" />);

    expect(screen.getByRole("checkbox", { name: "Com nota fiscal" })).toHaveClass(
      "rounded-[min(var(--radius-xs),25%)]",
    );
  });

  it("o invólucro com CheckboxFieldProps repassa as duas formas", () => {
    render(
      <>
        <AppCheckbox label="Com nota fiscal" />
        <AppCheckbox label="Avisos por" options={channels} />
      </>,
    );

    expect(screen.getByRole("checkbox", { name: "Com nota fiscal" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Avisos por" })).toBeInTheDocument();
  });

  it("sem options segue sim ou não", async () => {
    const onChange = vi.fn();
    render(<CheckboxField label="Com nota fiscal" onChange={onChange} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Com nota fiscal" }));

    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("campo checkbox: avisos", () => {
  it("inline sem options avisa", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<CheckboxField label="Com nota" name="invoiceInline" inline />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('CheckboxField "invoiceInline"'));
    error.mockRestore();
  });

  it("renderItem desenha o texto, a marca segue e o selected acompanha", async () => {
    const onChange = vi.fn();
    render(
      <CheckboxField
        label="Avisos por"
        options={channels}
        defaultValue={["sms"]}
        onChange={onChange}
        renderItem={(option, { selected, disabled }) => (
          <span data-testid={`opcao-${option.value}`} data-escolhida={selected} data-off={disabled}>
            {option.label}!
          </span>
        )}
      />,
    );
    expect(screen.getByTestId("opcao-sms")).toHaveAttribute("data-escolhida", "true");
    expect(screen.getByTestId("opcao-email")).toHaveAttribute("data-escolhida", "false");
    expect(screen.getByTestId("opcao-push")).toHaveAttribute("data-off", "true");

    await userEvent.click(screen.getByText("E-mail!"));
    expect(onChange).toHaveBeenLastCalledWith(["email", "sms"]);

    screen.getByRole("checkbox", { name: "E-mail!" }).focus();
    await userEvent.keyboard(" ");
    expect(onChange).toHaveBeenLastCalledWith(["sms"]);
  });

  it("rótulo em nó com textValue é o nome; o selo não entra", () => {
    render(
      <CheckboxField
        label="Avisos por"
        options={[
          {
            value: "whatsapp",
            label: (
              <>
                WhatsApp <span>novo</span>
              </>
            ),
            textValue: "WhatsApp",
          },
          { value: "push", label: "Push", disabled: "Instale o app" },
        ]}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "WhatsApp" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Push/ })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Instale o app")).toBeVisible();
  });
});
