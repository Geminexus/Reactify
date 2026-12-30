# ActionMenu

As ações de uma linha ou de um cartão atrás das reticências (ou de um botão seu). Diz por que a ação está bloqueada e confirma antes de destruir.

```tsx
import { ActionMenu } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `trigger` | `ReactElement` | — | Elemento que abre o menu no lugar do botão de reticências ("Exportar ▾"): vira o ativador, com o papel e o estado de menu. Deve renderizar um `<button>` (um `Button` do kit, um `<button>` cru) e repassar props e ref. Os handlers dele e os do `ActionMenu` rodam os dois, e as classes somam. Padrão: o botão de reticências. |
| `className` | `string` | — | Classes extras no ativador (o botão de reticências ou o `trigger`); vencem as do kit no merge. |
| `classNames` | `ClassNames<ActionMenuPart>` | — | Classes por parte (`actionMenuParts`); somam às do kit e às dos padrões. |
| `actions` (obrigatória) | `ReadonlyArray<ActionConfig>` | — | Ações do menu, na ordem: `id`, `label`, `icon?`, `onSelect` (ou `href`), `show?` (`false` tira a ação), `disabled?` (texto vira o motivo, abaixo do rótulo), `destructive?`, `loading?` e `confirm?` (pergunta antes de rodar). |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada item (`ActionItemPropsFn`): eventos, `data-*`, `aria-*`, `className` e `style`. O kit vence no estado do item; classes somam; o clique do kit (o `onSelect`, a confirmação) roda antes do seu. @example itemProps={(action) => ({ "data-testid": `acao-${action.id}` })} |
| `slotProps` | `SlotProps<ActionMenuSlotProps>` | — | Props das subpeças do kit (`ActionMenuSlotProps`): `popup`, o lado e o alinhamento da caixa. Aceita padrão pelo `KitDefaults` (chave `ActionMenu`); a instância vence. @example <ActionMenu actions={actions} slotProps={{ popup: { align: "start" } }} /> |
| `open` | `boolean` | — | Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão: `false`. |
| `label` | `string` | — | Nome acessível do ativador; vence o `aria-label` passado ao `ActionMenu`. No botão de reticências, sem ele, vale o `moreActions` das mensagens. Com `trigger`, vira o `aria-label` só quando o elemento não tem nome próprio (texto visível, `alt`, `title`, `aria-label` ou `aria-labelledby`): use-o no `trigger` só de ícone. Num `trigger` com nome, o `label` fica de fora e avisa em dev. |
| `rounded` | `KitRounded` | — | Raio do botão de reticências no lugar do raio do papel do botão (dentro de um quadro, o raio aninhado). |
| `variant` | `KitVariant` | `"outlined"` | Estilo da superfície (vocabulário do kit). `outlined`: as ações comuns. `flat`: a ação principal da área, uma por vez. `text`: ação discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação dentro do texto, com o sublinhado da marca. `solo`: fundo neutro sem borda, com o `color` só no texto e no ícone. Padrão: `outlined`. |
| `color` | `KitColor` | `"neutral"` | Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação principal; `destructive` apaga ou interrompe (sempre com ícone e texto). Padrão: `neutral`. |
| `disabled` | `boolean \| string` | — | Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado, mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Prefira o motivo a um botão mudo sempre que a pessoa puder resolver o bloqueio ("Sem estoque no depósito"). Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (o ativador, um item escolhido, Esc, clique fora). |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.popup`
- `classNames.item`
  - `data-variant` (`"default" | "destructive"`): `destructive`: a ação apaga ou interrompe (`destructive`); `default`: as demais.
  - `data-disabled`: A ação não roda: `disabled` (com ou sem motivo) ou `loading`.
