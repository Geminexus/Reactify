import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { z } from "zod";

import {
  productDefaults,
  productSchema,
  productSections,
  savedProduct,
} from "./product-form.fixtures";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  FormBuilder,
  type FormBuilderProps,
} from "@geminexus/reactify/components/form/form-builder";
import { FormSubmitError } from "@geminexus/reactify/components/form/form-submit-error";
import preview from "../../.storybook/preview";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const meta = preview.meta({
  title: "Formulário/FormBuilder",
  component: FormBuilder<typeof productSchema>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
  args: {
    // Na tela, o schema vem do contrato da API (ver product-form.fixtures.ts).
    schema: productSchema,
    sections: productSections,
    defaultValues: productDefaults,
    onSubmit: fn(async () => {
      await wait(800);
    }),
    submitLabel: "Cadastrar produto",
    onDirtyChange: fn(),
  },
  argTypes: {
    schema: {
      control: false,
      description:
        "Schema Zod do contrato (gerado a partir da API quando existe). É a validação inteira: a config não repete `required` nem `max`.",
    },
    sections: {
      control: "object",
      description:
        'Seções com título, descrição, `collapsible`, `defaultOpen`, `show` e `sections` aninhadas, e campos tipados (`type`, `name`, `label`, `hint`, `placeholder`, `colSpan`, `show`, `component`). Uma entrada `type: "repeat"` é a seção repetível; `type: "content"` desenha conteúdo com os valores atuais.',
    },
    fields: {
      control: false,
      description:
        "Atalho de uma seção sem título: as entradas direto, sem `sections`. Com as duas, vale `sections` e o kit avisa em dev.",
    },
    actions: {
      control: false,
      description:
        'Ações na linha do enviar, antes dele (Cancelar, Excluir). O `Button` do kit é `type="button"` e não envia.',
    },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3],
      description: "Nível do título das seções; as de dentro ficam um nível abaixo.",
      table: { defaultValue: { summary: "3" } },
    },
    defaultValues: {
      control: "object",
      description:
        'Valores iniciais. O vazio de texto (`""`) vira `undefined`; mudar depois preenche só os campos que a pessoa não editou.',
    },
    loadDefaults: {
      control: false,
      description:
        "Busca os valores iniciais ao montar, por cima do `defaultValues`: esqueleto enquanto carrega, erro com “Tentar de novo” na falha.",
    },
    validateOn: {
      control: "inline-radio",
      options: ["submit", "blur", "change"],
      description:
        "Quando o campo valida: no envio (e depois a cada mudança), ao sair do campo ou a cada mudança. Aceita padrão pelo `KitDefaults` (chave `FormBuilder`).",
      table: { defaultValue: { summary: "submit" } },
    },
    onSubmit: {
      description:
        "Recebe os valores validados (síncrono ou `async`). Lance `FormSubmitError` para mostrar erro no campo (texto ou lista) ou no topo.",
    },
    onSubmitError: {
      control: false,
      description:
        "Erro do `onSubmit` que não é `FormSubmitError`: devolva um texto para trocar a mensagem do topo. O erro vai ao console em dev.",
    },
    onDirtyChange: {
      description: "Avisa quando o formulário passa a ter, ou deixa de ter, alteração pendente.",
    },
    formRef: {
      control: false,
      description:
        "Acesso de fora (`FormBuilderHandle`): `reset`, `validate`, `resetValidation`, `setValues`, `getValues`, `setErrors` e `isDirty`.",
    },
    submitLabel: {
      control: "text",
      description: "Verbo do botão de enviar; sem ele, o botão fica de fora (use `form={id}`).",
    },
    id: { control: "text", description: "`id` do `<form>`, para um botão de fora enviar." },
    disabled: {
      control: "boolean",
      description:
        "Formulário todo desabilitado: campos esmaecidos, botão de enviar desabilitado e envio ignorado. O campo também aceita o próprio `disabled`, inclusive como função dos valores.",
      table: { defaultValue: { summary: "false" } },
    },
    readonly: {
      control: "boolean",
      description:
        "Formulário só para ler: campos só leitura, sem botão de enviar nem `saveBar`. O campo também aceita o próprio `readonly`.",
      table: { defaultValue: { summary: "false" } },
    },
    classNames: {
      control: false,
      description:
        "Classes por parte (`formBuilderParts`: `section`, `error`, `actions`, `submit` e, na seção repetível, `repeatItem`, `repeatItemTitle`, `repeatAdd`), somadas às do kit e às dos padrões (chave `FormBuilder`). Os campos se customizam pela config (`className` e `classNames`, chave `Field` e a do tipo). Exemplo na story Customizado.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "O formulário inteiro por configuração: seções, campos tipados e validação pelo schema zod.",
      },
    },
  },
});

