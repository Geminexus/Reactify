import { useState, type ComponentProps } from "react";
import { fn } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { confirm } from "@geminexus/reactify/components/feedback/confirm-dialog/confirm-dialog";
import {
  productDefaults,
  productSchema,
  productSections,
  savedProduct,
  type ProductFormValues,
} from "./product-form.fixtures";
import { FormDialog } from "@geminexus/reactify/components/form/form-dialog";
import { FormSubmitError } from "@geminexus/reactify/components/form/form-submit-error";
import preview from "../../.storybook/preview";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type ProductFormDialogProps = ComponentProps<typeof FormDialog<typeof productSchema>>;

const meta = preview.meta({
  title: "Formulário/FormDialog",
  component: FormDialog<typeof productSchema>,
  args: {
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
    open: {
      control: false,
      description:
        "Estado aberto controlado. Sem ele, o diálogo guarda o próprio estado (a story abre pelo `trigger`).",
    },
    defaultOpen: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
      description: "Começa aberto, no modo não controlado.",
    },
    onOpenChange: { action: "onOpenChange", description: "Pedido de abrir ou fechar." },
    trigger: {
      control: false,
      description:
        "Elemento que abre o diálogo (um `Button`); o foco volta a ele ao fechar. Sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre.",
    },
    title: { control: "text", description: "Título; é o nome acessível do diálogo." },
    description: { control: "text", description: "Frase de apoio opcional." },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      table: { defaultValue: { summary: "lg" } },
      description: "Largura máxima a partir de `sm`.",
    },
    fullscreen: {
      control: "inline-radio",
      options: [false, true, "mobile"],
      description: "Tela cheia em qualquer tamanho (`true`) ou só no celular (`mobile`).",
    },
    mobile: {
      control: "inline-radio",
      options: ["sheet", "dialog"],
      description: "Forma no celular: bottom sheet com alça ou caixa centrada.",
    },
    breakpointsOf: {
      control: "inline-radio",
      options: ["screen", "container"],
      table: { defaultValue: { summary: "screen" } },
      description:
        'De onde vêm os breakpoints do `colSpan`: a tela (`screen`) ou, com `"container"`, a largura da caixa (no `lg`, até 672px, nunca chega ao `md`).',
    },
    actions: {
      control: false,
      description:
        "Ações extras do rodapé, antes do Cancelar (um Excluir destrutivo, por exemplo). Não enviam o formulário.",
    },
    formClassNames: {
      control: false,
      description:
        "Classes por parte do formulário de dentro (`formBuilderParts`); somam às da chave `FormBuilder` dos padrões.",
    },
    formRef: {
      control: false,
      description: "Recebe o `FormBuilderHandle` (`setValues`, `setErrors`, `isDirty`...).",
    },
    onDirtyChange: {
      control: false,
      description: "Chamado quando o formulário passa a ter (ou deixa de ter) alteração.",
    },
    onSubmitError: {
      control: false,
      description: "Texto do erro geral no topo quando o `onSubmit` falha sem `FormSubmitError`.",
    },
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
        component:
          "Formulário num diálogo (bottom sheet no celular), com etapas e aviso antes de descartar alterações.",
      },
    },
  },
});

/** O diálogo abre pelo `trigger`: a story não guarda estado de aberto. */
function Demo({
  trigger,
  ...props
}: Omit<ProductFormDialogProps, "trigger"> & { trigger: string }) {
  return (
    <FormDialog
      {...props}
      trigger={
        <Button variant="flat" color="primary">
          {trigger}
        </Button>
      }
    />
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

export const EdicaoComExcluir = meta.story({
  name: "Edição com excluir",
  args: {
    title: "Editar produto",
    submitLabel: "Salvar produto",
    size: "md",
    defaultValues: savedProduct,
  },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <FormDialog
        {...args}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          args.onOpenChange?.(next);
        }}
        trigger={
          <Button variant="flat" color="primary">
            Editar produto
          </Button>
        }
        actions={({ submitting }) => (
          <Button
            variant="outlined"
            color="destructive"
            disabled={submitting}
            onClick={async () => {
              const confirmed = await confirm({
                title: "Excluir este produto?",
                description: "Ele sai do catálogo e dos pedidos em aberto. Não dá para desfazer.",
                confirmLabel: "Excluir produto",
                destructive: true,
              });
              if (confirmed) setOpen(false);
            }}
          >
            Excluir produto
          </Button>
        )}
      />
    );
  },
  parameters: {
    docs: {
      description: {
        story: "Destrutivo: o Excluir do rodapé pede confirmação antes de fechar.",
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
        story: "`classNames` do `Dialog`: fio no cabeçalho e no rodapé, título em negrito.",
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
        story: "Preencha um campo e tente fechar: o diálogo pergunta antes de descartar.",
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
        story: "Em etapas: Próximo valida só a etapa atual; o envio fica na última.",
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
