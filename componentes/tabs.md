# Tabs

Seções irmãs da mesma tela, uma de cada vez. Rola quando não cabe, guarda o que foi digitado no painel e segue a rota com `href`.

```tsx
import { Tabs } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `tabs` (obrigatória) | `ReadonlyArray<TabConfig>` | — | As abas, na ordem: `value`, rótulo, ícone e contagem opcionais, e o conteúdo do painel. |
| `value` | `string` | — | Controlado: vence a rota. Sem `value`, vale a aba de `href` que casa o `currentPath` do `KitProvider` e, senão, a escolhida (estado interno). |
| `defaultValue` | `string` | — | Aba inicial sem controlar. Aba desabilitada ou inexistente avisa em desenvolvimento. Padrão: a primeira aba habilitada. |
| `variant` | `"line" \| "pill"` | `"line"` | `line` (padrão): fio sob a aba ativa. `pill`: abas em pílula, a ativa preenchida. |
| `color` | `KitColor` | `"primary"` | Papel da cor da aba ativa: um tom do kit ou uma cor livre. No `pill`, a pílula cheia na cor, com o texto no contraste dela; no `line`, o fio e o texto na cor. `neutral` é o desenho sem cor (a pílula em papel batido com fio, o fio no tom do texto). Padrão: `primary`. |
| `grow` | `boolean` | `false` | As abas dividem a largura toda da lista; com estouro, cada uma volta ao tamanho do rótulo. |
| `keepMounted` | `boolean \| "visited"` | `"visited"` | Quais painéis ficam montados (escondidos) quando a aba não está ativa: - `"visited"` (padrão): os já abertos ao menos uma vez. O que a pessoa digitou num painel sobrevive à troca de aba, e o painel nunca aberto não monta (nem busca dados). - `true`: todos, desde o início. - `false`: só o ativo; trocar de aba desmonta o anterior. Aba com `href` segue a rota: o painel dela desmonta ao sair, em qualquer modo. |
| `direction` (aceita breakpoint) | `Responsive<"horizontal" \| "vertical">` | `"horizontal"` | `horizontal` (padrão): a lista sobre os painéis. `vertical`: a lista à esquerda do painel, com as setas de cima e de baixo; com o contêiner (a largura da raiz) abaixo de `md` (768px), volta à horizontal, que não espreme o painel. A raiz deve ocupar a largura do contêiner (bloco, o padrão): dentro de um pai que a encolhe ao conteúdo (flex em linha, `inline-block`), a largura dela passaria a depender da orientação. Aceita valor por breakpoint (`{ base: "horizontal", lg: "vertical" }`), pela tela ou pelo contêiner em volta (cartão, painel); a vertical segue pedindo a raiz a partir de `md`. Resolvido por JS, porque muda o `aria-orientation` e as setas: no servidor vale o da `base`, e a troca acontece na hidratação. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Onde as abas ficam na lista horizontal: `start` (padrão), `center` ou `end`. Sem efeito com `grow` (as abas já ocupam a largura toda; avisa em desenvolvimento). Com `direction="vertical"`, só vale quando a lista cai para a horizontal num contêiner estreito. Com estouro, a lista rola a partir do início. |
| `label` (obrigatória) | `string` | — | Nome acessível da lista de abas. |
| `className` | `string` | — | Classes da raiz (lista e painéis). |
| `classNames` | `ClassNames<TabsPart, TabsClassState>` | — | Classes por parte (`tabsParts`): `listFrame` (a moldura da faixa com os botões de rolar), `list` (a faixa de abas), `tab` (cada aba), `count` (a contagem), `panel` (cada painel com `content`), `indicator` (o fio ou a pílula da aba ativa) e `scrollButton` (os botões de rolar das pontas, só quando a lista estoura). A altura da aba muda a partir de `md` (768px): para vencer, use a mesma variante (`md:h-12`). Cada parte aceita texto ou função do estado (`TabsClassState`): `{ tab: ({ active }) => (active ? "text-primary" : undefined) }`. |
| `slots` | `Slots<{ tab: { tab: TabConfig; active: boolean; }; end: TabsEndSlotVars; }>` | — | Conteúdo de cada aba (`tab`): recebe `{ tab, active }` e o padrão (ícone, rótulo e contagem), para embrulhá-lo, por exemplo com um selo "Novo". O nome acessível segue o texto do conteúdo; com `count`, segue o rótulo e a contagem. `end`: conteúdo na ponta final da faixa, dentro dela (a ordem da lista ao lado das abas, um filtro): fica preso junto com a faixa quando ela é `sticky` (`classNames.listFrame`) e não rola com as abas. Recebe `{ value }`, a aba ativa. @example slots={{ end: ({ value }) => value === "songs" && <SortSelect /> }} |
| `itemProps` | `(tab: TabConfig, state: TabItemState) => ItemDomProps \| undefined` | — | Props de cada elemento da aba (o gatilho, ou o link com `href`): eventos, `data-*`, `aria-*`, `className`, `style`. O kit vence no que ele põe (`role`, `aria-selected`, `data-active`…); `className` e `style` somam e os eventos encadeiam, o do kit primeiro. @example itemProps={(tab) => ({ "data-testid": `aba-${tab.value}` })} |
| `slotProps` | `SlotProps<TabsSlotProps>` | — | Props das subpeças do kit (`TabsSlotProps`): `scrollButton` e `tooltip`. Aceita padrão pelo `KitDefaults` (chave `Tabs`); a instância vence. @example <Tabs label="Seções" tabs={tabs} slotProps={{ tooltip: { side: "bottom" } }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: string) => void` | Recebe o `value` da aba escolhida. |

