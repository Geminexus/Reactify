/*
 * Padrão de story da bancada (as próximas peças do kit copiam este arquivo):
 * - `meta` com `title: "<Seção>/<Peça>"`, `component`, `args` realistas e
 *   `argTypes` com descrição em pt-BR para as props próprias da peça;
 * - props herdadas do Base UI ficam fora dos `argTypes` (ou `control: false`);
 * - `parameters.docs.description.component` com uma linha de propósito (o
 *   guia de uso mora no site);
 * - a story `Playground` primeiro, depois os exemplos como stories em objeto
 *   (o quadro de variantes e estados é a story `Variantes`);
 * - callbacks dentro de objetos de config (`fn()` num `ActionConfig`) não
 *   sobrevivem à edição pelo painel de controles, que serializa em JSON: o
 *   exemplo funciona, o objeto editado perde a ação.
 */
import { useState, type ReactNode } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  ArrowRightIcon,
  DownloadIcon,
  HeartIcon,
  PackageIcon,
  PlayIcon,
  PlusIcon,
  PrinterIcon,
  RefreshCwIcon,
  SaveIcon,
  Settings2Icon,
  Trash2Icon,
} from "lucide-react";

import {
  kitTones,
  type KitColor,
  type KitVariant,
} from "@geminexus/reactify/foundations/vocabulary";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { cn, hideClass } from "@geminexus/reactify/helpers";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { confirm } from "@geminexus/reactify/components/feedback/confirm-dialog/confirm-dialog";
import { Label } from "@geminexus/reactify/primitives/label";
import { Switch } from "@geminexus/reactify/primitives/switch";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Ações/Button",
  component: Button,
  args: {
    children: "Criar projeto",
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
      description:
        '`icon` exige `aria-label`. No celular, `md`, `lg` e `icon` têm 44px. Aceita valor por breakpoint (`{ base: "sm", md: "md" }`, por CSS); `{ mobile: "icon" }` tira o rótulo só no celular, por JS, na hidratação.',
      table: { defaultValue: { summary: "md" } },
    },
    loading: { control: "boolean", description: "Ação em andamento." },
    success: {
      control: "boolean",
      description:
        "A ação terminou bem: ✓ e `successLabel`, anunciado ao leitor de tela. Volta sozinho depois de `Timing.success` (2000 ms).",
    },
    successLabel: {
      control: "text",
      description: "Rótulo curto do sucesso.",
      table: { defaultValue: { summary: "Salvo" } },
    },
    disabled: {
      control: "boolean",
      description:
        'Bloqueia a ação. Texto é o motivo (`disabled="Sem estoque"`): o botão segue focável e mostra o motivo em tooltip e na descrição acessível.',
    },
    block: {
      control: "boolean",
      description:
        "Ocupa a largura toda do contêiner. Aceita valor por breakpoint, por CSS: `{ mobile: true }` só no celular.",
      table: { defaultValue: { summary: "false" } },
    },
    hide: {
      control: "object",
      description:
        'Esconde o botão por breakpoint, só por CSS: `true`, `"md"` (dele para cima), `"mobile"` (abaixo do breakpoint de celular) ou um objeto (`{ base: true, lg: false }`). Dentro de um painel ou drawer, ou de um diálogo ou cartão com `breakpointsOf="container"`, segue a largura dele.',
    },
    onSuccessEnd: { action: "onSuccessEnd" },
    classNames: {
      control: false,
      description:
        "Classes por parte (`buttonParts`): `prependIcon`, `appendIcon`, `spinner`, `success`, `feedbackContent` e `feedbackEffect`. Cada parte aceita texto ou função do estado `{ loading, success, disabled, pressed }`.",
    },
    feedback: {
      control: "object",
      description:
        'Retorno a cada disparo: `haptic` (nome ou série da vibração), `animation: "pop"` e `on` (`"press"` a cada clique, `"activate"` só ao marcar a alternância). Nunca dispara na montagem; a raiz ganha `data-feedback` (`odd`/`even`).',
    },
    slots: {
      control: false,
      description:
        "Conteúdo por parte: `feedbackEffect`, a camada sobre o botão que monta de novo a cada disparo do `feedback` e recebe `activation`, `pressed`, `reducedMotion` e `done`.",
    },
    children: { control: "text", description: "Rótulo: o verbo do que acontece." },
    render: { control: false, description: "Troca o elemento renderizado (Base UI)." },
    onClick: { action: "clicou" },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Dispara uma ação. O rótulo é um verbo que diz o que acontece ("Criar projeto", "Salvar"), nunca "OK".',
      },
    },
  },
});

