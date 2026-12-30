# ActionBar

As ações de uma página, de um painel ou de uma seleção: a principal sempre à vista e o resto recolhido em “Mais ações” quando falta largura.

```tsx
import { ActionBar } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Conteúdo do início da barra, à esquerda ("3 selecionados", um filtro). Encolhe antes das ações. Texto solto (string ou número) corta com o texto inteiro em tooltip. A largura do início vem do conteúdo e entra na medida do recolher: texto longo dentro de um elemento vai num `TruncatedText`, senão ele é medido já encolhido. |
| `variant` | `ActionBarVariant` | `"plain"` | Superfície da barra. Padrão: `plain`. |
| `classNames` | `ClassNames<ActionBarPart>` | — | Classes por parte (`actionBarParts`); somam às do kit e às dos padrões. |
| `primaryAction` | `ActionConfig` | — | A ação principal da área; sempre à vista, no fim da barra (recolhida, logo antes de "Mais ações"). |
| `actions` | `ReadonlyArray<ActionConfig>` | `[]` | As demais ações, na ordem em que aparecem. Padrão: nenhuma. |
| `overflowBelow` | `number \| false` | — | Largura, em px, que sobra para as ações (a barra menos o início) abaixo da qual só a primária e as ações `overflow: "never"` ficam à vista e as demais vão para "Mais ações". Acima dela, a barra recolhe ação por ação o que não cabe, pela `priority` de cada uma (sem ela, de trás para frente). A barra ocupa a largura do contêiner, então recolhe igual num painel estreito, num diálogo ou no celular. Padrão: 360. `false` nunca recolhe pela largura (as `always` e as destrutivas seguem no menu). A barra mede a própria largura; num contêiner do tamanho do conteúdo (ações num cabeçalho em linha), passe `false`. No `headerActions` do `Card`, o `false` já vem por padrão. |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada ação (`ActionItemPropsFn`): o botão à vista, a primária e o item de "Mais ações". O kit vence no estado; classes somam; o clique do kit (o `onSelect`, a confirmação) roda antes do seu. @example itemProps={(action) => ({ "data-testid": `acao-${action.id}` })} |
| `slotProps` | `SlotProps<ActionBarSlotProps>` | — | Props das subpeças do kit (`ActionBarSlotProps`): `primaryButton`, `button` e `overflowMenu`. Aceita padrão pelo `KitDefaults` (chave `ActionBar`); a instância vence. @example <ActionBar primaryAction={send} slotProps={{ primaryButton: { variant: "tonal" } }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-variant` (`"plain" | "bar"`): A superfície em vigor (`variant`).
  - `data-overflow` (`"none" | "partial" | "collapsed"`): `none`: toda ação `auto` à vista (também no servidor e antes de medir); `partial`: parte delas foi para “Mais ações” por falta de largura; `collapsed`: abaixo de `overflowBelow`, só a primária e as `never` à vista.
- `classNames.start`
- `classNames.action`
- `classNames.primary`

