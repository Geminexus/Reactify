import { expect, userEvent, waitFor } from "storybook/test";

import {
  CustomerForm,
  CustomerFormEnglish,
  FormatPanel,
  MaskPlayground,
  MediaQueryBadge,
  StandaloneCheck,
} from "./utilities-examples";
import preview from "../../../../apps/docs/.storybook/preview";

// Os exemplos da página Fundamentos/Utilitários (`utilitarios.mdx`, ligada por
// `<Meta of>`). `!manifest`: não são peças do kit; a página continua no
// manifesto de docs.
const meta = preview.meta({
  title: "Fundamentos/Utilitários",
  tags: ["!autodocs", "!manifest"],
  parameters: { layout: "padded" },
});

export const Mascaras = meta.story({
  name: "Máscaras",
  parameters: {
    docs: {
      description: {
        story:
          "Os quatro presets (`cpf`, `cnpj`, `phone`, `cep`) sobre o mesmo texto digitado. `applyMask` devolve a forma mascarada e `unmask` só o que caiu nos tokens. O CNPJ aceita letras nas 12 primeiras posições e as põe em maiúscula.",
      },
    },
  },
  render: () => <MaskPlayground />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "CNPJ" }));
    const value = canvas.getByLabelText("Valor");
    await userEvent.clear(value);
    await userEvent.type(value, "12abc34501de35");
    await expect(canvas.getByText("12.ABC.345/01DE-35")).toBeInTheDocument();
    await expect(canvas.getByText("12ABC34501DE35")).toBeInTheDocument();
  },
});

export const Regras = meta.story({
  name: "Regras",
  parameters: {
    docs: {
      description: {
        story:
          'O cadastro de cliente com `rules.cpf()`, `rules.cnpj()`, `rules.phone({ required: false })`, `rules.cep()` e `z.email()`. O CPF com dígito verificador errado mostra "Digite um CPF válido."; o telefone, opcional, aceita o vazio. O envio lança `FormSubmitError` com o erro do servidor no campo CNPJ. Abaixo de 768px (`md`) cada campo ocupa a linha inteira.',
      },
    },
  },
  render: () => <CustomerForm />,
  play: async ({ canvas }) => {
    const cpf = canvas.getByLabelText("CPF");
    await userEvent.type(cpf, "52998224724");
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));
    await waitFor(() => expect(cpf).toHaveAccessibleDescription("Digite um CPF válido."));

    await userEvent.clear(cpf);
    await userEvent.type(cpf, "52998224725");
    await userEvent.type(canvas.getByLabelText("CNPJ"), "11222333000181");
    await userEvent.type(canvas.getByLabelText("CEP"), "01310100");
    await userEvent.type(canvas.getByLabelText("E-mail"), "compras@exemplo.com");
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));
    await waitFor(() =>
      expect(canvas.getByLabelText("CNPJ")).toHaveAccessibleDescription(
        "Já existe um cliente com este CNPJ.",
      ),
    );
  },
});

export const RegrasEmIngles = meta.story({
  name: "Regras em inglês",
  parameters: {
    docs: {
      description: {
        story:
          "O mesmo formulário sob um `KitProvider` com `enUSMessages`: as regras do kit trocam de idioma junto com o resto das mensagens.",
      },
    },
  },
  render: () => <CustomerFormEnglish />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));
    const cpf = canvas.getByLabelText("CPF");
    await waitFor(() => expect(cpf).toHaveAccessibleDescription("Fill in this field."));
    await userEvent.type(cpf, "52998224724");
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));
    await waitFor(() => expect(cpf).toHaveAccessibleDescription("Enter a valid CPF."));
  },
});

export const ForaDoFormulario = meta.story({
  name: "Fora do formulário",
  parameters: {
    docs: {
      description: {
        story:
          "`safeParse` com `{ error: createKitErrorMap(messages, locale) }` valida o CPF sem formulário e devolve a mesma mensagem traduzida. A regra aceita a forma crua e a mascarada completa.",
      },
    },
  },
  render: () => <StandaloneCheck />,
  play: async ({ canvas }) => {
    const cpf = canvas.getByLabelText("CPF");
    await userEvent.clear(cpf);
    await userEvent.type(cpf, "52998224724");
    await userEvent.click(canvas.getByRole("button", { name: "Validar" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Digite um CPF válido.");
    await userEvent.clear(cpf);
    await userEvent.type(cpf, "529.982.247-25");
    await userEvent.click(canvas.getByRole("button", { name: "Validar" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("CPF válido.");
  },
});

export const Formatacao = meta.story({
  name: "Formatação",
  parameters: {
    docs: {
      description: {
        story:
          "Os formatadores do `useFormat` no `locale` e na `currency` do provider. Os botões trocam o provider do quadro; `parseMoney` lê de volta o texto de moeda do locale.",
      },
    },
  },
  render: () => <FormatPanel />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/R\$\s1\.234,50/)).toBeInTheDocument();
    await expect(canvas.getByText("09/03/2026")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "en-US · USD" }));
    await expect(canvas.getByText("$1,234.50")).toBeInTheDocument();
    await expect(canvas.getByText("3/9/26")).toBeInTheDocument();
  },
});

export const Responsivo = meta.story({
  name: "Responsivo",
  parameters: {
    docs: {
      description: {
        story:
          'O `useMediaQuery(breakpointQuery("md"))` acompanha a largura da janela: a partir do corte `md` (48rem = 768px) o selo diz "A partir de md (768px)"; abaixo, "Abaixo de md (768px)".',
      },
    },
  },
  render: () => <MediaQueryBadge />,
});
