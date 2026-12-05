import { expect, fn, userEvent, within } from "storybook/test";
import { AtSignIcon } from "lucide-react";
import { z } from "zod";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { fieldsSchema, oneField } from "./field-stories.fixtures";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { searchPeople } from "./product-form.fixtures";
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Formulário/Campos/Texto e número",
  component: FormBuilder<typeof fieldsSchema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    schema: fieldsSchema,
    sections: oneField("textarea").sections,
    onSubmit: fn(async () => {}),
    submitLabel: "Validar",
  },
  parameters: {
    docs: {
      description: {
        component:
          "`text`, `textarea`, `number`, `currency` e `otp`, com as props comuns dos campos de texto (`hint`, `clearable`, `counter`, `prefix`/`suffix`, `mask`). A visão geral e a responsividade estão em Formulário/Campos.",
      },
    },
  },
});

export const Textarea = meta.story();

export const Numero = meta.story({
  name: "Número",
  args: { ...oneField("number"), defaultValues: { number: 12 } },
});

const notesSchema = z.object({ notes: z.string().optional() });

export const AreaComLinhas = meta.story({
  name: "Área com linhas mínima e máxima",
  render: () => (
    <FormBuilder
      schema={notesSchema}
      sections={[
        {
          fields: [
            {
              type: "textarea",
              name: "notes",
              label: "Instruções de entrega",
              hint: "Começa com 8 linhas e cresce até 12; depois disso, rola.",
              rows: 8,
              maxRows: 12,
            },
          ],
        },
      ]}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByRole("textbox", { name: "Instruções de entrega" });
    const style = getComputedStyle(area);
    const line = parseFloat(style.lineHeight);
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);

    await expect(area.getBoundingClientRect().height).toBeGreaterThanOrEqual(8 * line);

    await userEvent.click(area);
    await userEvent.paste("Deixar com o porteiro.\n".repeat(30));
    await expect(area.getBoundingClientRect().height).toBeLessThanOrEqual(12 * line + padding + 1);
    await expect(area.scrollHeight).toBeGreaterThan(area.clientHeight);
  },
  parameters: {
    docs: {
      description: {
        story:
          "`rows` é a altura mínima, em linhas; `maxRows` é a máxima, e o texto rola depois dela. Sem `rows`, a área começa com 96px.",
      },
    },
  },
});

const numberSchema = z.object({
  batch: z.number().optional(),
  weight: z.number().optional(),
});

export const NumeroComPasso = meta.story({
  name: "Número com step e precision",
  render: () => (
    <FormBuilder
      schema={numberSchema}
      sections={[
        {
          fields: [
            {
              type: "number",
              name: "batch",
              label: "Tamanho do lote",
              hint: "De 5 em 5, entre 5 e 100.",
              step: 5,
              min: 5,
              max: 100,
            },
            {
              type: "number",
              name: "weight",
              label: "Peso por unidade (kg)",
              step: 0.05,
              min: 0,
              max: 2,
              precision: 2,
            },
          ],
        },
      ]}
      defaultValues={{ batch: 10, weight: 0.7 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole("button", { name: "Aumentar" })[0]!);
    await expect(canvas.getByLabelText("Tamanho do lote")).toHaveValue("15");
  },
  parameters: {
    docs: {
      description: {
        story:
          "`step` (padrão 1) vale para os botões e para as setas do teclado, que param em `min` e `max`. `precision` fixa as casas decimais na exibição, no `locale` do `KitProvider`.",
      },
    },
  },
});

const narrowSchema = z.object({
  quantity: z.number().optional(),
  stock: z.number().optional(),
});

export const NumeroEstreito = meta.story({
  name: "Número em coluna estreita",
  render: () => (
    <div className="w-[180px]">
      <FormBuilder
        schema={narrowSchema}
        sections={[
          {
            fields: [
              { type: "number", name: "quantity", label: "Quantidade" },
              { type: "number", name: "stock", label: "Estoque", suffix: "un" },
            ],
          },
        ]}
        defaultValues={{ quantity: 1, stock: 40 }}
        onSubmit={fn(async () => {})}
        submitLabel="Salvar"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const label of ["Quantidade", "Estoque"]) {
      const boxEl = canvas
        .getByRole("textbox", { name: label })
        .closest("[data-slot=field-box]") as HTMLElement;
      const increase = within(boxEl).getByRole("button", { name: "Aumentar" });
      const box = boxEl.getBoundingClientRect();
      const button = increase.getBoundingClientRect();
      await expect(button.width).toBeGreaterThan(0);
      await expect(button.right).toBeLessThanOrEqual(box.right + 0.5);
    }
  },
  parameters: {
    docs: {
      description: {
        story: "Numa coluna de 180px, os passos − e + continuam dentro da moldura.",
      },
    },
  },
});