### Slots

- `slots.tab`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ tab: TabConfig; active: boolean; }>`
- `slots.end`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TabsEndSlotVars>`

### Partes

- `className`
  - `data-orientation` (`"horizontal" | "vertical"`): A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).
- `classNames.listFrame`
- `classNames.list`
  - `data-orientation` (`"horizontal" | "vertical"`): A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).
  - `data-variant` (`"line" | "pill"`): A aparência da lista (`variant`).
  - `data-scroll-start`: Há abas escondidas antes do início da lista.
  - `data-scroll-end`: Há abas escondidas depois do fim da lista.
- `classNames.end`
- `classNames.tab`
  - `data-orientation` (`"horizontal" | "vertical"`): A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).
  - `data-active`: A aba ativa (também `aria-selected`).
  - `data-disabled`: Aba desabilitada (`disabled` da `TabConfig`).
- `classNames.count`
- `classNames.panel`
  - `data-orientation` (`"horizontal" | "vertical"`): A orientação em uso (`direction`; a vertical cai para a horizontal num contêiner estreito).
  - `data-hidden`: O painel de uma aba que não é a ativa.
- `classNames.indicator`
- `classNames.scrollButton`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TabConfig](https://geminexus.github.io/Reactify/api/tipos/TabConfig.md), [TabItemState](https://geminexus.github.io/Reactify/api/tipos/TabItemState.md), [TabsClassState](https://geminexus.github.io/Reactify/api/tipos/TabsClassState.md), [TabsEndSlotVars](https://geminexus.github.io/Reactify/api/tipos/TabsEndSlotVars.md), [TabsPart](https://geminexus.github.io/Reactify/api/tipos/TabsPart.md), [TabsSlotProps](https://geminexus.github.io/Reactify/api/tipos/TabsSlotProps.md).

## Anatomia

- `className`: Raiz
- `classNames.listFrame`: Moldura da lista (com os botões de rolar)
- `classNames.list`: Lista de abas
- `classNames.end`
- `classNames.tab`: Aba
- `classNames.count`: Contagem
- `classNames.panel`: Painel
- `classNames.indicator`: Indicador da aba ativa
- `classNames.scrollButton`: Botão de rolar (com estouro)

## Guia

### Props

#### Variante

`line` (o padrão) marca a ativa com um fio embaixo, para as seções de uma tela. `pill` preenche a ativa, para filtros de uma lista ou um conjunto curto de visões.

```tsx title="variantes.tsx"
import { Tabs } from "@geminexus/reactify";

import { orderTabs } from "./pedido";

function Variants() {
  return (
    <div className="flex w-full flex-col gap-8">
      <Tabs label="Seções do pedido" tabs={orderTabs} />
      <Tabs
        variant="pill"
        label="Visões das faturas"
        tabs={[
          { value: "abertas", label: "Em aberto", count: 23 },
          { value: "vencidas", label: "Vencidas", count: 4 },
          { value: "pagas", label: "Pagas", count: 312 },
          { value: "canceladas", label: "Canceladas" },
        ]}
      />
    </div>
  );
}
```

```tsx title="pedido.tsx"
import type { TabConfig } from "@geminexus/reactify";
import { FileTextIcon, MapPinIcon, PackageIcon, TruckIcon } from "lucide-react";

// Um painel curto de texto, com o respiro das abas.
function Panel({ children }: { children: string }) {
  return <p className="pt-4 text-body text-muted-foreground">{children}</p>;
}

// As seções do pedido #4821, cada uma com o painel dela.
export const orderTabs: TabConfig[] = [
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    content: <Panel>Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.</Panel>,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    content: <Panel>12 itens em 3 volumes, 18,4 kg no total.</Panel>,
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: <Panel>Transportadora Rota Sul · previsão para 09/12.</Panel>,
  },
  {
    value: "endereco",
    label: "Endereço",
    icon: <MapPinIcon aria-hidden />,
    content: <Panel>Rua das Acácias, 128 · Centro · Campinas, SP.</Panel>,
  },
];
```

#### Largura toda

Com `grow`, as abas dividem a largura da lista; se estourar, cada uma volta ao tamanho do rótulo. Com `grow`, o `align` não tem efeito.

```tsx title="largura-toda.tsx"
import { Tabs } from "@geminexus/reactify";
import { StoreIcon, TruckIcon } from "lucide-react";

function FullWidth() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        grow
        variant="pill"
        label="Modo de entrega"
        tabs={[
          {
            value: "entrega",
            label: "Entrega",
            icon: <TruckIcon aria-hidden />,
            content: <p className="pt-4 text-body">Chega em até 3 dias úteis · R$ 18,90.</p>,
          },
          {
            value: "retirada",
            label: "Retirada na loja",
            icon: <StoreIcon aria-hidden />,
            content: <p className="pt-4 text-body">Pronto em 2 horas na loja Centro · grátis.</p>,
          },
        ]}
      />
    </div>
  );
}
```

#### Muitas abas

Quando as abas não cabem, em qualquer largura, a lista rola na horizontal: com o gesto e com os botões das pontas, cada um só enquanto há abas escondidas do lado dele. A aba ativa entra na vista rolando só a lista.

```tsx title="muitas-abas.tsx"
import { Tabs } from "@geminexus/reactify";

const sections = [
  ["perfil", "Perfil"],
  ["enderecos", "Endereços"],
  ["pedidos", "Pedidos"],
  ["faturas", "Faturas"],
  ["devolucoes", "Devoluções"],
  ["contatos", "Contatos"],
  ["anotacoes", "Anotações"],
  ["historico", "Histórico"],
] as const;

function ManyTabs() {
  return (
    <div className="w-full max-w-lg">
      <Tabs
        label="Seções do cliente"
        tabs={sections.map(([value, label]) => ({
          value,
          label,
          content: <p className="pt-4 text-body text-muted-foreground">{label} de Ana Costa.</p>,
        }))}
      />
    </div>
  );
}
```

#### Contagem e aba desabilitada

`count` mostra o número ao lado do rótulo, em números tabulares, e entra no nome acessível ("Comentários, 3"). `disabled` aceita um texto, o motivo: a aba segue focável, mostra o motivo numa dica e é lida como "Indisponível: <motivo>", sem trocar no clique nem no Enter. Com `true`, fica fora do alcance.

```tsx title="contagem-e-desabilitada.tsx"
import { Tabs } from "@geminexus/reactify";

function CountAndDisabled() {
  return (
    <Tabs
      label="Seções da tarefa"
      tabs={[
        {
          value: "detalhes",
          label: "Detalhes",
          content: <p className="pt-4 text-body">Revisar o contrato do fornecedor até sexta.</p>,
        },
        {
          value: "comentarios",
          label: "Comentários",
          count: 3,
          content: <p className="pt-4 text-body">3 comentários de Bruno, Carla e Diego.</p>,
        },
        { value: "anexos", label: "Anexos", disabled: "Disponível depois de salvar a tarefa" },
      ]}
    />
  );
}
```

#### O painel guarda o que foi digitado

Com `keepMounted="visited"` (o padrão), o painel já aberto fica montado e escondido: digite o nome, troque de aba e volte. O painel nunca aberto não monta; `true` monta todos e `false`, só o ativo.

```tsx title="manter-montado.tsx"
import { Tabs, TextField } from "@geminexus/reactify";

function KeepMounted() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        label="Cadastro do produto"
        tabs={[
          {
            value: "geral",
            label: "Geral",
            // Digite aqui, troque de aba e volte: o texto continua.
            content: (
              <div className="pt-4">
                <TextField label="Nome do produto" placeholder="Caneca esmaltada 350 ml" />
              </div>
            ),
          },
          {
            value: "preco",
            label: "Preço",
            content: (
              <div className="pt-4">
                <TextField label="Preço de venda" placeholder="R$ 49,90" />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
```

#### Direção por breakpoint

Com `direction={{ base: "horizontal", lg: "vertical" }}`, a lista fica sobre o painel abaixo de 1024px (`lg`) e vai para a esquerda acima, com as setas de cima e de baixo. A vertical também volta à horizontal quando a raiz das Tabs mede menos de 768px (`md`). A troca é por JS, porque muda o `aria-orientation`: no servidor vale a `base`, e a lista muda na hidratação. Troque a largura na barra do quadro.

```tsx title="por-breakpoint.tsx"
import { Tabs } from "@geminexus/reactify";

import { storeTabs } from "./configuracoes";

function ByBreakpoint() {
  return (
    <div className="p-4">
      <Tabs
        label="Configurações da loja"
        direction={{ base: "horizontal", lg: "vertical" }}
        tabs={storeTabs}
      />
    </div>
  );
}
```

```tsx title="configuracoes.tsx"
import type { ReactNode } from "react";
import { SelectField, SwitchField, TextField, type TabConfig } from "@geminexus/reactify";
import { BellIcon, CreditCardIcon, StoreIcon, TruckIcon } from "lucide-react";

// Cada seção das configurações da loja, com o título e os campos dela.
function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-title">{title}</h3>
      {children}
    </section>
  );
}

export const storeTabs: TabConfig[] = [
  {
    value: "loja",
    label: "Loja",
    icon: <StoreIcon aria-hidden />,
    content: (
      <SettingsSection title="Dados da loja">
        <TextField label="Nome fantasia" defaultValue="Loja Aurora" />
        <TextField label="CNPJ" defaultValue="12.345.678/0001-90" />
      </SettingsSection>
    ),
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: (
      <SettingsSection title="Entrega">
        <SelectField
          label="Transportadora padrão"
          defaultValue="rota-sul"
          options={[
            { value: "rota-sul", label: "Rota Sul" },
            { value: "expresso-leste", label: "Expresso Leste" },
          ]}
        />
        <SwitchField label="Retirada na loja" defaultValue />
      </SettingsSection>
    ),
  },
  {
    value: "pagamento",
    label: "Pagamento",
    icon: <CreditCardIcon aria-hidden />,
    content: (
      <SettingsSection title="Pagamento">
        <SwitchField label="Aceitar Pix" defaultValue />
        <SwitchField label="Aceitar boleto" />
      </SettingsSection>
    ),
  },
  {
    value: "avisos",
    label: "Avisos",
    icon: <BellIcon aria-hidden />,
    count: 2,
    content: (
      <SettingsSection title="Avisos">
        <SwitchField label="E-mail a cada pedido novo" defaultValue />
        <SwitchField label="Resumo diário de estoque baixo" defaultValue />
      </SettingsSection>
    ),
  },
];
```

### Eventos

#### onValueChange

Recebe o `value` da aba escolhida. Com `value`, a tela guarda a aba e pode trocá-la de fora, como o botão Rastrear entrega:

```tsx title="controlado.tsx"
import { Button, Tabs } from "@geminexus/reactify";
import { useState } from "react";

import { orderTabs } from "./pedido";

function Controlled() {
  const [tab, setTab] = useState("resumo");
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outlined" onClick={() => setTab("entrega")}>
          Rastrear entrega
        </Button>
        <span className="text-meta text-muted-foreground">
          Aba aberta: <code className="font-mono">{tab}</code>
        </span>
      </div>
      <Tabs label="Seções do pedido" tabs={orderTabs} value={tab} onValueChange={setTab} />
    </div>
  );
}
```

```tsx title="pedido.tsx"
import type { TabConfig } from "@geminexus/reactify";
import { FileTextIcon, MapPinIcon, PackageIcon, TruckIcon } from "lucide-react";

// Um painel curto de texto, com o respiro das abas.
function Panel({ children }: { children: string }) {
  return <p className="pt-4 text-body text-muted-foreground">{children}</p>;
}

// As seções do pedido #4821, cada uma com o painel dela.
export const orderTabs: TabConfig[] = [
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    content: <Panel>Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.</Panel>,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    content: <Panel>12 itens em 3 volumes, 18,4 kg no total.</Panel>,
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: <Panel>Transportadora Rota Sul · previsão para 09/12.</Panel>,
  },
  {
    value: "endereco",
    label: "Endereço",
    icon: <MapPinIcon aria-hidden />,
    content: <Panel>Rua das Acácias, 128 · Centro · Campinas, SP.</Panel>,
  },
];
```

### Slots

#### Conteúdo da aba

O slot `tab` recebe `{ tab, active }` e o conteúdo padrão (ícone, rótulo e contagem), para embrulhá-lo: aqui, um selo "Novo". O texto do selo entra no nome acessível. Com `label` em nó, passe o `textValue` (o nome). Para atributos de cada aba (`data-testid`, `onPointerEnter`), use `itemProps`: o kit vence no que ele põe, a classe soma e os eventos encadeiam.

```tsx title="selo.tsx"
import { Chip, Tabs } from "@geminexus/reactify";
import { RotateCcwIcon } from "lucide-react";

import { orderTabs } from "./pedido";

function WithBadge() {
  return (
    <Tabs
      label="Seções do pedido"
      tabs={[
        ...orderTabs.slice(0, 3),
        {
          value: "devolucoes",
          label: "Devoluções",
          icon: <RotateCcwIcon aria-hidden />,
          content: <p className="pt-4 text-body">Peça a devolução de um item em até 30 dias.</p>,
        },
      ]}
      slots={{
        tab: ({ tab }, renderDefault) => (
          <>
            {renderDefault()}
            {tab.value === "devolucoes" && (
              <Chip variant="tonal" color="primary" density="compact">
                Novo
              </Chip>
            )}
          </>
        ),
      }}
    />
  );
}
```

```tsx title="pedido.tsx"
import type { TabConfig } from "@geminexus/reactify";
import { FileTextIcon, MapPinIcon, PackageIcon, TruckIcon } from "lucide-react";

// Um painel curto de texto, com o respiro das abas.
function Panel({ children }: { children: string }) {
  return <p className="pt-4 text-body text-muted-foreground">{children}</p>;
}

// As seções do pedido #4821, cada uma com o painel dela.
export const orderTabs: TabConfig[] = [
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    content: <Panel>Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.</Panel>,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    content: <Panel>12 itens em 3 volumes, 18,4 kg no total.</Panel>,
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: <Panel>Transportadora Rota Sul · previsão para 09/12.</Panel>,
  },
  {
    value: "endereco",
    label: "Endereço",
    icon: <MapPinIcon aria-hidden />,
    content: <Panel>Rua das Acácias, 128 · Centro · Campinas, SP.</Panel>,
  },
];
```

### Exemplos

#### Detalhe do pedido com rota

Cada aba com `href` vira o link do app (o `linkRenderer`) e segue sendo uma aba. Com o `currentPath` do `KitProvider`, fica ativa a aba cujo `href` casa a rota, a de `href` mais longo; `exact` faz o Resumo casar só o caminho igual. Aqui as abas vão no `tabs` da `Page`, sob o cabeçalho.

```tsx title="detalhe-do-pedido.tsx"
import {
  Breadcrumbs,
  KitProvider,
  Page,
  type LinkRenderer,
  type TabConfig,
} from "@geminexus/reactify";
import { FileTextIcon, PackageIcon, TruckIcon } from "lucide-react";
import { useCallback, useState } from "react";

// Um painel por rota: o conteúdo de cada seção do pedido.
const panels: Record<string, string> = {
  "/pedidos/4821": "Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.",
  "/pedidos/4821/itens": "12 itens em 3 volumes, 18,4 kg no total.",
  "/pedidos/4821/entrega": "Transportadora Rota Sul · previsão para 09/12.",
};

const routeTabs: TabConfig[] = [
  // `exact`: o Resumo só casa /pedidos/4821, não as páginas dentro dele.
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    href: "/pedidos/4821",
    exact: true,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    href: "/pedidos/4821/itens",
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    href: "/pedidos/4821/entrega",
  },
];

function OrderDetail() {
  // A rota do app; no seu app, ela vem do router.
  const [path, setPath] = useState("/pedidos/4821/itens");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <Page
        breadcrumbs={
          <Breadcrumbs items={[{ label: "Pedidos", href: "/pedidos" }, { label: "#4821" }]} />
        }
        title="Pedido #4821"
        description="Mercado Bom Preço · Campinas, SP"
        tabs={{ label: "Seções do pedido", tabs: routeTabs }}
      >
        <p className="pt-4 text-body">{panels[path] ?? "Volte ao pedido pelas abas."}</p>
        <p className="pt-2 text-meta text-muted-foreground">
          Rota: <code className="font-mono">{path}</code>
        </p>
      </Page>
    </KitProvider>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Entra na lista pela aba ativa e sai para o painel. |
| `←` `→` | Na horizontal, passa de aba em aba e traz a aba para a vista. |
| `↑` `↓` | Na vertical, passa de aba em aba. |
| `Home` `End` | Vai à primeira ou à última aba. |

- A lista tem o papel `tablist` com o nome do `label`; cada aba é `tab`, com `aria-selected`, e o painel, `tabpanel`.
- Aba com `href` segue com o papel de aba; o link vem do `linkRenderer`.
- Os botões de rolar ficam fora da ordem do Tab e têm nome ("Abas anteriores", "Próximas abas").
- O ícone é decorativo; a contagem entra no nome da aba.

## Quando usar e quando não usar

Use para seções irmãs da mesma entidade, que a pessoa alterna sem perder o contexto.

- Para etapas em sequência, use o **Stepper**.
- Para destinos diferentes do app, use a navegação principal (**Drawer**).
- Para trocar só a forma de ver os mesmos dados, use o **ButtonToggle**.

## Veja também

- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
- [Stepper](https://geminexus.github.io/Reactify/componentes/stepper.md)
- [ButtonToggle](https://geminexus.github.io/Reactify/componentes/button-toggle.md)
