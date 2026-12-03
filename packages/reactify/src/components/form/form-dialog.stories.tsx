import { useState, type ComponentProps } from "react";
import { fn } from "storybook/test";
import { z } from "zod";

import { Button } from "../actions/button/button";
import {
  productDefaults,
  productSchema,
  productSections,
  savedProduct,
  type ProductFormValues,
} from "./product-form.fixtures";
import { FormDialog, type FormDialogProps } from "./form-dialog";
import { FormSubmitError } from "./form-submit-error";
import preview from "../../../../../apps/docs/.storybook/preview";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type ProductFormDialogProps = ComponentProps<typeof FormDialog<typeof productSchema>>;

const meta = preview.meta({
  title: "Formulário/FormDialog",
  component: FormDialog<typeof productSchema>,
  args: {
    open: false,
    onOpenChange: fn(),
    title: "Cadastrar produto",
    description: "Ele fica fora do catálogo até você publicar.",
    submitLabel: "Cadastrar produto",
    // Na tela, o schema vem do contrato da API (ver product-form.fixtures.ts).
    schema: productSchema,
    sections: productSections,
    defaultValues: productDefaults,
    onSubmit: fn(async () => {
      await wait(800);
    }),
  },
  argTypes: {
    open: { control: false, description: "Estado controlado (a story abre pelo botão)." },
    onOpenChange: { action: "onOpenChange" },
    title: { control: "text", description: "Título; é o nome acessível do diálogo." },
    description: { control: "text", description: "Frase de apoio opcional." },
    submitLabel: {
      control: "text",
      description: "Verbo do envio. O diálogo fecha quando o `onSubmit` resolve.",
    },
    schema: { control: false, description: "Schema Zod do contrato; é a validação inteira." },
    sections: { control: "object", description: "Seções e campos, como no `FormBuilder`." },
    defaultValues: { control: "object", description: "Valores iniciais." },
    onSubmit: {
      description: "Recebe os valores validados; lance `FormSubmitError` para erro de servidor.",
    },
    loadDefaults: {
      control: false,
      description: "Busca os valores ao abrir (edição). Enquanto carrega, mostra o esqueleto.",
    },
    steps: {
      control: "object",
      description:
        "Etapas (wizard): `{ title, sectionIds }[]`. Próximo só avança com a etapa válida.",
    },
    id: { control: "text", description: "`id` do `<form>`." },
    confirmOnClose: {
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
      description:
        'Com alteração não salva, Esc, clique fora, o X e arrastar o sheet perguntam "Descartar alterações?". O Cancelar e o envio fecham direto.',
    },
    className: { control: false, description: "Classes extras no popup do `Dialog`." },
    classNames: {
      control: false,
      description:
        "Classes por parte do `Dialog` (`dialogParts`), repassadas a ele. Os padrões da chave `Dialog` valem aqui.",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `Formulário num diálogo (bottom-sheet no celular): abre com valores iniciais, inclusive assíncronos, envia, trata etapas e pede "Descartar alterações?" antes de fechar com algo preenchido sem o Cancelar (Esc, clique fora, o X, arrastar o sheet). O Cancelar e o envio bem-sucedido fecham sem perguntar; \`confirmOnClose={false}\` desliga.

**Quando usar**
- Criar ou editar um item sem sair da lista (produto, cliente, endereço).
- Cadastro em etapas curtas, com \`steps\`.

**Quando não usar**
- Formulário longo, que a pessoa preenche aos poucos: faça uma página com \`FormBuilder\`.
- Pergunta de sim ou não: use \`confirm()\`.

**Responsividade**
- Abaixo de 768px (\`md\`): bottom sheet com alça, que arrasta para maximizar ou fechar; os campos ficam em uma coluna.
- A partir de 768px: caixa centrada, e o \`colSpan\` dos campos vale.

O gesto "voltar" do celular não é interceptado: o kit não conhece o histórico do navegador.`,
      },
    },
  },
});

function Demo({ trigger, ...props }: ProductFormDialogProps & { trigger: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
        {trigger}
      </Button>
      <FormDialog
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          props.onOpenChange(next);
        }}
      />
    </>
  );
}

export const Playground = meta.story({
  render: (args) => <Demo {...args} trigger="Cadastrar produto" />,
});

export const Edicao = meta.story({
  name: "Edição",
  args: {
    title: "Editar produto",
    description: undefined,
    submitLabel: "Salvar produto",
    loadDefaults: async () => {
      await wait(900);
      return savedProduct;
    },
  },
  render: (args) => <Demo {...args} trigger="Editar produto" />,
  parameters: {
    docs: {
      description: {
        story:
          "`loadDefaults` busca o produto ao abrir; o valor carregado não conta como alteração.",
      },
    },
  },
});

export const Customizado = meta.story({
  args: {
    classNames: {
      header: "border-b border-border pb-4",
      title: "font-semibold",
      body: "py-4",
      footer: "border-t border-border pt-4",
    },
  },
  render: (args) => <Demo {...args} trigger="Cadastrar produto" />,
  parameters: {
    docs: {
      description: {
        story:
          "`className` e `classNames` vão ao `Dialog` como vieram (as partes são as `dialogParts`): aqui cabeçalho e rodapé ganham fio e o título fica em negrito. O `FormDialog` não tem chave própria nos padrões: vale a chave `Dialog` do `KitProvider.defaults` e do `KitDefaults`.",
      },
    },
  },
});

export const AlteracaoNaoSalva = meta.story({
  name: "Alteração não salva",
  render: (args) => <Demo {...args} trigger="Cadastrar produto" />,
  parameters: {
    docs: {
      description: {
        story:
          'Preencha um campo e tente fechar: Esc, clique fora, o X e arrastar o sheet pedem "Descartar alterações?". "Continuar editando" volta ao formulário com o que foi digitado; o Cancelar fecha direto.',
      },
    },
  },
});