const maskSchema = z.object({
  cpf: z.string().optional(),
  cnpj: z.string().optional(),
  phone: z.string().optional(),
  cep: z.string().optional(),
  plate: z.string().optional(),
  cpfMasked: z.string().optional(),
});

export const Mascara = meta.story({
  name: "Máscara",
  render: () => (
    <FormBuilder
      schema={maskSchema}
      sections={[
        {
          title: "Presets",
          fields: [
            { type: "text", name: "cpf", label: "CPF", mask: "cpf", colSpan: 6 },
            { type: "text", name: "cnpj", label: "CNPJ", mask: "cnpj", colSpan: 6 },
            {
              type: "text",
              name: "phone",
              label: "Telefone",
              hint: "Fixo com 10 dígitos ou celular com 11.",
              mask: "phone",
              colSpan: 6,
            },
            { type: "text", name: "cep", label: "CEP", mask: "cep", colSpan: 6 },
          ],
        },
        {
          title: "Padrão próprio e preserveMask",
          fields: [
            {
              type: "text",
              name: "plate",
              label: "Placa",
              hint: "Padrão AAA#A##: três letras, um dígito, uma letra e dois dígitos.",
              mask: "AAA#A##",
              colSpan: 6,
            },
            {
              type: "text",
              name: "cpfMasked",
              label: "CPF com a máscara no valor",
              mask: "cpf",
              preserveMask: true,
              colSpan: 6,
            },
          ],
        },
      ]}
      defaultValues={{ cpf: "12345678901", phone: "11987654321" }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("CEP"), "01310100");
    await expect(canvas.getByLabelText("CEP")).toHaveValue("01310-100");
  },
  parameters: {
    docs: {
      description: {
        story:
          '`mask` aceita um preset (`cpf`, `cnpj`, `phone`, `cep`; o `cnpj` aceita letras nas 12 primeiras posições, maiusculizadas), um padrão (`#` dígito, `A` letra, `X` qualquer; o resto é fixo) ou uma função que devolve o padrão para o texto digitado. O campo sempre mostra o valor mascarado; o formulário recebe só o que foi digitado nos tokens ("12345678901"), ou o valor mascarado com `preserveMask`.',
      },
    },
  },
});

const currencySchema = z.object({ budget: z.number().optional() });

export const Moeda = meta.story({
  render: () => (
    <FormBuilder
      schema={currencySchema}
      sections={[
        {
          fields: [
            {
              type: "currency",
              name: "budget",
              label: "Limite de crédito mensal",
              clearable: true,
            },
          ],
        },
      ]}
      defaultValues={{ budget: 1234.5 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`currency` (padrão: a `currency` do `KitProvider`, `"BRL"` sem ela) no formato do `locale` do `KitProvider`. Ao focar, vira o número simples ("1234,50"); enquanto se digita, o texto fica como foi escrito; ao sair, aparece formatado. O formulário guarda o número puro (`1234.5`), arredondado às casas da moeda: o que se guarda é o que aparece.',
      },
    },
  },
});

export const MoedaEmOutroLocale = meta.story({
  name: "Moeda em outro locale",
  render: () => (
    <KitProvider locale="en-US">
      <FormBuilder
        schema={currencySchema}
        sections={[
          {
            fields: [
              { type: "currency", name: "budget", label: "Monthly budget", currency: "USD" },
            ],
          },
        ]}
        defaultValues={{ budget: 1234.5 }}
        onSubmit={fn(async () => {})}
        submitLabel="Validar"
      />
    </KitProvider>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Com `KitProvider locale="en-US"` e `currency: "USD"`, o mesmo valor aparece como "$1,234.50", e a vírgula passa a separar milhar na digitação.',
      },
    },
  },
});