/**
 * O FormBuilder é genérico no schema, e a meta fixa o do produto. A story com
 * outro schema confere os args contra o schema dela aqui e só então entra na
 * meta: no runtime os args são os mesmos.
 */
function schemaArgs<S extends z.ZodObject>(args: Partial<FormBuilderProps<S>>) {
  return args as unknown as Partial<FormBuilderProps<typeof productSchema>>;
}

export const Playground = meta.story();

export const Edicao = meta.story({
  name: "Edição",
  args: {
    defaultValues: savedProduct,
    submitLabel: "Salvar produto",
  },
  parameters: {
    docs: {
      description: {
        story: "Produto já salvo: o formulário abre com os valores guardados.",
      },
    },
  },
});

export const EdicaoComCarga = meta.story({
  name: "Edição com carga",
  args: {
    loadDefaults: async () => {
      await wait(1200);
      return savedProduct;
    },
    submitLabel: "Salvar produto",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("textbox", { name: "Nome" }, { timeout: 4000 }),
    ).toHaveValue("Cafeteira italiana 6 xícaras");
  },
  parameters: {
    docs: {
      description: {
        story: "Carregando: o esqueleto ocupa o lugar dos campos até o `loadDefaults` responder.",
      },
    },
  },
});

export const ErrosDeValidacao = meta.story({
  name: "Erros de validação",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar produto" }));
    await expect(await canvas.findByRole("textbox", { name: "Nome" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
  parameters: {
    docs: {
      description: {
        story: "Enviar vazio: cada campo mostra o erro do schema, com ícone e texto.",
      },
    },
  },
});

export const ErroDoServidor = meta.story({
  name: "Erro do servidor",
  args: {
    defaultValues: { ...savedProduct, syncsSupplier: false },
    submitLabel: "Salvar produto",
    onSubmit: fn(async () => {
      await wait(500);
      throw new FormSubmitError({
        fieldErrors: {
          name: "Já existe um produto com este nome.",
          "pricing.costPrice": "O custo passa do preço de venda.",
        },
      });
    }),
  },
  parameters: {
    docs: {
      description: {
        story: "O servidor recusou: o erro aparece no campo, e o sem campo vai para o topo.",
      },
    },
  },
});

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    defaultValues: {
      ...savedProduct,
      name: "Jogo de panelas antiaderentes com tampa de vidro temperado e cabo removível",
      description:
        "Cinco peças com revestimento cerâmico, fundo triplo para indução, tampas com saída de vapor e cabos que se soltam para ir ao forno; acompanha um guia de cuidados e garantia estendida de dois anos.",
      channels: ["online-store", "marketplace", "physical-store", "wholesale", "phone-sales"],
    },
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story: "Abaixo de 768px: uma coluna, campos na linha inteira e controles de 44px.",
      },
    },
  },
});

const stackedSchema = z.object({
  password: z
    .string()
    .min(12, "Use ao menos 12 caracteres.")
    .regex(/\d/, "Inclua um número.")
    .regex(/[A-Z]/, "Inclua uma letra maiúscula."),
});

export const ErrosEmpilhados = meta.story({
  name: "Erros empilhados",
  args: schemaArgs({
    schema: stackedSchema,
    defaultValues: { password: "senha" },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [{ fields: [{ type: "text", name: "password", label: "Senha de acesso" }] }],
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }));
    await expect(await canvas.findByRole("button", { name: "Mais 2 erros" })).toBeVisible();
  },
  parameters: {
    docs: {
      description: {
        story: "Com vários erros, o campo mostra o primeiro e o selo “+N” com os demais.",
      },
    },
  },
});

const customerSchema = z.object({
  name: z.string().min(1, "Informe o nome."),
  kind: z.enum(["person", "company"]),
  taxId: z.string().min(1, "Informe o documento."),
  email: z.email("Use um e-mail válido.").optional(),
  notes: z.string().optional(),
});

export const DesabilitadoESoLeitura = meta.story({
  name: "Desabilitado e só leitura",
  args: schemaArgs({
    schema: customerSchema,
    defaultValues: {
      name: "Mercado Bom Preço",
      kind: "person",
      taxId: "11222333000181",
      email: "compras@bompreco.example",
    },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar cliente",
    sections: [
      {
        title: "Cliente",
        fields: [
          { type: "text", name: "name", label: "Nome", colSpan: 6 },
          {
            type: "radio",
            name: "kind",
            label: "Tipo",
            colSpan: 6,
            options: [
              { value: "person", label: "Pessoa física" },
              { value: "company", label: "Pessoa jurídica" },
            ],
          },
          {
            type: "text",
            name: "taxId",
            label: "CNPJ",
            hint: "Só pessoa jurídica tem CNPJ.",
            colSpan: 6,
            disabled: (values) => values.kind === "person",
          },
          { type: "text", name: "email", label: "E-mail", colSpan: 6 },
          { type: "textarea", name: "notes", label: "Observações", readonly: true },
        ],
      },
    ],
  }),
  render: function Render(args) {
    const [readonly, setReadonly] = useState(false);
    return (
      <div className="flex flex-col gap-4">
        <Button
          variant="outlined"
          color="neutral"
          aria-pressed={readonly}
          className="self-start"
          onClick={() => setReadonly((current) => !current)}
        >
          {readonly ? "Voltar a editar" : "Só leitura"}
        </Button>
        <FormBuilder {...args} readonly={readonly} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: /CNPJ/ })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Só leitura" }));
    await expect(canvas.getByRole("textbox", { name: /Nome/ })).toHaveAttribute("readonly");
    await expect(canvas.queryByRole("button", { name: "Salvar cliente" })).toBeNull();
  },
  parameters: {
    docs: {
      description: {
        story:
          "O CNPJ fica desabilitado, com o motivo na ajuda, enquanto o tipo é pessoa física; o botão alterna o `readonly` do formulário.",
      },
    },
  },
});

