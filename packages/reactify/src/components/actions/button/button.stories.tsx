/*
 * Padrão de página da vitrine (as próximas peças do kit copiam este arquivo):
 * - `meta` com `title: "<Seção>/<Peça>"`, `component`, `args` realistas e
 *   `argTypes` com descrição em pt-BR para as props próprias da peça;
 * - props herdadas do Base UI ficam fora dos `argTypes` (ou `control: false`);
 * - `parameters.docs.description.component` com o propósito e os blocos
 *   "Quando usar" / "Quando não usar"; aqui o propósito vai em `docs.subtitle`,
 *   porque o `docs.page` próprio põe o quadro de variantes logo abaixo dele;
 * - a story `Playground` primeiro, depois os exemplos como stories em objeto;
 * - callbacks dentro de objetos de config (`fn()` num `ActionConfig`) não
 *   sobrevivem à edição pelo painel de controles, que serializa em JSON: o
 *   exemplo funciona, o objeto editado perde a ação.
 */
import { useEffect, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Controls,
  Description,
  Primary,
  Stories,
  Story as StoryBlock,
  Subtitle,
  Title,
} from "@storybook/addon-docs/blocks";
import {
  ArrowRightIcon,
  PlayIcon,
  PlusIcon,
  RefreshCwIcon,
  SaveIcon,
  Settings2Icon,
  Trash2Icon,
} from "lucide-react";

import { kitTones, type KitColor, type KitVariant } from "../../../foundations/vocabulary";
import { Button, SUCCESS_VISIBLE_MS } from "./button";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../../../primitives/alert-dialog";