- `classNames.icon`
- `classNames.reason`
- `classNames.separator`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ActionMenuPart](https://geminexus.github.io/Reactify/api/tipos/ActionMenuPart.md), [ActionMenuSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuSlotProps.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Guia

### Props

#### Motivo, ação oculta e destrutiva

Com texto em `disabled`, o motivo aparece abaixo do rótulo; `show: false` tira a ação do menu (sem permissão, sem sentido no contexto). A `destructive` vai para o fim, separada, e com `confirm` pergunta antes de rodar. Com `dialog` (as props do `Dialog`), o item abre o diálogo do kit depois de o menu fechar, sem estado no app. O `label` aceita nó (um selo ao lado do verbo) com `textValue`, o texto que o botão de confirmar repete; `itemProps` põe eventos e `data-*` em cada item.

```tsx title="motivo-e-oculta.tsx"
import { ActionMenu } from "@geminexus/reactify";

import { acoesDoPedido } from "./acoes-do-pedido";

function MenuDoPedido() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card py-2 ps-4 pe-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Pedido PED-1042</p>
        <p className="m-0 text-meta text-muted-foreground">Padaria Estrela · 12 itens</p>
      </div>
      {/* O motivo aparece abaixo do rótulo; a ação com `show: false` não aparece. */}
      <ActionMenu label="Ações do pedido PED-1042" actions={acoesDoPedido} />
    </div>
  );
}
```

```tsx title="acoes-do-pedido.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, PencilIcon, PrinterIcon, Trash2Icon, TruckIcon } from "lucide-react";

export const acoesDoPedido: ActionConfig[] = [
  {
    id: "editar",
    label: "Editar pedido",
    icon: <PencilIcon aria-hidden />,
    onSelect: () => toast("Editando o pedido PED-1042"),
  },
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    onSelect: () => toast("Cópia criada como rascunho"),
  },
  {
    id: "etiqueta",
    label: "Imprimir etiqueta",
    icon: <PrinterIcon aria-hidden />,
    disabled: "O pedido ainda não foi separado.",
    onSelect: () => {},
  },
  {
    id: "rastrear",
    label: "Rastrear entrega",
    icon: <TruckIcon aria-hidden />,
    // Sem envio, a ação sai do menu.
    show: false,
    href: "/pedidos/PED-1042/rastreio",
  },
  {
    id: "cancelar",
    label: "Cancelar pedido",
    icon: <Trash2Icon aria-hidden />,
    destructive: true,
    confirm: {
      title: "Cancelar o pedido PED-1042?",
      description: "Os 12 itens voltam ao estoque e o cliente recebe o aviso.",
      confirmLabel: "Cancelar pedido",
    },
    onSelect: () => toast.success("Pedido PED-1042 cancelado"),
  },
];
```

#### Ativador próprio

`trigger` troca as reticências por um elemento seu, que precisa desenhar um `<button>`: aqui, o `Button` com texto. Com nome visível, o `label` fica de fora.

```tsx title="exportar.tsx"
import { ActionMenu, Button, toast } from "@geminexus/reactify";
import { ChevronDownIcon, DownloadIcon, FileSpreadsheetIcon, FileTextIcon } from "lucide-react";

function ExportarRelatorio() {
  return (
    // O `trigger` troca o botão de reticências por um botão com texto.
    <ActionMenu
      trigger={
        <Button
          prependIcon={<DownloadIcon aria-hidden />}
          appendIcon={<ChevronDownIcon aria-hidden />}
        >
          Exportar
        </Button>
      }
      actions={[
        {
          id: "planilha",
          label: "Planilha (.xlsx)",
          icon: <FileSpreadsheetIcon aria-hidden />,
          onSelect: () => toast("Gerando a planilha de vendas"),
        },
        {
          id: "pdf",
          label: "PDF para impressão",
          icon: <FileTextIcon aria-hidden />,
          onSelect: () => toast("Gerando o PDF de vendas"),
        },
      ]}
    />
  );
}
```

#### Ação que navega

Com `href`, o item vira o link do app (o `linkRenderer` do `KitProvider`), com o papel de link: dá para abrir em nova aba e ver o destino. Link não pede confirmação.

```tsx title="links.tsx"
import { ActionMenu } from "@geminexus/reactify";
import { ExternalLinkIcon, MapPinIcon, ReceiptTextIcon } from "lucide-react";

function MenuDaEntrega() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card py-2 ps-4 pe-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Entrega 8813</p>
        <p className="m-0 text-meta text-muted-foreground">Mercado Bom Preço · Savassi</p>
      </div>
      {/* Com `href`, o item é um link de verdade, pelo `linkRenderer` do app. */}
      <ActionMenu
        label="Ações da entrega 8813"
        actions={[
          {
            id: "pedido",
            label: "Abrir o pedido",
            icon: <ReceiptTextIcon aria-hidden />,
            href: "https://loja.example.com/pedidos/PED-1043",
          },
          {
            id: "rota",
            label: "Ver a rota",
            icon: <MapPinIcon aria-hidden />,
            href: "https://loja.example.com/entregas/8813/rota",
          },
          {
            id: "transportadora",
            label: "Site da transportadora",
            icon: <ExternalLinkIcon aria-hidden />,
            href: "https://rastreio.example.com/8813",
          },
        ]}
      />
    </div>
  );
}
```

#### Ação assíncrona

O `onSelect` que devolve uma promessa deixa o item em andamento sozinho, sem `useState` no app: o menu fecha, e quem o reabre antes do fim vê a ação ocupada, com o indicador no lugar do ícone. `successMessage` avisa o fim bom; se a promessa rejeitar, o kit avisa o erro com o `errorMessage` da ação, senão com o detalhe do erro (`detail`), senão com o texto genérico. Arquive e reabra o menu; depois reenvie.

```tsx title="acao-assincrona.tsx"
import { ActionMenu } from "@geminexus/reactify";
import { ArchiveIcon, MailIcon } from "lucide-react";

// O servidor de mentira: responde em 1,2 s.
const esperar = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

function AcoesDaFatura() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-md border bg-card px-4 py-2">
      <div className="flex min-w-0 flex-col">
        <span className="text-ui text-foreground">Fatura 2026-0411</span>
        <span className="text-meta text-muted-foreground">Papelaria Modelo</span>
      </div>
      <ActionMenu
        label="Ações da fatura 2026-0411"
        actions={[
          {
            id: "arquivar",
            label: "Arquivar fatura",
            icon: <ArchiveIcon aria-hidden />,
            // A promessa deixa o item em andamento até terminar.
            onSelect: esperar,
            successMessage: "Fatura 2026-0411 arquivada",
          },
          {
            id: "reenviar",
            label: "Reenviar por e-mail",
            icon: <MailIcon aria-hidden />,
            onSelect: async () => {
              await esperar();
              throw new Error("SMTP 554");
            },
            // Sem detalhe no erro, a ação diz o que mostrar.
            errorMessage: "Não foi possível reenviar a fatura. Tente de novo em instantes.",
          },
        ]}
      />
    </div>
  );
}
```

### Exemplos

#### Menu por linha

Cada fatura com o próprio menu e o número no `label`, para o leitor de tela distinguir as linhas. A fatura paga diz por que não se reenvia nem se exclui.

```tsx title="menu-por-linha.tsx"
import { ActionMenu, Chip, toast, useFormat } from "@geminexus/reactify";
import { DownloadIcon, MailIcon, Trash2Icon } from "lucide-react";

import { faturas } from "./faturas";

function FaturasDoMes() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <ul className="m-0 flex w-full list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
      {faturas.map((fatura) => (
        <li key={fatura.numero} className="flex items-center gap-3 py-2 ps-4 pe-2">
          <div className="min-w-0 flex-1">
            {/* O estado desce para baixo do número quando a linha estreita. */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="m-0 font-semibold">
                Fatura <span className="tabular-nums">{fatura.numero}</span>
              </p>
              <Chip variant="tonal" color={fatura.paga ? "success" : "neutral"} density="compact">
                {fatura.paga ? "Paga" : `Vence ${formatDate(fatura.vencimento, "date")}`}
              </Chip>
            </div>
            <p className="m-0 text-meta text-muted-foreground">
              {fatura.cliente} ·{" "}
              <span className="tabular-nums">{formatNumber("currency", fatura.valor)}</span>
            </p>
          </div>
          <ActionMenu
            label={`Ações da fatura ${fatura.numero}`}
            actions={[
              {
                id: "baixar",
                label: "Baixar PDF",
                icon: <DownloadIcon aria-hidden />,
                onSelect: () => toast(`Baixando a fatura ${fatura.numero}`),
              },
              {
                id: "reenviar",
                label: "Reenviar ao cliente",
                icon: <MailIcon aria-hidden />,
                disabled: fatura.paga ? "A fatura já foi paga." : false,
                onSelect: () => toast.success(`Fatura ${fatura.numero} reenviada`),
              },
              {
                id: "excluir",
                label: "Excluir fatura",
                icon: <Trash2Icon aria-hidden />,
                destructive: true,
                disabled: fatura.paga ? "Fatura paga não se exclui; faça o estorno." : false,
                confirm: {
                  title: `Excluir a fatura ${fatura.numero}?`,
                  description: "O boleto enviado ao cliente deixa de valer.",
                },
                onSelect: () => toast.success(`Fatura ${fatura.numero} excluída`),
              },
            ]}
          />
        </li>
      ))}
    </ul>
  );
}
```

```ts title="faturas.ts"
export interface Fatura {
  numero: string;
  cliente: string;
  /** Em reais; a tela formata com o `useFormat` do kit. */
  valor: number;
  vencimento: Date;
  paga: boolean;
}

export const faturas: Fatura[] = [
  {
    numero: "2026-0410",
    cliente: "Mercado Bom Preço",
    valor: 1284.9,
    vencimento: new Date(2026, 11, 8),
    paga: true,
  },
  {
    numero: "2026-0411",
    cliente: "Padaria Estrela",
    valor: 312,
    vencimento: new Date(2026, 11, 10),
    paga: false,
  },
  {
    numero: "2026-0412",
    cliente: "Farmácia Vida Nova e Drogaria Popular do Centro",
    valor: 2075.4,
    vencimento: new Date(2026, 11, 12),
    paga: false,
  },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Enter` `Espaço` | No ativador, abre o menu. |
| `↑` `↓` | Passa de item em item, inclusive o bloqueado com motivo. |
| `Enter` | Roda a ação (ou abre a confirmação). |
| `Esc` | Fecha o menu e devolve o foco ao ativador. |

- O botão de reticências tem o nome do `label` (sem ele, "Mais ações"). Dê o nome da linha a cada um: "Ações da fatura 2026-0411".
- O ativador tem o papel e o estado de menu; cada ação é um `menuitem`.
- O motivo do item bloqueado é a descrição acessível dele.
- A destrutiva sem ícone ganha o de alerta: o tom nunca é o único sinal.

## Quando usar e quando não usar

Use para as ações de uma linha, de um cartão ou de um registro que não cabem à vista.

- Para a ação principal de uma área, deixe-a à vista num **Button** ou na **ActionBar**.
- Para o mesmo menu pelo clique direito, some o **ContextMenu**.

## Veja também

- [ActionBar](https://geminexus.github.io/Reactify/componentes/action-bar.md)
- [ContextMenu](https://geminexus.github.io/Reactify/componentes/context-menu.md)
- [Button](https://geminexus.github.io/Reactify/componentes/button.md)