export const Codigo = meta.story({
  name: "Código (OTP)",
  args: oneField("otp"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByLabelText("Dígito 1 de 6"));
    await userEvent.paste("482913");
    await expect(canvas.getByLabelText("Dígito 6 de 6")).toHaveValue("3");
  },
  parameters: {
    docs: {
      description: {
        story:
          "`length` casas, uma por dígito; o valor é a string inteira. Digitar avança, Backspace volta, e colar o código (ou o preenchimento automático do celular) preenche todas as casas. O grupo leva o rótulo do campo e cada casa tem o próprio nome.",
      },
    },
  },
});

export const CodigoVerificando = meta.story({
  name: "Código verificando, oculto",
  render: () => (
    <FormBuilder
      schema={z.object({ code: z.string().length(6) })}
      sections={[
        {
          fields: [
            {
              type: "otp",
              name: "code",
              label: "Código de entrega",
              hint: "Enviado ao cliente por SMS.",
              length: 6,
              masked: true,
              loading: true,
            },
          ],
        },
      ]}
      defaultValues={{ code: "482913" }}
      onSubmit={fn(async () => {})}
      submitLabel="Confirmar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`masked` troca as casas por `type="password"`; `loading` põe o traço na borda de cada casa e `aria-busy` no grupo, enquanto o app confere o código. `onComplete` avisa quando o código fecha, `submitOnComplete` envia o formulário e `pattern="alphanumeric"` aceita letras em maiúsculas.',
      },
    },
  },
});
/*
 * Props comuns dos campos de texto, uma story por grupo. Cada campo é
 * opcional, para a story mostrar a aparência sem erro.
 */

const hintSchema = z.object({ name: z.string().optional(), webhook: z.string().optional() });

export const AjudaERotulo = meta.story({
  name: "Ajuda e rótulo",
  render: () => (
    <FormBuilder
      schema={hintSchema}
      sections={[
        {
          fields: [
            {
              type: "text",
              name: "name",
              label: "Nome da loja",
              hint: "Aparece nas notas fiscais e nos relatórios.",
            },
            {
              type: "text",
              name: "webhook",
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <AtSignIcon className="size-4 text-muted-foreground" aria-hidden />
                  Endereço de aviso <em className="text-muted-foreground not-italic">(opcional)</em>
                </span>
              ),
              hint: (
                <>
                  Recebe um POST a cada pedido pago. <a href="#formato">Ver o formato</a>.
                </>
              ),
            },
          ],
        },
      ]}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`hint` é o texto de apoio sob o campo (aceita link) e entra na descrição acessível do controle. Todo campo aceita `hint`. O `label` aceita componente; o nome acessível é o texto que ele renderiza.",
      },
    },
  },
});

const clearableSchema = z.object({
  text: z.string().optional(),
  textarea: z.string().optional(),
  number: z.number().optional(),
  autocomplete: z.string().optional(),
  date: z.date().optional(),
});