/** Classes por parte (`buttonParts`) somadas às do kit. */
export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` nas partes (`buttonParts`): o ícone da frente gira no hover e o de trás ganha opacidade; a raiz segue no `className`.",
      },
    },
  },
  args: {
    children: "Imprimir pedido",
    variant: "outlined",
    color: "neutral",
    prependIcon: <SaveIcon />,
    appendIcon: <ArrowRightIcon />,
    className: "tabular-nums",
    classNames: {
      prependIcon: "transition-transform group-hover/btn:rotate-12",
      appendIcon: "opacity-60",
    },
  },
  render: (args) => <Button {...args} className={`group/btn ${args.className ?? ""}`} />,
});

/** Todos os controles. Com `size="icon"`, o rótulo vira o `aria-label`. */
export const Playground = meta.story({
  render: ({ children, ...args }) =>
    args.size === "icon" ? (
      <Button {...args} size="icon" aria-label={String(children)}>
        <PlusIcon aria-hidden />
      </Button>
    ) : (
      <Button {...args} size={args.size as "sm" | "md" | "lg"} prependIcon={<PlusIcon />}>
        {children}
      </Button>
    ),
});

const variants = [
  "flat",
  "tonal",
  "outlined",
  "text",
  "plain",
] as const satisfies readonly KitVariant[];

// Linhas da tabela de estados: cada estilo num papel que o mostra bem.
const variantRows = [
  { variant: "flat", color: "primary", icon: <PlayIcon />, label: "Iniciar tarefa" },
  { variant: "tonal", color: "primary", icon: <SaveIcon />, label: "Salvar rascunho" },
  { variant: "outlined", color: "neutral", icon: <Settings2Icon />, label: "Configurar" },
  { variant: "text", color: "neutral", icon: undefined, label: "Ver histórico" },
  { variant: "plain", color: "neutral", icon: undefined, label: "Abrir arquivo" },
  { variant: "flat", color: "destructive", icon: <Trash2Icon />, label: "Excluir projeto" },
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

// Foco desenhado sem foco real: o mesmo contorno do `focus-visible`, para a tabela
// mostrar o estado parado.
const forcedFocus = "focus-outline";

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

export const Variantes = meta.story({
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
      <ul className={cn("flex flex-col gap-6", hideClass("sm"))}>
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
      <div className={cn("w-full overflow-x-auto", hideClass({ base: true, sm: false }))}>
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
});

export const Tamanhos = meta.story({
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
      <Button size="lg" variant="flat" color="primary" prependIcon={<PlusIcon />}>
        Criar o primeiro projeto
      </Button>
    </div>
  ),
});

export const Celular = meta.story({
  tags: ["new"],
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Abre na largura do celular (390px). Abaixo de 640px (`sm`), `md` e `icon` têm 44px de altura e `lg` 48px, alvo para o polegar; a partir de 640px voltam a 36, 36 e 40px. O `sm` fica em 32px em qualquer tela. Na aba Docs o viewport não vale: veja na story.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Duplicar pedido</Button>
      <Button size="md">Duplicar pedido</Button>
      <Button size="icon" aria-label="Atualizar pedidos">
        <RefreshCwIcon aria-hidden />
      </Button>
      <Button size="lg" variant="flat" color="primary">
        Novo pedido
      </Button>
    </div>
  ),
});

// A barra e os dois cartões das stories "Por breakpoint" (mesa e celular).
function OrdersByBreakpoint() {
  return (
    <div className="flex w-[52rem] max-w-[calc(100vw-2rem)] flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="flat" color="primary" prependIcon={<PlusIcon />}>
          Novo pedido
        </Button>
        <Button hide="mobile" prependIcon={<DownloadIcon />}>
          Exportar pedidos
        </Button>
        <Button hide={{ base: true, lg: false }} prependIcon={<PrinterIcon />}>
          Imprimir etiquetas
        </Button>
      </div>
      {[
        { id: "1042", width: "w-full", items: "3 itens · Transportadora Rápida · BR4831" },
        { id: "1043", width: "w-80 max-w-full", items: "1 item · Retirada na loja" },
      ].map((order) => (
        <Card
          key={order.id}
          className={order.width}
          breakpointsOf="container"
          headingLevel={3}
          title={`Pedido ${order.id}`}
          subtitle="Entrega prevista para 12 de dezembro"
          actions={
            <>
              {/* Pela largura do cartão: some abaixo de 640px dele (`sm`). */}
              <Button hide={{ base: true, sm: false }} variant="text">
                Rastrear entrega
              </Button>
              {/* Pelo aparelho: some só com a tela abaixo de 768px (`md`). */}
              <Button hide="mobile" variant="text">
                Imprimir nota
              </Button>
              <Button variant="tonal" color="primary">
                Ver pedido
              </Button>
            </>
          }
        >
          <p className="text-body text-muted-foreground">{order.items}</p>
        </Card>
      ))}
    </div>
  );
}

export const PorBreakpoint = meta.story({
  name: "Por breakpoint",
  globals: { viewport: { value: "desktop", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Abre em 1440px. O `hide` por breakpoint segue a tela na barra e o cartão com `breakpointsOf="container"`; o `mobile` segue sempre o aparelho.',
      },
    },
  },
  render: () => <OrdersByBreakpoint />,
  play: async ({ canvas }) => {
    // O cartão de 320px fica abaixo do `sm` do contêiner em qualquer tela.
    const narrow = canvas.getByRole("region", { name: "Pedido 1043" });
    await expect(within(narrow).getByRole("button", { name: "Ver pedido" })).toBeVisible();
    await expect(within(narrow).queryByRole("button", { name: "Rastrear entrega" })).toBeNull();
    // O `mobile` segue a tela: na mesa, fica mesmo no cartão estreito.
    await expect(within(narrow).getByRole("button", { name: "Imprimir nota" })).toBeVisible();
  },
});

export const PorBreakpointCartoesCelular = meta.story({
  name: "Por breakpoint nos cartões, no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Abre em 390px. O "Imprimir nota" com `hide="mobile"` segue o aparelho, não o cartão: no celular some dos dois cartões, mesmo com `breakpointsOf="container"`.',
      },
    },
  },
  render: () => <OrdersByBreakpoint />,
  play: async ({ canvas }) => {
    for (const id of ["1042", "1043"]) {
      const card = canvas.getByRole("region", { name: `Pedido ${id}` });
      await expect(within(card).getByRole("button", { name: "Ver pedido" })).toBeVisible();
      await expect(within(card).queryByRole("button", { name: "Imprimir nota" })).toBeNull();
    }
  },
});

export const PorBreakpointCelular = meta.story({
  name: "Por breakpoint no celular",
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          'Abre em 390px. `size={{ mobile: "icon" }}` deixa só o ícone e `block={{ mobile: true }}` põe as ações na largura toda abaixo de 768px (`md`).',
      },
    },
  },
  render: () => (
    <div className="flex w-[52rem] max-w-[calc(100vw-2rem)] flex-col gap-6">
      <section aria-label="Faturas de novembro" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-title">Faturas de novembro</h3>
          <div className="flex items-center gap-2">
            <Button
              size={{ mobile: "icon" }}
              aria-label="Exportar faturas"
              prependIcon={<DownloadIcon />}
            >
              Exportar
            </Button>
            <Button
              size={{ mobile: "icon" }}
              aria-label="Imprimir faturas"
              prependIcon={<PrinterIcon />}
            >
              Imprimir
            </Button>
            <Button
              size={{ mobile: "icon" }}
              variant="flat"
              color="primary"
              aria-label="Nova fatura"
              prependIcon={<PlusIcon />}
            >
              Nova fatura
            </Button>
          </div>
        </div>
        <p className="text-body text-muted-foreground">42 faturas, 3 vencidas</p>
      </section>
      <Card headingLevel={3} title="Endereço de entrega" subtitle="Pedido 1043">
        <p className="text-body text-muted-foreground">
          Rua das Acácias, 120, apartamento 31. Curitiba, PR
        </p>
        {/* `flex-wrap-reverse`: no celular, a linha da ação principal sobe. */}
        <div className="mt-4 flex flex-wrap-reverse justify-end gap-3">
          <Button block={{ mobile: true }}>Cancelar</Button>
          <Button
            block={{ mobile: true }}
            variant="flat"
            color="primary"
            prependIcon={<SaveIcon />}
          >
            Salvar endereço
          </Button>
        </div>
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("region", { name: "Faturas de novembro" });
    for (const name of ["Exportar faturas", "Imprimir faturas", "Nova fatura"]) {
      await expect(within(bar).getByRole("button", { name })).toBeVisible();
    }
    await expect(canvas.getByRole("button", { name: "Salvar endereço" })).toBeVisible();
  },
});

export const Desabilitado = meta.story({
  args: { disabled: true, children: "Iniciar tarefa" },
  render: ({ children, ...args }) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args} size="md" prependIcon={<PlayIcon />}>
        {children}
      </Button>
      <Button variant="outlined" color="neutral" disabled="O pedido já foi faturado.">
        Duplicar
      </Button>
    </div>
  ),
});

export const SoIcone = meta.story({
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
      <Button variant="outlined" color="neutral" size="icon" aria-label="Novo projeto">
        <PlusIcon aria-hidden />
      </Button>
      <Button variant="text" color="neutral" size="icon" aria-label="Configurar projeto">
        <Settings2Icon aria-hidden />
      </Button>
    </div>
  ),
});

export const RetornoAoAtivar = meta.story({
  name: "Retorno ao ativar",
  parameters: {
    docs: {
      description: {
        story:
          'O favorito vibra e pulsa (`animation: "pop"`) só ao marcar; desmarcar e montar já marcado não disparam. O `slots.feedbackEffect` desenha um anel por disparo.',
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-2">
      <Button
        size="icon"
        variant="text"
        color="primary"
        aria-label="Favoritar produto"
        defaultPressed={false}
        pressedIcon={<HeartIcon fill="currentColor" aria-hidden />}
        feedback={{ haptic: "tap", animation: "pop" }}
        slots={{
          feedbackEffect: ({ reducedMotion, done }) =>
            reducedMotion ? null : (
              <span
                onAnimationEnd={done}
                className="absolute inset-1 animate-ping rounded-full border-2 border-current [animation-iteration-count:1]"
              />
            ),
        }}
      >
        <HeartIcon aria-hidden />
      </Button>
      <Button
        size="icon"
        variant="text"
        color="primary"
        aria-label="Favoritar pedido"
        defaultPressed
        pressedIcon={<HeartIcon fill="currentColor" aria-hidden />}
        feedback={{ haptic: "tap", animation: "pop" }}
      >
        <HeartIcon aria-hidden />
      </Button>
      <Button variant="outlined" feedback={{ on: "press", haptic: "double", animation: "pop" }}>
        Registrar entrega
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const favorite = canvas.getByRole("button", { name: "Favoritar produto" });
    const already = canvas.getByRole("button", { name: "Favoritar pedido" });
    await expect(already).not.toHaveAttribute("data-feedback");
    await userEvent.click(favorite);
    await expect(favorite).toHaveAttribute("data-feedback", "odd");
    await userEvent.click(favorite);
    await expect(favorite).toHaveAttribute("aria-pressed", "false");
    await expect(favorite).toHaveAttribute("data-feedback", "odd");
  },
});

export const RetornoComConteudoNasPontas = meta.story({
  name: "Retorno com conteúdo nas pontas",
  parameters: {
    docs: {
      description: {
        story:
          "Com `feedback`, o conteúdo segue o layout da raiz: aqui, um botão de largura toda com `justify-between` leva o rótulo à esquerda e o valor à direita.",
      },
    },
  },
  render: () => (
    <div className="w-80">
      <Button
        variant="tonal"
        block
        className="justify-between"
        feedback={{ on: "press", haptic: "tap", animation: "pop" }}
      >
        <span>Pedido 1042</span>
        <span data-testid="valor" className="tabular-nums">
          R$ 418,90
        </span>
      </Button>
    </div>
  ),
  // O valor encosta no fim do botão (descontado o padding), como sem `feedback`.
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /Pedido 1042/ });
    const value = canvas.getByTestId("valor");
    const padding = parseFloat(getComputedStyle(button).paddingRight);
    const gap =
      button.getBoundingClientRect().right - padding - value.getBoundingClientRect().right;
    await expect(Math.abs(gap)).toBeLessThan(2);
  },
});

export const CorLivre = meta.story({
  name: "Cor livre",
  parameters: {
    docs: {
      description: {
        story:
          "No `flat` com cor livre, o texto vira preto ou branco conforme a luminância da cor: preto no amarelo e no laranja, branco no azul. É a mesma regra do texto da cor primária.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="#f5c518">
        Amarelo
      </Button>
      <Button variant="flat" color="#1d4ed8">
        Azul
      </Button>
      <Button variant="flat" color="#808080">
        Cinza
      </Button>
      <Button variant="flat" color="#a78bfa">
        Lavanda
      </Button>
      <Button variant="flat" color="#f97316">
        Laranja
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // O navegador devolve cores em oklch: pinta num canvas 1x1 e lê o pixel sRGB.
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const toLinear = (value: number) => {
      const c = value / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const luminance = (css: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return 0.2126 * toLinear(r!) + 0.7152 * toLinear(g!) + 0.0722 * toLinear(b!);
    };
    for (const name of ["Amarelo", "Azul", "Cinza", "Lavanda", "Laranja"]) {
      const style = getComputedStyle(await canvas.findByRole("button", { name }));
      const [a, b] = [luminance(style.color), luminance(style.backgroundColor)].sort(
        (x, y) => y - x,
      );
      await expect((a! + 0.05) / (b! + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  },
});

/** A exclusão de mentira da story: aparece no painel de ações. */
const deleteProject = fn().mockName("deleteProject");

const deleteQuestion = {
  title: "Excluir o projeto Reforma da loja?",
  description: "As 42 tarefas e os arquivos anexados a elas também saem. Não dá para desfazer.",
  confirmLabel: "Excluir projeto",
  destructive: true,
};

export const DestrutivaComConfirmacao = meta.story({
  name: "Destrutiva com confirmação",
  parameters: {
    docs: {
      description: {
        story:
          "Quando não dá para desfazer, o clique pede confirmação com `confirm()`, que diz o que se perde e repete o verbo no botão de confirmar. Caixa com conteúdo próprio sai do primitivo `AlertDialog`.",
      },
    },
  },
  render: () => (
    <Button
      variant="flat"
      color="destructive"
      prependIcon={<Trash2Icon />}
      onClick={async () => {
        if (await confirm(deleteQuestion)) deleteProject();
      }}
    >
      Excluir projeto
    </Button>
  ),
});

const noStockReason = "Sem estoque no depósito. Chega na sexta, dia 12.";

export const DesabilitadoComMotivo = meta.story({
  name: "Desabilitado com motivo",
  parameters: {
    docs: {
      description: {
        story:
          '`disabled` em texto é o motivo: o botão segue desabilitado, mas recebe o foco, e o motivo abre num tooltip no mouse e no foco e vira a descrição acessível. Prefira o motivo sempre que a pessoa puder resolver o bloqueio. O `ActionConfig` usa o mesmo formato (`disabled: "…"`).',
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3 p-12">
      <Button variant="flat" color="primary" prependIcon={<PackageIcon />} disabled={noStockReason}>
        Reservar produto
      </Button>
      <Button
        variant="outlined"
        color="neutral"
        prependIcon={<RefreshCwIcon />}
        disabled="A nota fiscal já foi emitida."
      >
        Refaturar pedido
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole("button", { name: "Reservar produto" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveAccessibleDescription(noStockReason);
    // A descrição `sr-only` também tem o texto: o balão é o que está à vista.
    await waitFor(() =>
      expect(page.getAllByText(noStockReason).some((node) => node.checkVisibility())).toBe(true),
    );
  },
});

export const Carregando = meta.story({
  args: { loading: true, children: "Salvar alterações" },
  parameters: {
    docs: {
      description: {
        story:
          "O indicador toma o lugar do ícone (ou cobre o rótulo) sem mudar a largura; o botão segue focável, com `aria-busy`, e não aceita novo clique.",
      },
    },
  },
  render: ({ children, loading, ...args }) => (
    <LoadingDemo initial={loading ?? true}>
      {(busy) => (
        <>
          <Button {...args} size="md" loading={busy} prependIcon={<SaveIcon />}>
            {children}
          </Button>
          <Button variant="outlined" color="neutral" loading={busy}>
            <span>Gerar relatório</span>
          </Button>
          <Button
            variant="outlined"
            color="neutral"
            size="icon"
            aria-label="Atualizar pedidos"
            loading={busy}
          >
            <RefreshCwIcon aria-hidden />
          </Button>
        </>
      )}
    </LoadingDemo>
  ),
  play: async ({ canvas, userEvent }) => {
    // A largura não muda na troca: com `prependIcon`, o indicador ocupa a casa
    // do ícone; com um filho elemento, cobre o rótulo, que fica no lugar.
    const buttons = [
      canvas.getByRole("button", { name: "Salvar alterações" }),
      canvas.getByRole("button", { name: "Gerar relatório" }),
    ];
    const toggle = canvas.getByRole("switch", { name: "Carregando" });
    const widths = () => buttons.map((button) => button.getBoundingClientRect().width);
    const loadingWidths = widths();

    await userEvent.click(toggle);
    await waitFor(() => expect(buttons[0]).not.toHaveAttribute("aria-busy"));
    widths().forEach((width, index) => {
      expect(width, buttons[index].textContent ?? "").toBeCloseTo(loadingWidths[index], 0);
    });

    // A story termina como abriu: carregando.
    await userEvent.click(toggle);
    await waitFor(() => expect(buttons[0]).toHaveAttribute("aria-busy", "true"));
  },
});

/** A chave "Carregando" liga e desliga o `loading` dos botões do exemplo. */
function LoadingDemo({
  initial,
  children,
}: {
  initial: boolean;
  children: (loading: boolean) => ReactNode;
}) {
  const [loading, setLoading] = useState(initial);
  return (
    <div className="flex flex-col items-start gap-4">
      <Label className="flex items-center gap-2 text-body">
        <Switch checked={loading} onCheckedChange={setLoading} />
        Carregando
      </Label>
      <div className="flex flex-wrap items-center gap-3">{children(loading)}</div>
    </div>
  );
}

export const CarregandoComBorda = meta.story({
  name: "Carregando com borda",
  args: { loading: true, loadingVariant: "border", children: "Publicar catálogo" },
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
});

/** Tempo de mentira do "servidor" na story. */
const fakeSaveMs = 1200;
const fakeSave = () => new Promise((resolve) => setTimeout(resolve, fakeSaveMs));

/**
 * Estado de um botão que simula salvar: normal → carregando → sucesso →
 * normal. A volta do sucesso é do próprio botão; o `onSuccessEnd` só desliga
 * o `success`, para o próximo clique mostrar de novo.
 */
function useFakeSave() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  return {
    loading,
    success,
    onSuccessEnd: () => setSuccess(false),
    onClick: async () => {
      setLoading(true);
      await fakeSave();
      setLoading(false);
      setSuccess(true);
    },
  };
}

function SavingButtons() {
  const save = useFakeSave();
  const draft = useFakeSave();
  const publish = useFakeSave();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="primary" prependIcon={<SaveIcon />} {...save}>
        Salvar alterações
      </Button>
      <Button
        variant="outlined"
        color="neutral"
        size="icon"
        aria-label="Salvar rascunho"
        {...draft}
      >
        <SaveIcon aria-hidden />
      </Button>
      <Button variant="outlined" color="neutral" successLabel="Publicado" {...publish}>
        Publicar
      </Button>
    </div>
  );
}

export const Sucesso = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Clique para simular um salvamento: normal → carregando → sucesso → normal, sem mudar a largura; o sucesso é anunciado e volta sozinho depois de 1,6 s.",
      },
    },
  },
  render: () => <SavingButtons />,
});
