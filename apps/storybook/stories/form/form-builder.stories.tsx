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
import type { CustomFieldProps } from "@geminexus/reactify/components/form/field-types";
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
        "Classes por parte (`formBuilderParts`: `section`, `error`, `actions`, `submit` e, na seção repetível, `repeatItem`, `repeatItemTitle`, `repeatAdd`), somadas às do kit e às dos padrões (chave `FormBuilder`). Os campos se customizam pela config (`className` e `classNames`, chave `Field` e a do tipo). Exemplo em Exemplos › Customizado.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Formulário montado a partir de seções e campos tipados, validado pelo schema Zod, com react-hook-form por baixo. A tela nunca chama \`useForm\`.

**Quando usar**
- Formulário repetitivo de cadastro e edição (produtos, clientes, fornecedores, endereços).
- Erro do servidor por campo: o app consumidor converte a resposta de erro da API dele em \`FormSubmitError\`.

**Quando não usar**
- Formulário com lógica entre campos além de mostrar ou esconder: escreva à mão com os campos do kit.
- Dentro de um diálogo: use o \`FormDialog\`, que já protege contra perder alterações.

**Responsividade**
- A partir de 768px (\`md\`): grade de 12 colunas, e o \`colSpan\` de cada campo vale.
- Abaixo de 768px: uma coluna, cada campo na linha inteira; os controles têm 44px de altura (36px a partir de 768px).
- O título da seção recolhível e o cabeçalho do item repetível têm 44px de área de toque abaixo de 640px (\`sm\`).`,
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
        story:
          "Produto já salvo: o formulário abre com os valores guardados. O token do fornecedor é só de escrita: vem vazio e só muda se alguém digitar.",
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
        story:
          "O produto vem do servidor ao abrir (`loadDefaults`): o esqueleto ocupa o lugar dos campos até os valores chegarem. O que chega não conta como alteração.",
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
        story:
          "O servidor recusou: o erro de `name` aparece no campo; o de um campo que o formulário não tem vai para o topo.",
      },
    },
  },
});

const conditionalSchema = z.object({
  name: z.string().min(1),
  invoiceByEmail: z.boolean().optional(),
  invoiceEmail: z.email("Use um e-mail válido."),
});