const meta = {
  title: "Ações/Button",
  component: Button,
  args: {
    children: "Criar agente",
    variant: "flat",
    color: "primary",
    size: "md",
    loading: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["flat", "tonal", "outlined", "text", "plain"],
      description: "Estilo da superfície.",
      table: { defaultValue: { summary: "outlined" } },
    },
    color: {
      control: "select",
      options: kitTones,
      description: "Papel da ação: um tom do kit ou uma cor livre (`#3366ff`).",
      table: { defaultValue: { summary: "neutral" } },
    },
    rounded: {
      control: "inline-radio",
      options: [undefined, "xs", "sm", "md", "lg", "xl", "full"],
      description: "Raio no lugar do raio do papel do botão.",
    },
    prependIcon: { control: false, description: "Ícone antes do rótulo (decorativo)." },
    appendIcon: { control: false, description: "Ícone depois do rótulo (decorativo)." },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg", "icon"],
      description: "`icon` exige `aria-label`. No celular, `md`, `lg` e `icon` têm 44px.",
      table: { defaultValue: { summary: "md" } },
    },
    loading: { control: "boolean", description: "Ação em andamento." },
    success: {
      control: "boolean",
      description: "A ação terminou bem: ✓ e `successLabel`, anunciado ao leitor de tela.",
    },
    successLabel: {
      control: "text",
      description: "Rótulo curto do sucesso.",
      table: { defaultValue: { summary: "Salvo" } },
    },
    disabled: { control: "boolean", description: "Bloqueia a ação." },
    children: { control: "text", description: "Rótulo: o verbo do que acontece." },
    render: { control: false, description: "Troca o elemento renderizado (Base UI)." },
    onClick: { action: "clicou" },
  },
  parameters: {
    docs: {
      page: ButtonDocsPage,
      subtitle:
        'Dispara uma ação. O rótulo é um verbo que diz o que acontece ("Criar agente", "Salvar"), nunca "OK".',
      description: {
        component: `**Quando usar**
- \`variant="flat" color="primary"\` para a ação principal da área, uma só por vez.
- \`outlined\` (padrão) para as demais ações; \`text\` para ações discretas em linhas e barras.
- \`color="destructive"\` para apagar ou interromper, sempre com ícone e texto, e com confirmação quando não dá para desfazer.
- \`size="icon"\` quando o ícone é conhecido e o espaço é curto; o \`aria-label\` é obrigatório.

**Quando não usar**
- Para ir a outra página no meio do texto: use \`variant="plain"\` (ou \`render\` com um \`<a>\`).
- Para várias ações de uma mesma entidade: use \`ActionBar\` ou \`ActionMenu\`.
- Para ligar e desligar uma opção: use um switch, não um botão.`,
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Página de docs do Button: título, a linha de propósito e logo abaixo o
 * quadro de variantes com a tabela de estados, antes do Playground.
 */
function ButtonDocsPage() {
  return (
    <>
      <Title />
      <Subtitle />
      <StoryBlock of={Variantes} />
      <Description />
      <Primary />
      <Controls />
      <Stories title="Exemplos" includePrimary={false} />
    </>
  );
}

/** Todos os controles. Com `size="icon"`, o rótulo vira o `aria-label`. */
export const Playground: Story = {
  render: ({ children, ...args }) =>
    args.size === "icon" ? (
      <Button {...args} size="icon" aria-label={String(children)}>
        <PlusIcon aria-hidden />
      </Button>
    ) : (
      <Button {...args} size={args.size} prependIcon={<PlusIcon />}>
        {children}
      </Button>
    ),
};

const variants = [
  "flat",
  "tonal",
  "outlined",
  "text",
  "plain",
] as const satisfies readonly KitVariant[];

// Linhas da tabela de estados: cada estilo num papel que o mostra bem.
const variantRows = [
  { variant: "flat", color: "primary", icon: <PlayIcon />, label: "Executar agente" },
  { variant: "tonal", color: "primary", icon: <SaveIcon />, label: "Salvar rascunho" },
  { variant: "outlined", color: "neutral", icon: <Settings2Icon />, label: "Configurar" },
  { variant: "text", color: "neutral", icon: undefined, label: "Ver execuções" },
  { variant: "plain", color: "neutral", icon: undefined, label: "Abrir arquivo" },
  { variant: "flat", color: "destructive", icon: <Trash2Icon />, label: "Excluir agente" },
] as const satisfies readonly {
  variant: KitVariant;
  color: KitColor;
  icon: ReactNode;
  label: string;
}[];

const stateColumns = [
  { state: "normal", label: "Normal" },
  { state: "foco", label: "Foco" },
  { state: "desabilitado", label: "Desabilitado" },
  { state: "carregando", label: "Carregando" },
] as const;

type VariantRow = (typeof variantRows)[number];
type VariantState = (typeof stateColumns)[number]["state"];

// Foco desenhado sem foco real: o mesmo anel do `focus-visible`, para a tabela
// mostrar o estado parado.
const forcedFocus = "outline-solid outline-2 outline-offset-2 outline-ring";

function VariantButton({ row, state }: { row: VariantRow; state: VariantState }) {
  return (
    <Button
      variant={row.variant}
      color={row.color}
      prependIcon={row.icon}
      disabled={state === "desabilitado"}
      loading={state === "carregando"}
      className={state === "foco" ? forcedFocus : undefined}
    >
      {row.label}
    </Button>
  );
}

export const Variantes: Story = {
  // Fora do bloco "Exemplos": a página de docs já mostra o quadro no topo.
  tags: ["!autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "A matriz `variant` × `color` (o estilo e o papel), e abaixo os estados de cada estilo. O foco da tabela é desenhado; no uso, ele aparece só pelo teclado.",
      },
    },
  },
  render: () => (
    <div className="flex w-full flex-col gap-6 font-sans text-foreground">
      <div className="w-full overflow-x-auto rounded-md border border-border bg-card px-6 py-8">
        <table className="border-collapse text-left">
          <thead>
            <tr>
              <th scope="col" className="pr-4 pb-3 text-caption text-muted-foreground uppercase">
                variant \ color
              </th>
              {kitTones.map((tone) => (
                <th key={tone} scope="col" className="pr-3 pb-3 font-normal">
                  <code className="font-mono text-meta text-muted-foreground">{tone}</code>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {variants.map((variant) => (
              <tr key={variant}>
                <th scope="row" className="py-1.5 pr-4 font-normal">
                  <code className="font-mono text-meta">{variant}</code>
                </th>
                {kitTones.map((tone) => (
                  <td key={tone} className="py-1.5 pr-3">
                    <Button variant={variant} color={tone} size="sm">
                      Ação
                    </Button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* No celular quatro estados não cabem lado a lado: cada variante empilha
          os seus, com o nome do estado acima do botão. */}
      <ul className="flex flex-col gap-6 sm:hidden">
        {variantRows.map((row) => (
          <li
            key={`${row.variant}-${row.color}`}
            className="flex flex-col gap-3 border-b border-border pb-6"
          >
            <code className="font-mono text-meta">
              {row.variant} · {row.color}
            </code>
            <dl className="grid grid-cols-1 gap-3">
              {stateColumns.map((column) => (
                <div key={column.state} className="flex flex-col items-start gap-1">
                  <dt className="text-caption text-muted-foreground uppercase">{column.label}</dt>
                  <dd>
                    <VariantButton row={row} state={column.state} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden w-full overflow-x-auto sm:block">
        <table className="w-full min-w-[44rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="py-2 pr-4 text-caption text-muted-foreground uppercase">
                Estilo · papel
              </th>
              {stateColumns.map((column) => (
                <th
                  key={column.state}
                  scope="col"
                  className="py-2 pr-4 text-caption text-muted-foreground uppercase"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {variantRows.map((row) => (
              <tr key={`${row.variant}-${row.color}`} className="border-b border-border">
                <th scope="row" className="py-4 pr-4 align-middle font-normal">
                  <code className="font-mono text-meta">
                    {row.variant} · {row.color}
                  </code>
                </th>
                {stateColumns.map((column) => (
                  <td key={column.state} className="py-4 pr-4 align-middle">
                    <VariantButton row={row} state={column.state} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ),
};

export const Tamanhos: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`sm` serve listas densas. `md` é o padrão. `lg` é para a ação de uma tela vazia. No celular, `md` e `lg` crescem para 44px.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Duplicar</Button>
      <Button size="md">Duplicar</Button>
      <Button size="lg" variant="flat" color="primary">
        <PlusIcon aria-hidden />
        Criar o primeiro agente
      </Button>
    </div>
  ),
};

export const Carregando: Story = {
  args: { loading: true, children: "Salvar alterações" },
  parameters: {
    docs: {
      description: {
        story:
          "O indicador toma o lugar do ícone; sem ícone, cobre o rótulo sem mudar a largura (em `text` e `plain`, que não têm caixa, entra antes do rótulo visível). O rótulo não muda enquanto carrega (trocar o texto mudaria a largura): o indicador e o `aria-busy` dizem que a ação está em andamento. O botão segue focável e não aceita novo clique.",
      },
    },
  },
  render: ({ children, ...args }) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} size="md">
        <SaveIcon aria-hidden />
        {children}
      </Button>
      <Button variant="outlined" color="neutral" loading>
        Gerar relatório
      </Button>
      <Button
        variant="outlined"
        color="neutral"
        size="icon"
        aria-label="Atualizar execuções"
        loading
      >
        <RefreshCwIcon aria-hidden />
      </Button>
    </div>
  ),
};

export const CarregandoComBorda: Story = {
  name: "Carregando com borda",
  args: { loading: true, loadingVariant: "border", children: "Publicar agente" },
  parameters: {
    docs: {
      description: {
        story:
          '`loadingVariant="border"`: um traço percorre a borda do botão, no raio dele, e o conteúdo fica à vista, sem indicador girando. O botão segue focável, com `aria-busy` e sem aceitar novo clique. Com movimento reduzido, sem traço: o fio do botão passa à cor do texto.',
      },
    },
  },
  render: ({ children, ...args }) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} variant="flat" color="primary">
        {children}
      </Button>
      <Button {...args} variant="outlined" color="neutral" prependIcon={<SaveIcon />}>
        Salvar alterações
      </Button>
      <Button {...args} variant="tonal" color="primary" rounded="full">
        Gerar relatório
      </Button>
    </div>
  ),
};

type SaveStep = "normal" | "carregando" | "sucesso";

/** Tempo de mentira do "servidor" na story. */
const fakeSaveMs = 1200;

/** Botão que simula salvar: normal → carregando → sucesso → normal. */
function SavingButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const [step, setStep] = useState<SaveStep>("normal");

  useEffect(() => {
    if (step === "normal") return;
    const timer = setTimeout(
      () => setStep(step === "carregando" ? "sucesso" : "normal"),
      step === "carregando" ? fakeSaveMs : SUCCESS_VISIBLE_MS,
    );
    return () => clearTimeout(timer);
  }, [step]);

  const loading = step === "carregando";
  const success = step === "sucesso";
  if (iconOnly) {
    return (
      <Button
        variant="outlined"
        color="neutral"
        size="icon"
        aria-label="Salvar rascunho"
        loading={loading}
        success={success}
        onClick={() => setStep("carregando")}
      >
        <SaveIcon aria-hidden />
      </Button>
    );
  }
  return (
    <Button
      variant="flat"
      color="primary"
      loading={loading}
      success={success}
      onClick={() => setStep("carregando")}
    >
      <SaveIcon aria-hidden />
      Salvar alterações
    </Button>
  );
}

export const Estados: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Clique para simular um salvamento: normal → carregando → sucesso → normal. O rótulo fica o mesmo no carregando, e a largura não muda entre os três (a maior camada define). Passe `success={false}` desde a montagem. O sucesso entra com fade, mostra ✓ e um rótulo curto ("Salvo", ou o `successLabel`) e é anunciado ao leitor de tela; quem usa decide quando volta. No `size="icon"`, só o ✓, e o `aria-label` segue como nome. Ao pressionar, o botão afunda 3%.',
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <SavingButton />
      <SavingButton iconOnly />
      <Button variant="outlined" color="neutral" success successLabel="Publicado">
        Publicar
      </Button>
    </div>
  ),
};

export const Desabilitado: Story = {
  args: { disabled: true, children: "Executar agente" },
  render: ({ children, ...args }) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} size="md">
        <PlayIcon aria-hidden />
        {children}
      </Button>
      <Button variant="outlined" color="neutral" disabled>
        Duplicar
      </Button>
    </div>
  ),
};

export const SoIcone: Story = {
  name: "Só ícone",
  parameters: {
    docs: {
      description: {
        story: "Sem texto à vista, o `aria-label` dá o nome do botão. O tipo não compila sem ele.",
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-2">
      <Button variant="outlined" color="neutral" size="icon" aria-label="Novo agente">
        <PlusIcon aria-hidden />
      </Button>
      <Button variant="text" color="neutral" size="icon" aria-label="Configurar agente">
        <Settings2Icon aria-hidden />
      </Button>
    </div>
  ),
};

export const DestrutivaComConfirmacao: Story = {
  name: "Destrutiva com confirmação",
  parameters: {
    docs: {
      description: {
        story:
          "Quando não dá para desfazer, o clique abre uma confirmação que diz o que se perde. O botão de confirmar repete o verbo.",
      },
    },
  },
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button variant="flat" color="destructive">
            <Trash2Icon aria-hidden />
            Excluir agente
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir o agente Triagem de chamados?</AlertDialogTitle>
          <AlertDialogDescription>
            As 128 execuções e os arquivos gerados por ele também saem. Não dá para desfazer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogPrimitive.Close
            render={
              <Button variant="outlined" color="neutral">
                Cancelar
              </Button>
            }
          />
          <AlertDialogPrimitive.Close
            render={
              <Button variant="flat" color="destructive">
                <Trash2Icon aria-hidden />
                Excluir agente
              </Button>
            }
          />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

export const ComoLink: Story = {
  name: "Como link de navegação",
  parameters: {
    docs: {
      description: {
        story:
          "`render` troca o `<button>` por um `<a>`; passe `nativeButton={false}`. O visual segue a variante.",
      },
    },
  },
  render: () => (
    <Button
      variant="outlined"
      color="neutral"
      nativeButton={false}
      render={<a href="#execucoes" />}
    >
      Ver todas as execuções
      <ArrowRightIcon aria-hidden />
    </Button>
  ),
};

export const IconesERaio: Story = {
  name: "Ícones e raio",
  parameters: {
    docs: {
      description: {
        story:
          "`prependIcon` e `appendIcon` entram antes e depois do rótulo e ficam fora do nome acessível. `rounded` troca o raio do botão; `full` dá a pílula.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="tonal" color="success" prependIcon={<SaveIcon />}>
        Salvar
      </Button>
      <Button appendIcon={<ArrowRightIcon />}>Continuar</Button>
      <Button variant="flat" color="primary" rounded="full" prependIcon={<PlusIcon />}>
        Novo agente
      </Button>
      <Button variant="flat" color="#3366ff">
        Cor livre
      </Button>
    </div>
  ),
};