export const Limpar = meta.story({
  render: () => (
    <FormBuilder
      schema={clearableSchema}
      sections={[
        {
          fields: [
            { type: "text", name: "text", label: "Nome do cliente", clearable: true },
            { type: "textarea", name: "textarea", label: "Observações", clearable: true, rows: 2 },
            { type: "number", name: "number", label: "Quantidade por caixa", clearable: true },
            {
              type: "autocomplete",
              name: "autocomplete",
              label: "Responsável",
              loadOptions: searchPeople,
              clearable: true,
            },
            { type: "date", name: "date", label: "Repor em", clearable: true },
          ],
        },
      ]}
      defaultValues={{
        text: "Mercado Bom Preço",
        textarea: "Entregar pela doca 2, das 8h às 12h.",
        number: 12,
        autocomplete: "u-02",
        date: new Date(2027, 0, 15),
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Nome do cliente" });
    const [clear] = canvas.getAllByRole("button", { name: "Limpar" });
    await userEvent.click(clear!);
    await expect(input).toHaveValue("");
    await expect(input).toHaveFocus();
  },
  parameters: {
    docs: {
      description: {
        story:
          '`clearable` mostra o botão "Limpar" dentro da moldura, só quando há valor. Limpar passa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao campo. Vale para text, textarea, number, autocomplete e date.',
      },
    },
  },
});

const counterSchema = z.object({
  title: z.string().max(40).optional(),
  summary: z.string().optional(),
});

export const Contador = meta.story({
  render: () => (
    <FormBuilder
      schema={counterSchema}
      sections={[
        {
          fields: [
            { type: "text", name: "title", label: "Título da campanha", counter: 40 },
            { type: "textarea", name: "summary", label: "Resumo", counter: true, rows: 3 },
          ],
        },
      ]}
      defaultValues={{ title: "Liquidação de verão", summary: "" }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`counter` mostra quantos caracteres há (`true`) ou "atual/máximo" (um número), ao lado da ajuda e ligado ao campo pela descrição acessível. Só mostra: o limite é regra do schema (`max`), e a digitação não é cortada. Vale para text e textarea.',
      },
    },
  },
});

export const ContadorEstourado = meta.story({
  name: "Contador estourado",
  render: () => (
    <FormBuilder
      schema={counterSchema}
      sections={[
        {
          fields: [{ type: "text", name: "title", label: "Título da campanha", counter: 20 }],
        },
      ]}
      defaultValues={{ title: "Liquidação de verão com frete grátis" }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const counter = canvas.getByText("36/20");
    await expect(counter).toHaveAttribute("data-over");
  },
  parameters: {
    docs: {
      description: {
        story:
          "Acima do limite de `counter`, o contador troca para a cor de erro e leva `data-over`. A digitação não é cortada: o limite em si é regra do schema.",
      },
    },
  },
});

const weightSchema = z.object({ weight: z.number().optional(), code: z.number().optional() });

export const NumeroSemPassos = meta.story({
  name: "Número sem passos",
  render: () => (
    <FormBuilder
      schema={weightSchema}
      sections={[
        {
          fields: [
            {
              type: "number",
              name: "weight",
              label: "Peso da embalagem",
              suffix: "kg",
              controls: "hidden",
              step: 0.1,
              precision: 1,
              colSpan: 6,
            },
            {
              type: "number",
              name: "code",
              label: "Código do lote",
              controls: "hidden",
              colSpan: 6,
            },
          ],
        },
      ]}
      defaultValues={{ weight: 2.4, code: 20418 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: "Aumentar" })).toBeNull();
    await userEvent.click(canvas.getByLabelText("Peso da embalagem"));
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByLabelText("Peso da embalagem")).toHaveValue("2,5");
  },
  parameters: {
    docs: {
      description: {
        story:
          '`controls: "hidden"` tira os botões − e + (peso, preço e código não pedem passo). As setas do teclado seguem andando de `step` em `step`.',
      },
    },
  },
});

const postalSchema = z.object({ postalCode: z.string().optional() });

export const ComBotaoInterno = meta.story({
  name: "Com botão interno",
  render: () => (
    <FormBuilder
      schema={postalSchema}
      sections={[
        {
          fields: [
            {
              type: "text",
              name: "postalCode",
              label: "CEP de entrega",
              mask: "cep",
              clearable: true,
              slots: {
                appendInner: (
                  <Button size="sm" variant="tonal" onClick={fn()}>
                    Buscar
                  </Button>
                ),
              },
            },
          ],
        },
      ]}
      defaultValues={{ postalCode: "01310100" }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas
      .getByRole("textbox", { name: "CEP de entrega" })
      .closest("[data-slot=field-box]") as HTMLElement;
    await expect(within(box).getByRole("button", { name: "Buscar" })).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story:
          "`slots.prependInner` e `slots.appendInner` põem conteúdo interativo dentro da moldura (um botão de busca, um seletor de unidade). Diferente de `prependIcon` e `appendIcon`, não são decorativos: clicar neles não move o foco para o campo.",
      },
    },
  },
});