Tipos do kit citados: [ActionBarPart](https://geminexus.github.io/Reactify/api/tipos/ActionBarPart.md), [ActionBarSlotProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarSlotProps.md), [ActionBarVariant](https://geminexus.github.io/Reactify/api/tipos/ActionBarVariant.md), [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Anatomia

- `className`: Raiz
- `classNames.start`: Início (o `children`)
- `classNames.action`: Ação secundária
- `classNames.primary`: Ação principal

## Guia

### Props

#### Superfície

O padrão é `"plain"`, solta, no cabeçalho da página ou no rodapé de um painel. `bar` é a barra de ferramentas, com fundo de folha, fio e raio, sobre a lista ou o editor que ela comanda.

```tsx title="superficie.tsx"
import { ActionBar } from "@geminexus/reactify";

import { acoesDaFatura, enviarFatura } from "./acoes";

function Superficies() {
  return (
    <div className="flex w-full flex-col gap-6">
      {/* `plain`: solta, no cabeçalho de uma página ou no rodapé de um painel. */}
      <ActionBar primaryAction={enviarFatura} actions={acoesDaFatura.slice(0, 2)}>
        Fatura 2026-0412
      </ActionBar>
      {/* `bar`: barra de ferramentas com fundo, fio e raio, sobre a lista que comanda. */}
      <ActionBar variant="bar" primaryAction={enviarFatura} actions={acoesDaFatura.slice(0, 2)}>
        Fatura 2026-0412
      </ActionBar>
    </div>
  );
}
```

```tsx title="acoes.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import {
  ArchiveIcon,
  CopyIcon,
  DownloadIcon,
  PencilIcon,
  SendIcon,
  Trash2Icon,
} from "lucide-react";

export const enviarFatura: ActionConfig = {
  id: "enviar",
  label: "Enviar fatura",
  icon: <SendIcon aria-hidden />,
  onSelect: () => toast.success("Fatura 2026-0412 enviada ao cliente"),
};

export const acoesDaFatura: ActionConfig[] = [
  {
    id: "editar",
    label: "Editar",
    icon: <PencilIcon aria-hidden />,
    onSelect: () => toast("Editando a fatura"),
  },
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    onSelect: () => toast("Cópia criada como rascunho"),
  },
  {
    id: "baixar",
    label: "Baixar PDF",
    icon: <DownloadIcon aria-hidden />,
    onSelect: () => toast("Baixando o PDF"),
  },
  {
    id: "arquivar",
    label: "Arquivar",
    icon: <ArchiveIcon aria-hidden />,
    onSelect: () => toast("Fatura arquivada"),
  },
  {
    id: "excluir",
    label: "Excluir fatura",
    icon: <Trash2Icon aria-hidden />,
    destructive: true,
    confirm: {
      title: "Excluir a fatura 2026-0412?",
      description: "O boleto enviado ao cliente deixa de valer. Não dá para desfazer.",
    },
    onSelect: () => toast.success("Fatura 2026-0412 excluída"),
  },
];
```

#### Recolher em “Mais ações”

A barra mede a própria largura menos o início. Sem lugar para tudo, as ações vão para “Mais ações” uma a uma, de trás para frente; abaixo de `overflowBelow` (em px), só a primária fica à vista. A destrutiva nunca fica ao lado da primária: vai sempre para o fim do menu, e confirma antes. Veja no Celular.

```tsx title="recolher.tsx"
import { ActionBar } from "@geminexus/reactify";

import { acoesDaFatura, enviarFatura } from "./acoes";

function CabecalhoDaFatura() {
  return (
    // A barra mede a própria largura: estreita, só a primária fica à vista e
    // o resto vai para "Mais ações". A destrutiva vai sempre para o menu.
    <ActionBar
      variant="bar"
      className="w-full"
      aria-label="Ações da fatura"
      primaryAction={enviarFatura}
      actions={acoesDaFatura}
      overflowBelow={480}
    >
      Fatura 2026-0412 · Farmácia Vida Nova
    </ActionBar>
  );
}
```

```tsx title="acoes.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import {
  ArchiveIcon,
  CopyIcon,
  DownloadIcon,
  PencilIcon,
  SendIcon,
  Trash2Icon,
} from "lucide-react";

export const enviarFatura: ActionConfig = {
  id: "enviar",
  label: "Enviar fatura",
  icon: <SendIcon aria-hidden />,
  onSelect: () => toast.success("Fatura 2026-0412 enviada ao cliente"),
};

export const acoesDaFatura: ActionConfig[] = [
  {
    id: "editar",
    label: "Editar",
    icon: <PencilIcon aria-hidden />,
    onSelect: () => toast("Editando a fatura"),
  },
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    onSelect: () => toast("Cópia criada como rascunho"),
  },
  {
    id: "baixar",
    label: "Baixar PDF",
    icon: <DownloadIcon aria-hidden />,
    onSelect: () => toast("Baixando o PDF"),
  },
  {
    id: "arquivar",
    label: "Arquivar",
    icon: <ArchiveIcon aria-hidden />,
    onSelect: () => toast("Fatura arquivada"),
  },
  {
    id: "excluir",
    label: "Excluir fatura",
    icon: <Trash2Icon aria-hidden />,
    destructive: true,
    confirm: {
      title: "Excluir a fatura 2026-0412?",
      description: "O boleto enviado ao cliente deixa de valer. Não dá para desfazer.",
    },
    onSelect: () => toast.success("Fatura 2026-0412 excluída"),
  },
];
```

#### Prioridade ao recolher

Cada `ActionConfig` diz como recolhe: sem `priority`, sai primeiro; com `priority`, `1` é a que fica por mais tempo; `overflow: "never"` deixa a ação sempre à vista e `"always"`, sempre no menu. O menu guarda a ordem de `actions`. O `data-overflow` da barra diz o estado (`none`, `partial` ou `collapsed`) para o CSS e os testes.

```tsx title="prioridade.tsx"
import { ActionBar } from "@geminexus/reactify";

import { acoesDoPedido, enviarFaturaDoPedido } from "./pedido";

// A mesma barra em quatro larguras máximas: cada uma recolhe só o que não
// cabe. Numa tela mais estreita que o painel, ele fica com a largura dela.
const larguras = [
  { rotulo: "Painel de até 720 px", classe: "max-w-[720px]" },
  { rotulo: "Painel de até 480 px", classe: "max-w-[480px]" },
  { rotulo: "Painel de até 400 px", classe: "max-w-[400px]" },
  { rotulo: "Painel de até 320 px", classe: "max-w-[320px]" },
];

function PrioridadeDoPedido() {
  return (
    <div className="flex w-full flex-col gap-5">
      {larguras.map(({ rotulo, classe }) => (
        <section
          key={rotulo}
          aria-label={rotulo}
          className={`flex w-full flex-col gap-2 ${classe}`}
        >
          <p className="text-meta text-muted-foreground">{rotulo}</p>
          <ActionBar variant="bar" primaryAction={enviarFaturaDoPedido} actions={acoesDoPedido}>
            PED-1044
          </ActionBar>
        </section>
      ))}
    </div>
  );
}
```

```tsx title="pedido.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PrinterIcon, SendIcon, XCircleIcon } from "lucide-react";

export const enviarFaturaDoPedido: ActionConfig = {
  id: "enviar",
  label: "Enviar fatura",
  icon: <SendIcon aria-hidden />,
  onSelect: () => toast.success("Fatura do pedido 10482 enviada ao cliente"),
};

export const acoesDoPedido: ActionConfig[] = [
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    // Sem `priority`: é a primeira a ir para "Mais ações".
    onSelect: () => toast("Pedido 10482 duplicado como rascunho"),
  },
  {
    id: "imprimir",
    label: "Imprimir",
    icon: <PrinterIcon aria-hidden />,
    // A expedição imprime toda hora: nunca recolhe.
    overflow: "never",
    onSelect: () => toast("Enviando o pedido 10482 para a impressora"),
  },
  {
    id: "exportar",
    label: "Exportar",
    icon: <DownloadIcon aria-hidden />,
    // Prioridade 1: entre as que recolhem, é a última a sair.
    priority: 1,
    onSelect: () => toast("Exportando o pedido 10482 em CSV"),
  },
  {
    id: "cancelar",
    label: "Cancelar pedido",
    icon: <XCircleIcon aria-hidden />,
    // A destrutiva vai sempre para o fim de "Mais ações".
    destructive: true,
    confirm: {
      title: "Cancelar o pedido 10482?",
      description: "O cliente recebe o aviso de cancelamento e o estoque volta.",
    },
    onSelect: () => toast.success("Pedido 10482 cancelado"),
  },
];
```

#### Motivo e carregando

Toda ação é uma `ActionConfig`: com texto em `disabled`, a primária diz por que está bloqueada; com `loading`, fica desabilitada com o indicador. Num contêiner do tamanho do conteúdo, `overflowBelow={false}` desliga o recolher. `slotProps` troca o estilo dos botões (`primaryButton`, `button`) e do “Mais ações” (`overflowMenu`); `itemProps` põe eventos e `data-*` no elemento de cada ação.

```tsx title="primaria-com-estado.tsx"
import { ActionBar, toast } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";
import { useState } from "react";

function EmitirNotas() {
  const [emitindo, setEmitindo] = useState(false);
  return (
    <div className="flex w-full flex-col gap-6">
      {/* Sem cliente com CNPJ, a primária explica o porquê. */}
      <ActionBar
        primaryAction={{
          id: "emitir",
          label: "Emitir notas",
          icon: <SendIcon aria-hidden />,
          disabled: "Cadastre o CNPJ do cliente para emitir.",
          onSelect: () => {},
        }}
        actions={[
          {
            id: "baixar",
            label: "Baixar rascunho",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => toast("Baixando o rascunho"),
          },
        ]}
        overflowBelow={false}
      >
        Pedido PED-1044
      </ActionBar>
      {/* Em andamento: a primária fica bloqueada, com o indicador. */}
      <ActionBar
        primaryAction={{
          id: "emitir",
          label: "Emitir notas",
          icon: <SendIcon aria-hidden />,
          loading: emitindo,
          onSelect: () => {
            setEmitindo(true);
            setTimeout(() => {
              setEmitindo(false);
              toast.success("3 notas emitidas");
            }, 1500);
          },
        }}
        overflowBelow={false}
      >
        Pedido PED-1042
      </ActionBar>
    </div>
  );
}
```

#### Ação assíncrona

O `onSelect` que devolve uma promessa põe a ação em andamento sozinha, sem `useState` no app: fica desabilitada, com o indicador, até a promessa terminar (na barra e em “Mais ações”). No fim bom, o `successMessage` vira aviso. Se a promessa rejeitar, o kit avisa o erro: o `errorMessage` da ação, senão o detalhe que o erro traz (`detail` ou `problem.detail`), senão o texto genérico; nunca a `message` crua. Quem trata a falha no próprio `onSelect` (com `catch`) não recebe aviso. Exporte e depois fature.

```tsx title="acao-assincrona.tsx"
import { ActionBar } from "@geminexus/reactify";
import { FileSpreadsheetIcon, SendIcon } from "lucide-react";

// O servidor de mentira: responde em 1,2 s.
const esperar = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

async function exportarPedidos() {
  await esperar();
}

async function faturarPedidos() {
  await esperar();
  // O erro traz o detalhe do servidor (`detail`): é ele que vai ao aviso.
  throw Object.assign(new Error("Request failed with status code 409"), {
    detail: "O pedido PED-1042 já foi faturado.",
  });
}

function AcoesDosPedidos() {
  return (
    // Nenhum `useState`: a promessa do `onSelect` põe a ação em andamento.
    <ActionBar
      variant="bar"
      overflowBelow={false}
      primaryAction={{
        id: "faturar",
        label: "Faturar pedidos",
        icon: <SendIcon aria-hidden />,
        onSelect: faturarPedidos,
      }}
      actions={[
        {
          id: "exportar",
          label: "Exportar CSV",
          icon: <FileSpreadsheetIcon aria-hidden />,
          onSelect: exportarPedidos,
          successMessage: "Exportação pronta",
        },
      ]}
    >
      3 pedidos marcados
    </ActionBar>
  );
}
```

#### Abrir um diálogo

Com `dialog` (as props do `Dialog`), a ação abre o diálogo do kit, sem `open` nem `useState` de aberto no app. O diálogo fica na barra: lê as props atuais da ação (o `loading` do envio) e o contexto do app. O corpo e as `actions` em função recebem `{ close }`. Crie um cliente.

```tsx title="novo-cliente-no-dialogo.tsx"
import { ActionBar, Button, TextField, toast } from "@geminexus/reactify";
import { PlusIcon, UploadIcon } from "lucide-react";
import { useState } from "react";

function NovoClienteNoDialogo() {
  const [salvando, setSalvando] = useState(false);
  return (
    <ActionBar
      primaryAction={{
        id: "novo",
        label: "Novo cliente",
        icon: <PlusIcon aria-hidden />,
        // A ação abre o diálogo do kit: sem `open` nem `useState` de aberto no app.
        // As props seguem o estado do app depois de aberto (o `loading` do envio).
        dialog: {
          title: "Novo cliente",
          description: "O cliente entra na carteira da loja Centro.",
          loading: salvando,
          onSubmit: (_event, { close }) => {
            setSalvando(true);
            setTimeout(() => {
              setSalvando(false);
              close();
              toast.success("Cliente criado");
            }, 1200);
          },
          children: (
            <div className="flex flex-col gap-4">
              <TextField label="Nome" name="nome" required />
              <TextField label="E-mail" name="email" />
            </div>
          ),
          actions: ({ close }) => (
            <>
              <Button variant="text" color="neutral" onClick={close} disabled={salvando}>
                Cancelar
              </Button>
              <Button type="submit" variant="flat" color="primary" loading={salvando}>
                Criar cliente
              </Button>
            </>
          ),
        },
      }}
      actions={[
        {
          id: "importar",
          label: "Importar planilha",
          icon: <UploadIcon aria-hidden />,
          // No menu "Mais ações", o diálogo abre depois de o menu fechar.
          overflow: "always",
          dialog: {
            title: "Importar planilha",
            description: "Envie um CSV com nome e e-mail, um cliente por linha.",
            children: <p className="text-ui">Até 500 clientes por arquivo.</p>,
            actions: ({ close }) => (
              <Button variant="flat" color="primary" onClick={close}>
                Entendi
              </Button>
            ),
          },
        },
      ]}
      overflowBelow={false}
    >
      Clientes
    </ActionBar>
  );
}
```

### Exemplos

#### Seleção em massa

O início diz quantas faturas a ação alcança e o total; sem marca, cada ação diz o motivo. Excluir confirma antes e limpa a seleção. Na `DataTable`, a mesma barra vem pronta com `selection.bulkActions`.

```tsx title="selecao-em-massa.tsx"
import { ActionBar, CheckboxField, toast, TruncatedText, useFormat } from "@geminexus/reactify";
import { CheckCheckIcon, DownloadIcon, MailIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { faturasEmAberto } from "./faturas";

function CobrancaEmLote() {
  const [marcadas, setMarcadas] = useState<string[]>(["2026-0411", "2026-0413"]);
  const { formatNumber, formatCount } = useFormat();
  const total = faturasEmAberto
    .filter((fatura) => marcadas.includes(fatura.numero))
    .reduce((soma, fatura) => soma + fatura.valor, 0);
  const quantas = formatCount(marcadas.length);
  const nenhuma = marcadas.length === 0 ? "Marque ao menos uma fatura." : false;
  return (
    <div className="flex w-full flex-col gap-3">
      {/* O início diz o que a ação vai alcançar; as ações agem sobre a seleção. */}
      <ActionBar
        variant="bar"
        aria-label="Ações das faturas marcadas"
        primaryAction={{
          id: "cobrar",
          label: "Enviar cobrança",
          icon: <MailIcon aria-hidden />,
          disabled: nenhuma,
          onSelect: () => toast.success(`Cobrança enviada para ${quantas} clientes`),
        }}
        actions={[
          {
            id: "pagas",
            label: "Marcar como pagas",
            icon: <CheckCheckIcon aria-hidden />,
            disabled: nenhuma,
            onSelect: () => toast.success(`${quantas} faturas marcadas como pagas`),
          },
          {
            id: "exportar",
            label: "Exportar",
            icon: <DownloadIcon aria-hidden />,
            disabled: nenhuma,
            onSelect: () => toast("Exportando a planilha"),
          },
          {
            id: "excluir",
            label: "Excluir faturas",
            icon: <Trash2Icon aria-hidden />,
            destructive: true,
            disabled: nenhuma,
            confirm: {
              title: `Excluir ${quantas} faturas?`,
              description: "Os boletos enviados deixam de valer. Não dá para desfazer.",
            },
            onSelect: () => {
              toast.success(`${quantas} faturas excluídas`);
              setMarcadas([]);
            },
          },
        ]}
      >
        <TruncatedText
          className="tabular-nums"
          text={
            marcadas.length === 0
              ? "Nenhuma fatura marcada"
              : `${quantas} marcadas · ${formatNumber("currency", total)}`
          }
        />
      </ActionBar>
      <CheckboxField
        label="Faturas em aberto"
        options={faturasEmAberto.map((fatura) => ({
          value: fatura.numero,
          label: `${fatura.numero} · ${fatura.cliente}`,
          description: formatNumber("currency", fatura.valor),
        }))}
        value={marcadas}
        onChange={setMarcadas}
      />
    </div>
  );
}
```

```ts title="faturas.ts"
export interface Fatura {
  numero: string;
  cliente: string;
  /** Em reais; a tela formata com o `useFormat` do kit. */
  valor: number;
}

export const faturasEmAberto: Fatura[] = [
  { numero: "2026-0411", cliente: "Padaria Estrela", valor: 312 },
  { numero: "2026-0412", cliente: "Farmácia Vida Nova", valor: 2075.4 },
  { numero: "2026-0413", cliente: "Empório Serra", valor: 864.15 },
  { numero: "2026-0414", cliente: "Mercado Bom Preço", valor: 1490 },
  { numero: "2026-0415", cliente: "Hortifruti da Praça", valor: 238.6 },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Passa por cada ação à vista, na ordem da barra. |
| `Enter` `Espaço` | Dispara a ação ou abre “Mais ações”. |

- Com `aria-label`, a barra é um `group` com esse nome: use-o quando há mais de uma barra na tela.
- A ação com motivo segue focável, e o motivo vira a descrição acessível.
- O texto do início que não cabe corta com o texto inteiro num tooltip, no mouse e no foco.
- Abaixo de 640px de tela, os botões têm 44px de altura (alvo de toque).

## Quando usar e quando não usar

Use no cabeçalho de um registro, sobre uma lista ou num rodapé de painel, com uma ação principal e algumas secundárias.

- No envio de um formulário, use os **Button** do próprio formulário.
- Na linha de uma tabela ou lista, use só o **ActionMenu**, que ocupa menos.

## Veja também

- [Button](https://geminexus.github.io/Reactify/componentes/button.md)
- [ActionMenu](https://geminexus.github.io/Reactify/componentes/action-menu.md)
- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md)
