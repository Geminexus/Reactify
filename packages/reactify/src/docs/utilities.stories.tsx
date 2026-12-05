import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";

import {
  CollectionEngine,
  ContainerBreakpoints,
  CustomerForm,
  CustomerFormEnglish,
  FormatPanel,
  MaskPlayground,
  MediaQueryBadge,
  StandaloneCheck,
} from "./utilities-examples";
import preview from "../../../../apps/storybook/.storybook/preview";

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

export const MotorDeDados = meta.story({
  name: "Motor de dados",
  parameters: {
    docs: {
      description: {
        story:
          'A `List` só mostra; a busca, a ordem e a página vêm do `useCollection`, composto pelo dev com um `TextField`, um `SelectField`, a `List` em `layout="grid"` e a `Pagination`. A busca ignora caixa e acento (“cafe” acha “Café”), e “Mais vendidos” é um `sortBy` próprio, fora dos campos.',
      },
    },
  },
  render: () => <CollectionEngine />,
  play: async ({ canvas }) => {
    const list = () => canvas.getByRole("list", { name: "Produtos" });
    await expect(within(list()).getAllByRole("listitem")[0]).toHaveTextContent("Filtro de papel");
    await userEvent.type(canvas.getByLabelText("Buscar produto"), "cafe");
    await waitFor(() => expect(within(list()).getAllByRole("listitem")).toHaveLength(3));
    await expect(within(list()).getByText("Café moído extraforte 500 g")).toBeInTheDocument();
  },
});

export const Cortes = meta.story({
  name: "Cortes",
  parameters: {
    docs: {
      description: {
        story:
          'A engine de cortes por contêiner: o controle muda a largura do painel, e o `useContainerDisplay` diz o corte dele, com os mesmos nomes e valores da tela (`sm` 640px, `md` 768px, medidos na área de dentro). A grade de produtos usa `useResponsiveValue({ base: 1, sm: 2, md: 3 }, { container })`: uma coluna abaixo de 640px, duas até 768px e três a partir dele. A linha de cima faz o mesmo só com CSS, pela variante `@kit-md:`. O `useDisplay()` e o `useBreakpoint("md")` da tela não mudam com o painel.',
      },
    },
  },
  render: () => <ContainerBreakpoints />,
  play: async ({ canvas }) => {
    const slider = canvas.getByLabelText("Largura do painel");
    const grid = canvas.getByRole("list", { name: "Produtos" });
    const columns = () => getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    // O painel tem 16px de padding e 1px de borda de cada lado: a área de dentro
    // é a largura menos 34px.
    fireEvent.change(slider, { target: { value: "740" } });
    await waitFor(() => expect(canvas.getByTestId("container-name")).toHaveTextContent("sm"));
    await expect(columns()).toBe(2);
    // 790px de caixa dão 756px de área de dentro: ainda `sm` (a borda de fora
    // daria `md`). O JS e o `@kit-md:` do CSS concordam no limite.
    const cssBelow = canvas.getByText("Pelo CSS (@kit-md:): abaixo de md");
    const cssFromMd = canvas.getByText("Pelo CSS (@kit-md:): md ou mais");
    fireEvent.change(slider, { target: { value: "790" } });
    await waitFor(() => expect(canvas.getByText("756 px")).toBeInTheDocument());
    await expect(canvas.getByTestId("container-name")).toHaveTextContent("sm");
    await expect(columns()).toBe(2);
    await expect(cssBelow).toBeVisible();
    await expect(cssFromMd).not.toBeVisible();
    fireEvent.change(slider, { target: { value: "860" } });
    await waitFor(() => expect(canvas.getByTestId("container-name")).toHaveTextContent("md"));
    await expect(columns()).toBe(3);
    await expect(cssBelow).not.toBeVisible();
    await expect(cssFromMd).toBeVisible();
    fireEvent.change(slider, { target: { value: "500" } });
    await waitFor(() => expect(canvas.getByTestId("container-name")).toHaveTextContent("base"));
    await expect(columns()).toBe(1);
  },
});