const loginSchema = z.object({ email: z.string().optional(), password: z.string().optional() });

export const SenhaDeLogin = meta.story({
  name: "Senha de login",
  render: () => (
    <FormBuilder
      schema={loginSchema}
      sections={[
        {
          fields: [
            {
              type: "text",
              name: "email",
              label: "E-mail",
              inputType: "email",
              autoComplete: "username",
            },
            {
              type: "secret",
              name: "password",
              label: "Senha",
              revealable: true,
              autoComplete: "current-password",
            },
          ],
        },
      ]}
      onSubmit={fn(async () => {})}
      submitLabel="Entrar"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("E-mail")).toHaveAttribute("type", "email");
    await expect(canvas.getByLabelText("Senha")).toHaveAttribute(
      "autocomplete",
      "current-password",
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          '`inputType` ("email", "tel", "url", "search") escolhe o teclado do celular e `autoComplete` deixa o navegador preencher. Na senha, o padrão é `new-password` (cadastro); `current-password` serve ao login e libera o gerenciador de senhas.',
      },
    },
  },
});

const affixSchema = z.object({
  price: z.string().optional(),
  site: z.string().optional(),
  weight: z.number().optional(),
});

export const PrefixoESufixo = meta.story({
  name: "Prefixo e sufixo",
  render: () => (
    <FormBuilder
      schema={affixSchema}
      sections={[
        {
          fields: [
            { type: "text", name: "price", label: "Frete fixo", prefix: "R$", suffix: "/pedido" },
            { type: "text", name: "site", label: "Site", prefix: "https://" },
            { type: "number", name: "weight", label: "Peso máximo", suffix: "kg" },
          ],
        },
      ]}
      defaultValues={{ price: "25,00", weight: 12 }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`prefix` e `suffix` são texto fixo dentro da moldura, fora do valor. Como dão sentido ao valor (a moeda, a unidade), entram na descrição acessível do campo. Vale para text e number.",
      },
    },
  },
});

const stockSchema = z.object({
  sku: z.string().min(1),
  quantity: z.number().int().min(1),
  pickupCode: z.string().length(4),
  note: z.string().max(120).optional(),
});

export const Customizado = meta.story({
  render: () => (
    <FormBuilder
      schema={stockSchema}
      sections={[
        {
          fields: [
            {
              type: "text",
              name: "sku",
              label: "Código do produto no estoque",
              prefix: "SKU",
              suffix: "/ caixa",
              classNames: {
                label: "font-medium",
                box: "bg-muted/40",
                control: "font-mono",
                prefix: "font-medium text-foreground",
                suffix: "pr-3",
              },
            },
            {
              type: "number",
              name: "quantity",
              label: "Caixas a separar",
              suffix: "cx",
              classNames: { control: "font-medium", suffix: "pr-3" },
            },
            {
              type: "otp",
              name: "pickupCode",
              label: "Código de retirada",
              length: 4,
              classNames: { cell: "md:w-11", control: "font-medium" },
            },
            {
              type: "textarea",
              name: "note",
              label: "Observação para a separação",
              hint: "A equipe do depósito lê esta nota antes de montar o pedido.",
              counter: 120,
              rows: 3,
              classNames: { hint: "italic", counter: "font-medium" },
            },
          ],
        },
      ]}
      defaultValues={{
        sku: "CAF-ITA-006",
        quantity: 12,
        pickupCode: "4821",
        note: "Separar as cafeteiras italianas da prateleira de cima; as de baixo estão reservadas para a loja física.",
      }}
      onSubmit={fn(async () => {})}
      submitLabel="Validar"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Os campos de texto (`text`, `textarea`, `number`, `currency` e `secret`) não têm partes próprias: as `classNames` da config usam as da moldura (`fieldParts`: `label`, `hint`, `box`, `control`, `prefix`, `suffix`, `counter`, `error`, chave `Field` nos padrões). O `otp` soma a parte `cell` (a moldura de cada casa, chave `OtpField`), que aqui alarga a casa a partir de 768px (`md`): a largura dela muda nesse breakpoint, e a classe própria usa o mesmo prefixo.",
      },
    },
  },
});