export const Customizado = meta.story({
  args: {
    defaultValues: savedProduct,
    submitLabel: "Salvar produto",
    className: "rounded-lg border border-border bg-card p-5",
    classNames: {
      section: "gap-5",
      actions: "border-t border-border pt-4",
      submit: "min-w-40",
    },
  },
  parameters: {
    docs: {
      description: {
        story: "`className` no `<form>` e `classNames` em `section`, `actions` e `submit`.",
      },
    },
  },
});

export const SecoesEmCartao = meta.story({
  name: "Seções em cartão",
  args: {
    defaultValues: savedProduct,
    submitLabel: "Salvar produto",
    classNames: { section: "rounded-lg border border-border bg-card p-4" },
  },
  parameters: {
    docs: {
      description: {
        story:
          "Cada seção num cartão por `classNames.section`: o espaço e a borda do app valem em todas, inclusive na primeira (sem o fio do topo, que o kit só põe entre seções).",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector("form")!;
    const sections = [...form.children].filter(
      (child): child is HTMLElement => child.getAttribute("data-slot") === "card",
    );
    await expect(sections.length).toBeGreaterThan(1);
    // A primeira seção é um cartão inteiro: o `p-4` e a borda do app no topo.
    for (const section of sections) {
      const style = getComputedStyle(section);
      await expect(style.paddingTop).toBe("16px");
      await expect(style.borderTopWidth).toBe("1px");
    }
  },
});

// O CNPJ e a razão social são opcionais no schema: quem os obriga, só para
// empresa, é o `required` da config.
const customerKindSchema = z.object({
  kind: z.enum(["person", "company"]),
  name: z.string().min(1, "Informe o nome."),
  taxId: z.string().optional(),
  legalName: z.string().optional(),
});

export const ObrigatorioPorCondicao = meta.story({
  name: "Obrigatório por condição",
  tags: ["new"],
  parameters: {
    docs: {
      description: {
        story:
          "`required` na config do campo aceita uma função dos valores, como o `show`: o CNPJ e a razão social só são obrigatórios para empresa. Quando a condição vale, o campo ganha o `aria-required` (e a marca, com `Field.requiredMark` nos padrões), e o envio reprova o vazio com a mensagem devolvida (ou a do kit, com `true`), sem `superRefine` no schema.",
      },
    },
  },
  render: () => (
    <FormBuilder
      schema={customerKindSchema}
      defaultValues={{ kind: "person" }}
      fields={[
        {
          name: "kind",
          type: "radio",
          label: "Tipo de cliente",
          options: [
            { value: "person", label: "Pessoa física" },
            { value: "company", label: "Empresa" },
          ],
        },
        { name: "name", type: "text", label: "Nome", colSpan: { base: 12, sm: 6 } },
        {
          name: "taxId",
          type: "text",
          label: "CNPJ",
          mask: "cnpj",
          colSpan: { base: 12, sm: 6 },
          required: (values) => values.kind === "company" && "Informe o CNPJ da empresa.",
        },
        {
          name: "legalName",
          type: "text",
          label: "Razão social",
          required: (values) => values.kind === "company",
        },
      ]}
      submitLabel="Cadastrar cliente"
      onSubmit={fn()}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const taxId = canvas.getByRole("textbox", { name: /CNPJ/ });
    await expect(taxId).not.toHaveAttribute("aria-required", "true");

    await userEvent.click(canvas.getByRole("radio", { name: "Empresa" }));
    await expect(taxId).toHaveAttribute("aria-required", "true");
    await userEvent.type(canvas.getByRole("textbox", { name: /Nome/ }), "Mercado Bom Preço");
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar cliente" }));
    await expect(await canvas.findByText("Informe o CNPJ da empresa.")).toBeVisible();
    await expect(await canvas.findByText("Preencha este campo.")).toBeVisible();
  },
});