export const CampoCondicional = meta.story({
  name: "Campo condicional",
  args: schemaArgs({
    schema: conditionalSchema,
    defaultValues: { name: "Loja Centro", invoiceByEmail: false },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [
      {
        fields: [
          { type: "text", name: "name", label: "Filial" },
          { type: "switch", name: "invoiceByEmail", label: "Enviar a nota fiscal por e-mail" },
          {
            type: "text",
            name: "invoiceEmail",
            label: "E-mail para a nota",
            show: (values) => values.invoiceByEmail === true,
          },
        ],
      },
    ],
  }),
  parameters: {
    docs: {
      description: {
        story:
          "`show` é uma função pura dos valores. Escondido, o campo sai da validação: aqui dá para salvar sem e-mail até ligar a opção.",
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

// Controle próprio de quem usa o kit: agenda em cron, com atalhos. O campo
// de texto leva o `id` (recebe o rótulo do FormBuilder) e cita a ajuda e os
// erros que o FormBuilder desenha em volta (`describedBy`).
const cronPresets = [
  { label: "Todo dia às 8h", value: "0 8 * * *" },
  { label: "Segunda às 9h", value: "0 9 * * 1" },
  { label: "De hora em hora", value: "0 * * * *" },
];

function CronField({
  id,
  name,
  value,
  onChange,
  onBlur,
  error,
  describedBy,
  readonly,
}: CustomFieldProps) {
  const cron = typeof value === "string" ? value : "";
  return (
    <div className="flex flex-col gap-2">
      <input
        id={id}
        name={name}
        value={cron}
        readOnly={readonly}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="h-11 rounded-sm border border-input bg-transparent px-2.5 font-mono text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush aria-invalid:border-destructive md:h-9 md:text-body"
      />
      <div className="flex flex-wrap gap-2">
        {cronPresets.map((preset) => (
          <Button
            key={preset.value}
            size="sm"
            variant={cron === preset.value ? "tonal" : "outlined"}
            aria-pressed={cron === preset.value}
            onClick={() => onChange(preset.value)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

// Controle que desenha o próprio rótulo, a ajuda e os erros
// (`customErrorHandling`).
function SlugField({ id, value, onChange, onBlur, error }: CustomFieldProps) {
  const slug = typeof value === "string" ? value : "";
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
      <label htmlFor={id} className="text-ui text-foreground">
        Endereço público
      </label>
      <div className="flex items-center gap-1 font-mono text-ui text-muted-foreground">
        <span>loja.exemplo.com/p/</span>
        <input
          id={id}
          value={slug}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-own-error` : undefined}
          className="min-w-0 flex-1 rounded-xs border-b border-input bg-transparent text-foreground outline-none focus-visible:border-ring focus-visible:focus-outline-flush"
        />
      </div>
      {error && (
        <ul id={`${id}-own-error`} className="text-ui text-destructive">
          {error.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

const customSchema = z.object({
  schedule: z.string().regex(/^(\S+ ){4}\S+$/, "Use as 5 partes do cron, como 0 8 * * *."),
  slug: z
    .string()
    .min(3, "Use ao menos 3 caracteres.")
    .regex(/^[a-z0-9-]*$/, "Use só letras minúsculas, números e hífen."),
});

export const CampoCustomizado = meta.story({
  name: "Campo customizado",
  args: schemaArgs({
    schema: customSchema,
    defaultValues: { schedule: "0 8 * * *", slug: "" },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [
      {
        fields: [
          {
            type: "text",
            name: "schedule",
            label: "Agenda do relatório de vendas",
            hint: "Minuto, hora, dia, mês e dia da semana; ou um atalho.",
            component: CronField,
          },
          {
            type: "text",
            name: "slug",
            label: "Endereço público",
            component: SlugField,
            customErrorHandling: true,
          },
        ],
      },
    ],
  }),
  parameters: {
    docs: {
      description: {
        story:
          "Qualquer campo aceita `component`. A agenda usa a moldura do FormBuilder (rótulo ligado ao `id`, ajuda e erros); o endereço, com `customErrorHandling`, desenha os próprios. O valor passa pelo formulário nos dois: validação, estado de alterado e `show`.",
      },
    },
  },
});

const sectionsSchema = z.object({
  name: z.string().min(1),
  email: z.email("Use um e-mail válido."),
  phone: z.string().optional(),
  street: z.string().min(1),
  city: z.string().min(1),
});

export const Secoes = meta.story({
  name: "Seções aninhadas e recolhíveis",
  args: schemaArgs({
    schema: sectionsSchema,
    defaultValues: { name: "", email: "", phone: "", street: "", city: "" },
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [
      {
        title: "Responsável",
        description: "Quem recebe os pedidos desta filial.",
        fields: [{ type: "text", name: "name", label: "Nome" }],
        sections: [
          {
            title: "Contato",
            collapsible: true,
            fields: [
              { type: "text", name: "email", label: "E-mail", colSpan: 6 },
              { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 6 },
            ],
          },
          {
            title: "Endereço",
            description: "Recolhida, a seção mantém os valores e segue validando.",
            collapsible: true,
            fields: [
              { type: "text", name: "street", label: "Rua", colSpan: 8 },
              { type: "text", name: "city", label: "Cidade", colSpan: 4 },
            ],
          },
        ],
      },
    ],
  }),
  parameters: {
    docs: {
      description: {
        story:
          "Seções dentro de seções, com título e descrição opcionais. Na recolhível, o título é o botão (`aria-expanded`). Recolher é só visual: enviar com erro numa seção recolhida a abre e leva o foco ao campo.",
      },
    },
  },
});

const repeatSchema = z.object({
  contacts: z
    .array(
      z.object({
        name: z.string().min(1),
        email: z.email("Use um e-mail válido."),
      }),
    )
    .min(1),
});

export const SecaoRepetivel = meta.story({
  name: "Seção repetível",
  args: schemaArgs({
    schema: repeatSchema,
    onSubmit: fn(async () => {}),
    submitLabel: "Salvar",
    sections: [
      {
        title: "Contatos de cobrança",
        description: "De 1 a 3 pessoas recebem a fatura e o aviso de atraso.",
        fields: [
          {
            type: "repeat",
            name: "contacts",
            min: 1,
            max: 3,
            addLabel: "Adicionar contato",
            renderItemTitle: ({ index }) => `Contato ${index + 1}`,
            fields: [
              { type: "text", name: "name", label: "Nome", colSpan: 6 },
              { type: "text", name: "email", label: "E-mail", colSpan: 6 },
            ],
          },
        ],
      },
    ],
  }),
  parameters: {
    docs: {
      description: {
        story:
          "Cada item fica em `contacts.índice.campo`. O remover some no `min` e o adicionar, no `max`. Adicionar leva o foco ao primeiro campo do item novo; remover, ao item anterior.",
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
        story:
          'Com vários erros, o campo mostra o primeiro e o selo "+N", que abre os demais num popover. O leitor de tela ouve todos pela descrição do campo.',
      },
    },
  },
});

export const Tremor = meta.story({
  name: "Tremor no envio com erro",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Cadastrar produto" }));
    await expect(canvas.getByRole("textbox", { name: "Nome" })).toHaveFocus();
  },
  parameters: {
    docs: {
      description: {
        story:
          "Enviar com erro faz os campos com erro tremerem uma vez (320ms) e leva o foco ao primeiro. Cada envio com erro treme de novo; o erro que aparece ao digitar, não. No movimento reduzido não há tremor.",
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
          "O CNPJ fica desabilitado enquanto o tipo é pessoa física (`disabled` é uma função dos valores, como o `show`), e o valor segue no envio. O botão alterna o `readonly` do formulário: os campos viram só leitura e o botão de salvar some. As observações são só leitura por campo.",
      },
    },
  },
});