export const Carregando = meta.story({
  args: {
    title: "Editar produto",
    submitLabel: "Salvar produto",
    loadDefaults: () => new Promise<Partial<ProductFormValues>>(() => {}),
  },
  render: (args) => <Demo {...args} trigger="Editar produto" />,
});

export const ErroAoCarregar = meta.story({
  name: "Erro ao carregar",
  args: {
    title: "Editar produto",
    submitLabel: "Salvar produto",
    loadDefaults: async () => {
      await wait(400);
      throw new Error("offline");
    },
  },
  render: (args) => <Demo {...args} trigger="Editar produto" />,
});

export const ErroAoSalvar = meta.story({
  name: "Erro ao salvar",
  args: {
    title: "Editar produto",
    submitLabel: "Salvar produto",
    defaultValues: { ...savedProduct, syncsSupplier: false },
    onSubmit: fn(async () => {
      await wait(500);
      throw new FormSubmitError({
        fieldErrors: { name: "Já existe um produto com este nome." },
        formError: "O produto foi alterado por outra pessoa enquanto você editava.",
      });
    }),
  },
  render: (args) => <Demo {...args} trigger="Editar produto" />,
});

export const Etapas = meta.story({
  args: {
    steps: [
      { title: "Produto", sectionIds: ["identity"] },
      { title: "Preço", sectionIds: ["pricing"] },
      { title: "Venda e estoque", sectionIds: ["channels", "stock"] },
    ],
  },
  render: (args) => <Demo {...args} trigger="Cadastrar produto" />,
  parameters: {
    docs: {
      description: {
        story:
          "Próximo, ou Enter num campo, valida só a etapa atual e avança; o envio só acontece na última etapa.",
      },
    },
  },
});

const deliverySchema = z.object({
  recipient: z.string().min(1, "Informe quem recebe."),
  phone: z.string().min(10, "Informe o telefone com DDD."),
  zipCode: z.string().length(8, "O CEP tem 8 dígitos."),
  street: z.string().min(1, "Informe a rua."),
  number: z.string().min(1, "Informe o número."),
  complement: z.string().optional(),
  window: z.enum(["morning", "afternoon", "evening"]),
  deliverOn: z.date({ error: "Escolha a data." }),
  instructions: z.string().max(200).optional(),
});

/**
 * O FormDialog é genérico no schema, e a meta fixa o do produto. A story com
 * outro schema confere os args contra o schema dela aqui e só então entra na
 * meta: no runtime os args são os mesmos.
 */
function schemaArgs<S extends z.ZodObject>(args: Partial<FormDialogProps<S>>) {
  return args as unknown as Partial<ProductFormDialogProps>;
}

export const EntregaEmEtapas = meta.story({
  name: "Agendar entrega em etapas",
  args: schemaArgs({
    open: false,
    onOpenChange: fn(),
    title: "Agendar entrega",
    description: "Pedido 10.482 · 3 volumes",
    submitLabel: "Agendar entrega",
    schema: deliverySchema,
    defaultValues: { window: "morning" },
    onSubmit: fn(async () => {
      await wait(800);
    }),
    steps: [
      { title: "Destinatário", sectionIds: ["recipient"] },
      { title: "Endereço", sectionIds: ["address"] },
      { title: "Janela", sectionIds: ["window"] },
    ],
    sections: [
      {
        id: "recipient",
        title: "Quem recebe",
        fields: [
          { type: "text", name: "recipient", label: "Nome", colSpan: 7 },
          { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 5 },
        ],
      },
      {
        id: "address",
        title: "Endereço",
        fields: [
          { type: "text", name: "zipCode", label: "CEP", mask: "cep", colSpan: 4 },
          { type: "text", name: "street", label: "Rua", colSpan: 8 },
          { type: "text", name: "number", label: "Número", colSpan: 4 },
          { type: "text", name: "complement", label: "Complemento", colSpan: 8 },
        ],
      },
      {
        id: "window",
        title: "Data e janela",
        fields: [
          { type: "date", name: "deliverOn", label: "Entregar em" },
          {
            type: "radio",
            name: "window",
            label: "Janela",
            options: [
              { value: "morning", label: "Manhã", description: "Das 8h às 12h." },
              { value: "afternoon", label: "Tarde", description: "Das 13h às 18h." },
              { value: "evening", label: "Noite", description: "Das 18h às 21h." },
            ],
          },
          {
            type: "textarea",
            name: "instructions",
            label: "Recado ao entregador",
            rows: 2,
            counter: 200,
          },
        ],
      },
    ],
  }),
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="flat" color="primary" onClick={() => setOpen(true)}>
          Agendar entrega
        </Button>
        <FormDialog
          {...args}
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            args.onOpenChange(next);
          }}
        />
      </>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Três etapas com campos variados: máscara de telefone e CEP, data, escolha à vista e observação com contador. Cada etapa valida só os próprios campos; Voltar mantém o que foi digitado.",
      },
    },
  },
});

export const TextosLongos = meta.story({
  name: "Textos longos",
  args: {
    title: "Editar o jogo de panelas antiaderentes com tampa de vidro temperado e cabo removível",
    description:
      "As alterações valem para os próximos pedidos; os que já foram faturados seguem com o preço e a descrição anteriores.",
    submitLabel: "Salvar produto",
    defaultValues: {
      ...savedProduct,
      name: "Jogo de panelas antiaderentes com tampa de vidro temperado e cabo removível",
    },
  },
  render: (args) => <Demo {...args} trigger="Editar produto" />,
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  render: (args) => <Demo {...args} trigger="Cadastrar produto" />,
});
