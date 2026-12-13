# Drawer

O painel lateral da casca: permanente, rail ou temporário, com a navegação por config ou um conteúdo livre.

```tsx
import { Drawer, NavList, NavItemLabel, NavIconBadge } from "@geminexus/reactify";
```

## API

### Drawer

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLElement>` | — | Ref da raiz: o `aside` (permanente e rail) ou o painel da temporária. |
| `location` | `DrawerLocation` | `"start"` | Lado da tela. Padrão: `start`. Dentro do `AppShell`, as duas seguem o shell no celular. |
| `mode` (aceita breakpoint) | `Responsive<DrawerMode>` | `"permanent"` | Padrão: `permanent`. Aceita um valor por breakpoint (`{ base: "rail", xl: "permanent" }`): vale o do maior breakpoint ativo, da tela ou do contêiner em volta (um painel do `SplitLayout`, um cartão). `{ mobile: "temporary" }` vale no celular e, acima, o padrão (o do `KitDefaults` ou `permanent`). Resolvido por JS, porque troca o painel fixo pela sobreposição: no servidor vale o da `base`, e a troca acontece na hidratação. Dentro do `AppShell`, no celular, a `start` e a `end` viram `temporary`. |
| `backdrop` | `DrawerBackdrop` | `"screen"` | O fundo da temporária. `screen` (padrão) escurece e desfoca a tela toda, e só o painel recebe toque e foco. `content` cobre só o conteúdo: a drawer `start` permanente ou rail do `AppShell` fica nítida por cima e continua clicável (o clique nela fecha esta, como um clique fora); o foco continua preso no painel. `none` não desenha fundo nem prende o foco: o conteúdo segue visível e usável, e o clique fora ainda fecha. Vale também pela chave `Drawer` do `KitDefaults`. @example <Drawer location="end" mode="temporary" backdrop="content" open={open} onOpenChange={setOpen} /> |
| `closable` (aceita breakpoint) | `Responsive<boolean>` | `true` | Mostra o X da `temporária`. Aceita valor por breakpoint (`closable={{ mobile: false }}` tira o X só no celular), resolvido por CSS: o X fica montado e some; sem `header`, a linha do topo some junto, sem faixa vazia. Esc, clique fora e gesto não mudam. Vale também pela chave `Drawer` do `KitDefaults`. Padrão: `true`. |
| `expandOnHover` | `boolean` | `true` | No rail, se o hover expande o painel. Padrão: `true`. Com `false`, só o foco e o botão expandem (o teclado continua chegando nos itens). |
| `swipeToOpen` | `boolean \| { edgeOffset?: number; }` | — | Na temporária, arrastar na tela abre a drawer: da esquerda para a direita a `start`, da direita para a esquerda a `end`. Só toque, com trava de direção (o vertical segue rolando), fora de campo de texto e de área que rola na horizontal; o painel segue o dedo e fica aberto ao soltar depois de ~40% da largura ou num arrasto rápido (com movimento reduzido, só decide ao soltar). O toque que nasce a menos de `edgeOffset` px da borda (padrão `24`) fica com o "voltar" do sistema. Padrão: ligado na temporária do `AppShell` no celular; fora disso, `true` liga. Fechar arrastando vale sempre: na temporária aberta (pelo gesto ou pelo botão), arrastar o painel para o lado de onde veio a fecha, pela mesma regra. @example <Drawer mode="temporary" swipeToOpen={{ edgeOffset: 32 }} /> |
| `open` | `boolean` | — | Na temporária, se está aberta; no rail, se a expansão está fixa (empurra o conteúdo). Na permanente, ignorado. Sem ela, estado interno. Dentro do `AppShell` o estado mora no shell, e um `open` controlado é empurrado para ele quando muda: o da temporária vai para `open` (`start`) ou `endOpen` (`end`), em qualquer largura; o do rail `start`, no desktop, vai para `railPinned`. No celular, onde toda drawer do shell vira temporária, só a de modo `temporary` empurra: o `open` do rail ou da permanente não abre a temporária do celular. |
| `defaultOpen` | `boolean` | `false` | Estado inicial do `open` sem controle. Padrão: `false`. Dentro do `AppShell`, só o rail `start` o lê, no desktop: fixa a expansão na primeira vez. A temporária do shell começa fechada. |
| `header` | `ReactNode \| ((state: DrawerRenderState) => ReactNode)` | — | Topo (a logo). Vai num `div`, nunca num `<header>`. Função: recebe `{ collapsed }` para trocar o conteúdo no rail recolhido (a linha centraliza e perde o `px`). |
| `footer` | `ReactNode \| ((state: DrawerRenderState) => ReactNode)` | — | Rodapé (o usuário). Função: como no `header`. |
| `nav` | `NavConfig` | — | A navegação por config; no lugar dela, o `children`. A `start` dentro do `AppShell` sem `children` usa a `nav` dele quando não passa a própria. |
| `activeId` | `string` | — | `id` do item da página aberta. Sem ele, o do `AppShell` (quando a `nav` vem dele) ou o item cujo `href` casa o `currentPath` do `KitProvider`. |
| `submenu` | `"flyout" \| "accordion"` | `"accordion"` | Como o grupo da `nav` abre os filhos. Padrão: `accordion`. Sem a prop, valem o da chave `Drawer` e, depois, o da chave `NavList` dos padrões. |
| `activeIcon` | `boolean` | — | Troca o `icon` pelo `activeIcon` no item ativo da `nav` (ver `NavItemIcons`). `false` mantém o ícone normal. Sem a prop, valem o da chave `Drawer` e, depois, o da chave `NavList` dos padrões (padrão: `true`). @example <Drawer nav={nav} activeIcon={false} /> |
| `itemRounded` | `KitRounded` | — | Raio dos itens da `nav` (o fundo do ativo e do hover). Sem a prop, valem o da chave `Drawer` e, depois, o da chave `NavList` dos padrões (padrão: `sm`). @example <Drawer nav={nav} itemRounded="full" /> |
| `itemProps` | `NavItemPropsFn` | — | Props do elemento interativo de cada item da `nav` (o link, o botão do grupo ou da ação): pré-carregar a rota no hover, marcar para teste. Vai à `NavList` (ver `NavItemPropsFn`). Sem ele, vale o `navItemProps` do `AppShell` (quando a `nav` vem dele). @example itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })} |
| `label` | `string` | — | Nome da navegação e título da temporária (este, só para leitor de tela). Padrão: a mensagem `mainNavigation` do kit, que só serve à navegação do app: a drawer `end` (detalhes, filtros) deve passar o próprio (`"Detalhes do pedido"`). Permanente e rail são `aside` (região `complementary`), com este nome (ou o padrão) também no `aside`; um `aria-label` próprio o substitui. Com duas na mesma tela, dê a cada uma um nome distinto, para as regiões não terem o mesmo nome. |
| `className` | `string` | — | Classes extras da raiz (o `aside`, ou o painel da temporária). |
| `classNames` | `DrawerClassNames` | — | Classes por parte (`drawerParts`); somam às do kit. As partes da lista (`nav`, `sectionLabel`, `item`, `submenu`) aceitam também função do estado (`NavListClassState`), como na `NavList`: `{ item: ({ active }) => (active ? "text-primary" : undefined) }`. |
| `children` | `ReactNode` | — | Conteúdo livre no lugar da `nav` (detalhes, filtros). |
| `background` | `ReactNode` | — | Fundo atrás do painel inteiro (header, conteúdo e footer), na permanente e na temporária: fica parado enquanto o conteúdo rola e não recebe toque. Para a capa borrada de um item, um degradê da marca. A camada é a parte `background` (`classNames.background`); o conteúdo dela ocupa a camada inteira (posicione dentro dela, como um `absolute` no topo). O rail não desenha fundo. @example <Drawer location="end" background={<div className="h-full bg-linear-to-b from-primary/30 to-transparent" />}>…</Drawer> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint). `"container"` (o padrão aqui) é a largura desta peça: o elemento ganha `@container`, e as variantes `@kit-md:` do conteúdo a consultam; `"screen"` faz o conteúdo seguir a tela, como fora dela. O `mobile` segue sempre a tela. O `hide` da própria peça segue o escopo de fora. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Avisa toda mudança de `open`: a feita pela drawer (botão, Esc, link) e, dentro do `AppShell`, a que vem do shell (o botão da `AppBar`, o `setEndOpen(true)` do app, a volta ao desktop que fecha a temporária). Um `open` controlado que muda não é avisado de volta. |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-mode` (`"temporary" | "permanent" | "rail"`): O modo em uso (`mode`, já resolvido por breakpoint).
  - `data-location` (`"start" | "end"`): O lado da tela (`location`).
  - `data-expanded`: Rail aberto: fixado ou com o ponteiro em cima.
  - `data-pinned`: Rail fixado aberto; o botão `railToggle` leva o mesmo atributo.
  - `data-backdrop` (`"screen" | "content" | "none"`): Temporária: o fundo em uso (`backdrop`).
  - `data-above-backdrop`: A `start` permanente ou rail do `AppShell`, acima do fundo de uma `end` temporária aberta com `backdrop="content"`.
- `classNames.background`
- `classNames.header`
- `classNames.content`
- `classNames.footer`
- `classNames.railToggle`
  - `data-pinned`: Rail fixado aberto; o botão `railToggle` leva o mesmo atributo.
- `classNames.close`
- `classNames.nav`
- `classNames.sectionLabel`
- `classNames.item`
- `classNames.submenu`
- `classNames.count`

Tipos do kit citados: [DrawerBackdrop](https://geminexus.github.io/Reactify/api/tipos/DrawerBackdrop.md), [DrawerClassNames](https://geminexus.github.io/Reactify/api/tipos/DrawerClassNames.md), [DrawerLocation](https://geminexus.github.io/Reactify/api/tipos/DrawerLocation.md), [DrawerMode](https://geminexus.github.io/Reactify/api/tipos/DrawerMode.md), [DrawerRenderState](https://geminexus.github.io/Reactify/api/tipos/DrawerRenderState.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

### NavList

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `nav` (obrigatória) | `NavConfig` | — | As seções e os itens (`NavConfig`). |
| `activeId` | `string` | — | `id` do item da página aberta; o grupo que o contém fica marcado. Sem ele, vale o item cujo `href` casa o `currentPath` do `KitProvider`. |
| `submenu` | `"flyout" \| "accordion"` | `"accordion"` | Como o grupo abre os filhos: menu ao lado (`flyout`) ou painel embaixo (`accordion`, o padrão). Sem a prop, vale o da chave `NavList` dos padrões. |
| `collapsed` | `boolean` | `false` | Rail recolhido: só os ícones. O rótulo vira o nome acessível do link (e dica no hover e no foco), com a contagem do `badge` (ou, sem ela, do `count`) quando passa de zero (`navItemWithCount`, `navItemTotal`), e o grupo abre sempre como flyout, com o rótulo dele no topo. |
| `label` | `string` | — | Nome acessível do `<nav>`. Sem ele, o `mainNavigation` das mensagens. |
| `className` | `string` | — | Classes extras da raiz (o `<nav>`); somam às do kit e às da parte `nav`. |
| `classNames` | `ClassNames<NavListPart, NavListClassState>` | — | Classes por parte (`navListParts`); somam às do kit. Cada parte aceita texto ou função do estado (`NavListClassState`): `{ item: ({ active }) => (active ? "text-primary" : undefined) }`. |
| `itemProps` | `NavItemPropsFn` | — | Props do elemento interativo de cada item (o link, o botão do grupo ou da ação, o item do flyout): pré-carregar a rota no hover, marcar para teste. Recebe o item e o estado (`active`, `disabled`, `level`). Ver `NavItemPropsFn`. @example itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })} |
| `activeIcon` | `boolean` | `true` | Troca o `icon` pelo `activeIcon` no item ativo (ver `NavItemIcons`). `false` mantém o ícone normal. Padrão: `true`; sem a prop, vale o da chave `NavList` dos padrões. @example <NavList nav={nav} activeIcon={false} /> |
| `itemRounded` | `KitRounded` | — | Raio dos itens (o fundo do ativo e do hover). Sem a prop, vale o da chave `NavList` dos padrões e, depois, `sm`. O flyout em portal segue o padrão. @example <NavList nav={nav} itemRounded="full" /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `classNames.nav`
- `classNames.sectionLabel`
- `classNames.item`
  - `data-active`: A página aberta, ou o grupo que a contém (o link também traz `aria-current`).
  - `data-disabled`: Item indisponível (`disabled`), focável e sem navegar.
- `classNames.submenu`
- `classNames.count`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md), [NavListClassState](https://geminexus.github.io/Reactify/api/tipos/NavListClassState.md), [NavListPart](https://geminexus.github.io/Reactify/api/tipos/NavListPart.md).

### NavItemLabel

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — |  |
| `badge` (obrigatória) | `number` | — |  |
| `count` | `number` | — |  |
| `className` | `string` | — |  |

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### NavIconBadge

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` (obrigatória) | `ReactNode` | — |  |
| `label` (obrigatória) | `string` | — | Sem `icon`, a inicial do texto do rótulo ocupa o lugar dele. |
| `badge` (obrigatória) | `number` | — |  |
| `count` | `number` | — |  |

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Peças

### NavList

A lista que a `Drawer` desenha, para pôr a mesma navegação noutro painel: seções com rótulo, grupos em acordeão ou flyout, contagem, item desabilitado com o motivo (focável, dito na dica e na descrição acessível), ação em qualquer nível (`onSelect`, `badge`, `disabled`), `itemProps` com eventos e `data-*` por item (preload) e o ativo pela rota. O `label` aceita `ReactNode`, com `textValue` para o nome acessível.

```tsx title="nav-list.tsx"
import { NavList, type NavConfig } from "@geminexus/reactify";
import { BoxesIcon, FileTextIcon, PackageIcon, TruckIcon, UsersIcon } from "lucide-react";

import { AppDeExemplo } from "./loja";

const navegacao: NavConfig = [
  {
    id: "vendas",
    label: "Vendas",
    items: [
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
      },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    id: "logistica",
    label: "Logística",
    items: [
      {
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: abre dentro do grupo, com um fio que liga os links a ele.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        href: "/estoque",
        disabled: "O inventário de dezembro está em andamento.",
      },
    ],
  },
];

function ListaDeNavegacao() {
  return (
    <AppDeExemplo inicial="/entregas/transportadoras/contratos">
      {() => (
        // A mesma navegação da Drawer, num painel próprio: o ativo sai do `currentPath`.
        <div className="w-64 rounded-lg border border-border bg-sidebar p-2">
          <NavList nav={navegacao} label="Navegação da loja" />
        </div>
      )}
    </AppDeExemplo>
  );
}
```

```tsx title="loja.tsx"
import {
  Button,
  Chip,
  KitProvider,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  BellIcon,
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        // Grupo: abre os filhos em acordeão (ou flyout, com `submenu`).
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        badge: 2,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        badge: 4,
        children: [
          { id: "posicao", label: "Posição do estoque", href: "/estoque" },
          { id: "movimentacoes", label: "Movimentações", href: "/estoque/movimentacoes" },
          {
            id: "inventario",
            label: "Inventário",
            badge: 4,
            children: [
              { id: "contagens", label: "Contagens abertas", href: "/estoque/inventario" },
              {
                id: "divergencias",
                label: "Divergências",
                href: "/estoque/inventario/divergencias",
                badge: 4,
              },
            ],
          },
        ],
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    // Sem ícone: no rail recolhido, cada loja aparece pela inicial.
    id: "lojas",
    label: "Lojas",
    items: [
      { id: "centro", label: "Centro", href: "/lojas/centro" },
      { id: "savassi", label: "Savassi", href: "/lojas/savassi" },
      { id: "pampulha", label: "Pampulha", href: "/lojas/pampulha" },
    ],
  },
];

/** A marca da loja; `compacta` deixa só o símbolo (o rail recolhido). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      {compacta ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
    </span>
  );
}

/** Quem está logado: as iniciais e, aberta, o nome e o cargo. */
export function Conta({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
      <span className={compacta ? "sr-only" : "flex min-w-0 flex-col"}>
        <span className="break-words text-ui text-foreground">Marina Alves</span>
        <span className="break-words text-meta text-muted-foreground">Gerente</span>
      </span>
    </span>
  );
}

/** As ações da barra do topo: os avisos e as iniciais de quem está logado. */
export function AcoesDaBarra() {
  return (
    <>
      <Button variant="text" size="icon" aria-label="Avisos">
        <BellIcon aria-hidden />
      </Button>
      <span
        role="img"
        aria-label="Marina Alves"
        className="flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
    </>
  );
}

/**
 * O app de exemplo: no app de verdade, o caminho e a navegação vêm do router;
 * aqui, um estado faz o papel dele e o `KitProvider` marca o item ativo pelo
 * `currentPath`.
 */
export function AppDeExemplo({
  inicial = "/pedidos",
  children,
}: {
  inicial?: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}

interface Linha {
  id: string;
  titulo: string;
  detalhe: string;
  valor?: string;
  status?: { texto: string; cor: "warning" | "progress" | "success" | "info" };
}

const telas: Record<string, { titulo: string; resumo: string; linhas: Linha[] }> = {
  "/inicio": {
    titulo: "Início",
    resumo: "Quarta, 9 de dezembro · loja Centro",
    linhas: [
      { id: "a", titulo: "Pedidos para aprovar", detalhe: "Desde ontem às 18h", valor: "3" },
      { id: "b", titulo: "Entregas na rua", detalhe: "4 rotas saíram às 8h30", valor: "17" },
      { id: "c", titulo: "Produtos abaixo do mínimo", detalhe: "Reposição sugerida", valor: "6" },
    ],
  },
  "/pedidos": {
    titulo: "Pedidos",
    resumo: "128 pedidos · 3 aguardando pagamento",
    linhas: [
      {
        id: "4821",
        titulo: "Mercado Bom Preço",
        detalhe: "#4821 · entrega 12/12",
        valor: "R$ 1.249,90",
        status: { texto: "Aguardando pagamento", cor: "warning" },
      },
      {
        id: "4820",
        titulo: "Padaria Trigo Fino",
        detalhe: "#4820 · entrega 11/12",
        valor: "R$ 386,00",
        status: { texto: "Em separação", cor: "progress" },
      },
      {
        id: "4819",
        titulo: "Café Serra Azul",
        detalhe: "#4819 · entrega 10/12",
        valor: "R$ 2.180,50",
        status: { texto: "Entregue", cor: "success" },
      },
      {
        id: "4818",
        titulo: "Empório Vila Rica",
        detalhe: "#4818 · entrega 10/12",
        valor: "R$ 714,20",
        status: { texto: "Entregue", cor: "success" },
      },
    ],
  },
  "/clientes": {
    titulo: "Clientes",
    resumo: "864 clientes · 12 novos no mês",
    linhas: [
      {
        id: "a",
        titulo: "Mercado Bom Preço Ltda.",
        detalhe: "Belo Horizonte",
        valor: "142 pedidos",
      },
      { id: "b", titulo: "Padaria Trigo Fino", detalhe: "Contagem", valor: "87 pedidos" },
      { id: "c", titulo: "Café Serra Azul", detalhe: "Nova Lima", valor: "63 pedidos" },
    ],
  },
  "/entregas": {
    titulo: "Entregas",
    resumo: "9 rotas hoje · 2 atrasadas",
    linhas: [
      {
        id: "a",
        titulo: "Rota Centro",
        detalhe: "5 paradas · saída 08:30",
        status: { texto: "Em rota", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Rota Savassi",
        detalhe: "4 paradas · saída 09:00",
        status: { texto: "Atrasada", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Rota Pampulha",
        detalhe: "6 paradas · saída 10:15",
        status: { texto: "Concluída", cor: "success" },
      },
    ],
  },
  "/estoque": {
    titulo: "Estoque",
    resumo: "412 produtos · 6 abaixo do mínimo",
    linhas: [
      {
        id: "a",
        titulo: "Café torrado em grãos 1 kg",
        detalhe: "CAF-1KG",
        valor: "18 un.",
        status: { texto: "Abaixo do mínimo", cor: "warning" },
      },
      { id: "b", titulo: "Açúcar cristal 5 kg", detalhe: "ACU-5KG", valor: "240 un." },
      { id: "c", titulo: "Farinha de trigo 1 kg", detalhe: "FAR-1KG", valor: "96 un." },
    ],
  },
  "/faturas": {
    titulo: "Faturas",
    resumo: "Dezembro · 2 vencem esta semana",
    linhas: [
      {
        id: "a",
        titulo: "Fatura 2026-118",
        detalhe: "Mercado Bom Preço · vence 12/12",
        valor: "R$ 4.380,00",
        status: { texto: "Em aberto", cor: "info" },
      },
      {
        id: "b",
        titulo: "Fatura 2026-117",
        detalhe: "Café Serra Azul · paga 05/12",
        valor: "R$ 2.180,50",
        status: { texto: "Paga", cor: "success" },
      },
    ],
  },
  "/entregas/transportadoras/contratos": {
    titulo: "Contratos",
    resumo: "3 transportadoras · 1 contrato vence em janeiro",
    linhas: [
      {
        id: "a",
        titulo: "Expresso Serrano",
        detalhe: "Capital e região metropolitana · até 30/06",
        status: { texto: "Vigente", cor: "success" },
      },
      {
        id: "b",
        titulo: "TransMinas Cargas",
        detalhe: "Interior · até 15/01",
        status: { texto: "Renovar", cor: "warning" },
      },
    ],
  },
  "/entregas/transportadoras/fretes": {
    titulo: "Tabela de frete",
    resumo: "Valores por faixa de peso · atualizada em 01/12",
    linhas: [
      { id: "a", titulo: "Até 5 kg", detalhe: "Capital", valor: "R$ 18,90" },
      { id: "b", titulo: "De 5 a 30 kg", detalhe: "Capital", valor: "R$ 34,50" },
      { id: "c", titulo: "Acima de 30 kg", detalhe: "Capital", valor: "R$ 1,40/kg" },
    ],
  },
  "/estoque/movimentacoes": {
    titulo: "Movimentações",
    resumo: "Hoje · 38 entradas e 112 saídas",
    linhas: [
      {
        id: "a",
        titulo: "Entrada · NF 88.412",
        detalhe: "Café torrado em grãos 1 kg",
        valor: "+60 un.",
      },
      { id: "b", titulo: "Saída · pedido #4821", detalhe: "Açúcar cristal 5 kg", valor: "−12 un." },
    ],
  },
  "/estoque/inventario": {
    titulo: "Contagens abertas",
    resumo: "2 contagens em andamento",
    linhas: [
      {
        id: "a",
        titulo: "Corredor A · secos",
        detalhe: "Iniciada às 7h · 84 de 120 itens",
        status: { texto: "Em contagem", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Câmara fria",
        detalhe: "Agendada para 16h",
        status: { texto: "Agendada", cor: "info" },
      },
    ],
  },
  "/estoque/inventario/divergencias": {
    titulo: "Divergências",
    resumo: "4 itens com diferença na última contagem",
    linhas: [
      {
        id: "a",
        titulo: "Farinha de trigo 1 kg",
        detalhe: "FAR-1KG · sistema 96, contado 90",
        valor: "−6 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Óleo de soja 900 ml",
        detalhe: "OLE-900 · sistema 40, contado 42",
        valor: "+2 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Açúcar cristal 5 kg",
        detalhe: "ACU-5KG · sistema 30, contado 27",
        valor: "−3 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "d",
        titulo: "Café torrado 1 kg",
        detalhe: "CAF-1KG · sistema 18, contado 19",
        valor: "+1 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
    ],
  },
  "/entregas/ocorrencias": {
    titulo: "Ocorrências",
    resumo: "2 abertas · última às 11h20",
    linhas: [
      {
        id: "a",
        titulo: "Cliente ausente",
        detalhe: "Rota Savassi · parada 3",
        status: { texto: "Reagendar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Volume avariado",
        detalhe: "Rota Centro · parada 5",
        status: { texto: "Em análise", cor: "info" },
      },
    ],
  },
  "/lojas/centro": {
    titulo: "Loja Centro",
    resumo: "Av. Afonso Pena, 1500 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "42" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 18.430,00" },
    ],
  },
  "/lojas/savassi": {
    titulo: "Loja Savassi",
    resumo: "Rua Pernambuco, 880 · aberta até 22h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "27" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 11.205,40" },
    ],
  },
  "/lojas/pampulha": {
    titulo: "Loja Pampulha",
    resumo: "Av. Otacílio Negrão de Lima, 3200 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "19" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 7.982,10" },
    ],
  },
};

/** A página aberta: o título, o resumo e as linhas da rota. */
export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho] ?? telas["/pedidos"];
  return (
    <Page title={tela.titulo} description={tela.resumo}>
      <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
        {tela.linhas.map((linha) => (
          <li key={linha.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            {/* `basis-44`: sem espaço, o selo e o valor descem para a linha de baixo. */}
            <span className="flex min-w-0 flex-1 basis-44 flex-col">
              <span className="break-words text-body text-foreground">{linha.titulo}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{linha.detalhe}</span>
            </span>
            {linha.status && (
              <Chip variant="tonal" color={linha.status.cor} density="compact">
                {linha.status.texto}
              </Chip>
            )}
            {linha.valor && <span className="text-body tabular-nums">{linha.valor}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
```

[API do NavList](https://geminexus.github.io/Reactify/api/NavList.md)

### NavItemLabel

O rótulo de um item próprio com a contagem: o número aparece, e o leitor de tela ouve o nome inteiro.

```tsx title="nav-item-label.tsx"
import { NavItemLabel, useKit } from "@geminexus/reactify";
import { ClipboardCheckIcon } from "lucide-react";

const aprovacoes = 4;

function RotuloComContagem() {
  const { messages } = useKit();
  return (
    <div className="flex flex-col items-center gap-3">
      {/* Um item próprio, fora da NavList: o número aparece, e o nome acessível o inclui. */}
      <button
        type="button"
        className="flex h-11 w-56 items-center gap-3 rounded-sm bg-sidebar-accent px-3 text-start text-ui font-semibold text-foreground focus-visible:focus-outline-inset"
      >
        <ClipboardCheckIcon aria-hidden className="size-4 shrink-0" />
        <NavItemLabel
          label="Aprovações"
          badge={aprovacoes}
          className="min-w-0 flex-1 break-words"
        />
        <span
          aria-hidden
          className="rounded-full bg-muted px-1.5 text-meta tabular-nums text-foreground"
        >
          {aprovacoes}
        </span>
      </button>
      <p className="m-0 text-meta text-muted-foreground">
        Nome acessível:{" "}
        <code className="font-mono">{messages.navItemWithCount("Aprovações", aprovacoes)}</code>
      </p>
    </div>
  );
}
```

[API do NavItemLabel](https://geminexus.github.io/Reactify/api/NavItemLabel.md)

### NavIconBadge

O ícone com o selo da contagem no canto, como no rail e na `BottomNav`. Sem ícone, a inicial do rótulo ocupa o lugar.

```tsx title="nav-icon-badge.tsx"
import { NavIconBadge } from "@geminexus/reactify";
import { PackageIcon, TruckIcon } from "lucide-react";

const itens = [
  { label: "Pedidos", icon: <PackageIcon aria-hidden />, badge: 3 },
  { label: "Entregas", icon: <TruckIcon aria-hidden />, badge: 12 },
  // Sem ícone: a inicial do rótulo ocupa o lugar dele.
  { label: "Centro", icon: undefined, badge: undefined },
];

function IconeComSelo() {
  return (
    <ul className="m-0 flex list-none flex-wrap justify-center gap-6 p-0">
      {itens.map((item) => (
        <li key={item.label} className="flex flex-col items-center gap-2">
          <span className="flex size-11 items-center justify-center rounded-sm bg-sidebar text-foreground">
            <NavIconBadge icon={item.icon} label={item.label} badge={item.badge} />
          </span>
          <span className="text-meta text-muted-foreground">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
```

[API do NavIconBadge](https://geminexus.github.io/Reactify/api/NavIconBadge.md)

## Guia

### Props

#### Modo por breakpoint

`mode` aceita um valor por breakpoint. Com `{ base: "temporary", md: "rail", xl: "permanent" }`, abaixo de 768px (`md`) a drawer é temporária e abre pelo menu; de 768px a 1279px é o rail, que expande no hover e no foco; a partir de 1280px (`xl`), fica aberta. Troque a largura do exemplo.

```tsx title="modo-por-breakpoint.tsx"
import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

function ModoPorBreakpoint() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar menuButton="always" actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              // Temporária no celular, rail no tablet e permanente a partir de 1280px.
              mode={{ base: "temporary", md: "rail", xl: "permanent" }}
              header={({ collapsed }) => <Marca compacta={collapsed} />}
              footer={({ collapsed }) => <Conta compacta={collapsed} />}
            />
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
```

```tsx title="loja.tsx"
import {
  Button,
  Chip,
  KitProvider,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  BellIcon,
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        // Grupo: abre os filhos em acordeão (ou flyout, com `submenu`).
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        badge: 2,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        badge: 4,
        children: [
          { id: "posicao", label: "Posição do estoque", href: "/estoque" },
          { id: "movimentacoes", label: "Movimentações", href: "/estoque/movimentacoes" },
          {
            id: "inventario",
            label: "Inventário",
            badge: 4,
            children: [
              { id: "contagens", label: "Contagens abertas", href: "/estoque/inventario" },
              {
                id: "divergencias",
                label: "Divergências",
                href: "/estoque/inventario/divergencias",
                badge: 4,
              },
            ],
          },
        ],
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    // Sem ícone: no rail recolhido, cada loja aparece pela inicial.
    id: "lojas",
    label: "Lojas",
    items: [
      { id: "centro", label: "Centro", href: "/lojas/centro" },
      { id: "savassi", label: "Savassi", href: "/lojas/savassi" },
      { id: "pampulha", label: "Pampulha", href: "/lojas/pampulha" },
    ],
  },
];

/** A marca da loja; `compacta` deixa só o símbolo (o rail recolhido). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      {compacta ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
    </span>
  );
}

/** Quem está logado: as iniciais e, aberta, o nome e o cargo. */
export function Conta({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
      <span className={compacta ? "sr-only" : "flex min-w-0 flex-col"}>
        <span className="break-words text-ui text-foreground">Marina Alves</span>
        <span className="break-words text-meta text-muted-foreground">Gerente</span>
      </span>
    </span>
  );
}

/** As ações da barra do topo: os avisos e as iniciais de quem está logado. */
export function AcoesDaBarra() {
  return (
    <>
      <Button variant="text" size="icon" aria-label="Avisos">
        <BellIcon aria-hidden />
      </Button>
      <span
        role="img"
        aria-label="Marina Alves"
        className="flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
    </>
  );
}

/**
 * O app de exemplo: no app de verdade, o caminho e a navegação vêm do router;
 * aqui, um estado faz o papel dele e o `KitProvider` marca o item ativo pelo
 * `currentPath`.
 */
export function AppDeExemplo({
  inicial = "/pedidos",
  children,
}: {
  inicial?: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}

interface Linha {
  id: string;
  titulo: string;
  detalhe: string;
  valor?: string;
  status?: { texto: string; cor: "warning" | "progress" | "success" | "info" };
}

const telas: Record<string, { titulo: string; resumo: string; linhas: Linha[] }> = {
  "/inicio": {
    titulo: "Início",
    resumo: "Quarta, 9 de dezembro · loja Centro",
    linhas: [
      { id: "a", titulo: "Pedidos para aprovar", detalhe: "Desde ontem às 18h", valor: "3" },
      { id: "b", titulo: "Entregas na rua", detalhe: "4 rotas saíram às 8h30", valor: "17" },
      { id: "c", titulo: "Produtos abaixo do mínimo", detalhe: "Reposição sugerida", valor: "6" },
    ],
  },
  "/pedidos": {
    titulo: "Pedidos",
    resumo: "128 pedidos · 3 aguardando pagamento",
    linhas: [
      {
        id: "4821",
        titulo: "Mercado Bom Preço",
        detalhe: "#4821 · entrega 12/12",
        valor: "R$ 1.249,90",
        status: { texto: "Aguardando pagamento", cor: "warning" },
      },
      {
        id: "4820",
        titulo: "Padaria Trigo Fino",
        detalhe: "#4820 · entrega 11/12",
        valor: "R$ 386,00",
        status: { texto: "Em separação", cor: "progress" },
      },
      {
        id: "4819",
        titulo: "Café Serra Azul",
        detalhe: "#4819 · entrega 10/12",
        valor: "R$ 2.180,50",
        status: { texto: "Entregue", cor: "success" },
      },
      {
        id: "4818",
        titulo: "Empório Vila Rica",
        detalhe: "#4818 · entrega 10/12",
        valor: "R$ 714,20",
        status: { texto: "Entregue", cor: "success" },
      },
    ],
  },
  "/clientes": {
    titulo: "Clientes",
    resumo: "864 clientes · 12 novos no mês",
    linhas: [
      {
        id: "a",
        titulo: "Mercado Bom Preço Ltda.",
        detalhe: "Belo Horizonte",
        valor: "142 pedidos",
      },
      { id: "b", titulo: "Padaria Trigo Fino", detalhe: "Contagem", valor: "87 pedidos" },
      { id: "c", titulo: "Café Serra Azul", detalhe: "Nova Lima", valor: "63 pedidos" },
    ],
  },
  "/entregas": {
    titulo: "Entregas",
    resumo: "9 rotas hoje · 2 atrasadas",
    linhas: [
      {
        id: "a",
        titulo: "Rota Centro",
        detalhe: "5 paradas · saída 08:30",
        status: { texto: "Em rota", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Rota Savassi",
        detalhe: "4 paradas · saída 09:00",
        status: { texto: "Atrasada", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Rota Pampulha",
        detalhe: "6 paradas · saída 10:15",
        status: { texto: "Concluída", cor: "success" },
      },
    ],
  },
  "/estoque": {
    titulo: "Estoque",
    resumo: "412 produtos · 6 abaixo do mínimo",
    linhas: [
      {
        id: "a",
        titulo: "Café torrado em grãos 1 kg",
        detalhe: "CAF-1KG",
        valor: "18 un.",
        status: { texto: "Abaixo do mínimo", cor: "warning" },
      },
      { id: "b", titulo: "Açúcar cristal 5 kg", detalhe: "ACU-5KG", valor: "240 un." },
      { id: "c", titulo: "Farinha de trigo 1 kg", detalhe: "FAR-1KG", valor: "96 un." },
    ],
  },
  "/faturas": {
    titulo: "Faturas",
    resumo: "Dezembro · 2 vencem esta semana",
    linhas: [
      {
        id: "a",
        titulo: "Fatura 2026-118",
        detalhe: "Mercado Bom Preço · vence 12/12",
        valor: "R$ 4.380,00",
        status: { texto: "Em aberto", cor: "info" },
      },
      {
        id: "b",
        titulo: "Fatura 2026-117",
        detalhe: "Café Serra Azul · paga 05/12",
        valor: "R$ 2.180,50",
        status: { texto: "Paga", cor: "success" },
      },
    ],
  },
  "/entregas/transportadoras/contratos": {
    titulo: "Contratos",
    resumo: "3 transportadoras · 1 contrato vence em janeiro",
    linhas: [
      {
        id: "a",
        titulo: "Expresso Serrano",
        detalhe: "Capital e região metropolitana · até 30/06",
        status: { texto: "Vigente", cor: "success" },
      },
      {
        id: "b",
        titulo: "TransMinas Cargas",
        detalhe: "Interior · até 15/01",
        status: { texto: "Renovar", cor: "warning" },
      },
    ],
  },
  "/entregas/transportadoras/fretes": {
    titulo: "Tabela de frete",
    resumo: "Valores por faixa de peso · atualizada em 01/12",
    linhas: [
      { id: "a", titulo: "Até 5 kg", detalhe: "Capital", valor: "R$ 18,90" },
      { id: "b", titulo: "De 5 a 30 kg", detalhe: "Capital", valor: "R$ 34,50" },
      { id: "c", titulo: "Acima de 30 kg", detalhe: "Capital", valor: "R$ 1,40/kg" },
    ],
  },
  "/estoque/movimentacoes": {
    titulo: "Movimentações",
    resumo: "Hoje · 38 entradas e 112 saídas",
    linhas: [
      {
        id: "a",
        titulo: "Entrada · NF 88.412",
        detalhe: "Café torrado em grãos 1 kg",
        valor: "+60 un.",
      },
      { id: "b", titulo: "Saída · pedido #4821", detalhe: "Açúcar cristal 5 kg", valor: "−12 un." },
    ],
  },
  "/estoque/inventario": {
    titulo: "Contagens abertas",
    resumo: "2 contagens em andamento",
    linhas: [
      {
        id: "a",
        titulo: "Corredor A · secos",
        detalhe: "Iniciada às 7h · 84 de 120 itens",
        status: { texto: "Em contagem", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Câmara fria",
        detalhe: "Agendada para 16h",
        status: { texto: "Agendada", cor: "info" },
      },
    ],
  },
  "/estoque/inventario/divergencias": {
    titulo: "Divergências",
    resumo: "4 itens com diferença na última contagem",
    linhas: [
      {
        id: "a",
        titulo: "Farinha de trigo 1 kg",
        detalhe: "FAR-1KG · sistema 96, contado 90",
        valor: "−6 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Óleo de soja 900 ml",
        detalhe: "OLE-900 · sistema 40, contado 42",
        valor: "+2 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Açúcar cristal 5 kg",
        detalhe: "ACU-5KG · sistema 30, contado 27",
        valor: "−3 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "d",
        titulo: "Café torrado 1 kg",
        detalhe: "CAF-1KG · sistema 18, contado 19",
        valor: "+1 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
    ],
  },
  "/entregas/ocorrencias": {
    titulo: "Ocorrências",
    resumo: "2 abertas · última às 11h20",
    linhas: [
      {
        id: "a",
        titulo: "Cliente ausente",
        detalhe: "Rota Savassi · parada 3",
        status: { texto: "Reagendar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Volume avariado",
        detalhe: "Rota Centro · parada 5",
        status: { texto: "Em análise", cor: "info" },
      },
    ],
  },
  "/lojas/centro": {
    titulo: "Loja Centro",
    resumo: "Av. Afonso Pena, 1500 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "42" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 18.430,00" },
    ],
  },
  "/lojas/savassi": {
    titulo: "Loja Savassi",
    resumo: "Rua Pernambuco, 880 · aberta até 22h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "27" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 11.205,40" },
    ],
  },
  "/lojas/pampulha": {
    titulo: "Loja Pampulha",
    resumo: "Av. Otacílio Negrão de Lima, 3200 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "19" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 7.982,10" },
    ],
  },
};

/** A página aberta: o título, o resumo e as linhas da rota. */
export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho] ?? telas["/pedidos"];
  return (
    <Page title={tela.titulo} description={tela.resumo}>
      <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
        {tela.linhas.map((linha) => (
          <li key={linha.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            {/* `basis-44`: sem espaço, o selo e o valor descem para a linha de baixo. */}
            <span className="flex min-w-0 flex-1 basis-44 flex-col">
              <span className="break-words text-body text-foreground">{linha.titulo}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{linha.detalhe}</span>
            </span>
            {linha.status && (
              <Chip variant="tonal" color={linha.status.cor} density="compact">
                {linha.status.texto}
              </Chip>
            )}
            {linha.valor && <span className="text-body tabular-nums">{linha.valor}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
```

#### Fundo da temporária

`backdrop` escolhe o fundo da temporária. `screen` (o padrão) escurece e desfoca a tela toda. `content` cobre só o conteúdo: o menu permanente (ou o rail) do `AppShell` fica nítido por cima e continua clicável, e o clique nele fecha a drawer, como um clique fora; o foco segue preso no painel. `none` não desenha fundo nem prende o foco. Vale também pelo `KitDefaults` (`Drawer.backdrop`).

```tsx title="fundo-so-no-conteudo.tsx"
import { AppBar, AppShell, Button, Drawer } from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

function FundoSoNoConteudo() {
  const [aberta, setAberta] = useState(false);
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            <AppBar
              actions={
                <>
                  <Button variant="tonal" onClick={() => setAberta(true)}>
                    Detalhes do pedido
                  </Button>
                  <AcoesDaBarra />
                </>
              }
            />
          }
          start={<Drawer header={<Marca />} footer={<Conta />} />}
          end={
            <Drawer
              location="end"
              mode="temporary"
              // O fundo cobre só o conteúdo: o menu da esquerda fica nítido e
              // clicável, e o clique nele fecha os detalhes.
              backdrop="content"
              open={aberta}
              onOpenChange={setAberta}
              label="Detalhes do pedido"
              header={<span className="text-title">Pedido 1042</span>}
            >
              <div className="flex flex-col gap-2 px-4 pb-6 text-body">
                <span>Cliente: Marina Alves</span>
                <span className="text-muted-foreground">3 itens · R$ 418,90</span>
              </div>
            </Drawer>
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
```

```tsx title="loja.tsx"
import {
  Button,
  Chip,
  KitProvider,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  BellIcon,
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        // Grupo: abre os filhos em acordeão (ou flyout, com `submenu`).
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        badge: 2,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        badge: 4,
        children: [
          { id: "posicao", label: "Posição do estoque", href: "/estoque" },
          { id: "movimentacoes", label: "Movimentações", href: "/estoque/movimentacoes" },
          {
            id: "inventario",
            label: "Inventário",
            badge: 4,
            children: [
              { id: "contagens", label: "Contagens abertas", href: "/estoque/inventario" },
              {
                id: "divergencias",
                label: "Divergências",
                href: "/estoque/inventario/divergencias",
                badge: 4,
              },
            ],
          },
        ],
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    // Sem ícone: no rail recolhido, cada loja aparece pela inicial.
    id: "lojas",
    label: "Lojas",
    items: [
      { id: "centro", label: "Centro", href: "/lojas/centro" },
      { id: "savassi", label: "Savassi", href: "/lojas/savassi" },
      { id: "pampulha", label: "Pampulha", href: "/lojas/pampulha" },
    ],
  },
];

/** A marca da loja; `compacta` deixa só o símbolo (o rail recolhido). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      {compacta ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
    </span>
  );
}

/** Quem está logado: as iniciais e, aberta, o nome e o cargo. */
export function Conta({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
      <span className={compacta ? "sr-only" : "flex min-w-0 flex-col"}>
        <span className="break-words text-ui text-foreground">Marina Alves</span>
        <span className="break-words text-meta text-muted-foreground">Gerente</span>
      </span>
    </span>
  );
}

/** As ações da barra do topo: os avisos e as iniciais de quem está logado. */
export function AcoesDaBarra() {
  return (
    <>
      <Button variant="text" size="icon" aria-label="Avisos">
        <BellIcon aria-hidden />
      </Button>
      <span
        role="img"
        aria-label="Marina Alves"
        className="flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
    </>
  );
}

/**
 * O app de exemplo: no app de verdade, o caminho e a navegação vêm do router;
 * aqui, um estado faz o papel dele e o `KitProvider` marca o item ativo pelo
 * `currentPath`.
 */
export function AppDeExemplo({
  inicial = "/pedidos",
  children,
}: {
  inicial?: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}

interface Linha {
  id: string;
  titulo: string;
  detalhe: string;
  valor?: string;
  status?: { texto: string; cor: "warning" | "progress" | "success" | "info" };
}

const telas: Record<string, { titulo: string; resumo: string; linhas: Linha[] }> = {
  "/inicio": {
    titulo: "Início",
    resumo: "Quarta, 9 de dezembro · loja Centro",
    linhas: [
      { id: "a", titulo: "Pedidos para aprovar", detalhe: "Desde ontem às 18h", valor: "3" },
      { id: "b", titulo: "Entregas na rua", detalhe: "4 rotas saíram às 8h30", valor: "17" },
      { id: "c", titulo: "Produtos abaixo do mínimo", detalhe: "Reposição sugerida", valor: "6" },
    ],
  },
  "/pedidos": {
    titulo: "Pedidos",
    resumo: "128 pedidos · 3 aguardando pagamento",
    linhas: [
      {
        id: "4821",
        titulo: "Mercado Bom Preço",
        detalhe: "#4821 · entrega 12/12",
        valor: "R$ 1.249,90",
        status: { texto: "Aguardando pagamento", cor: "warning" },
      },
      {
        id: "4820",
        titulo: "Padaria Trigo Fino",
        detalhe: "#4820 · entrega 11/12",
        valor: "R$ 386,00",
        status: { texto: "Em separação", cor: "progress" },
      },
      {
        id: "4819",
        titulo: "Café Serra Azul",
        detalhe: "#4819 · entrega 10/12",
        valor: "R$ 2.180,50",
        status: { texto: "Entregue", cor: "success" },
      },
      {
        id: "4818",
        titulo: "Empório Vila Rica",
        detalhe: "#4818 · entrega 10/12",
        valor: "R$ 714,20",
        status: { texto: "Entregue", cor: "success" },
      },
    ],
  },
  "/clientes": {
    titulo: "Clientes",
    resumo: "864 clientes · 12 novos no mês",
    linhas: [
      {
        id: "a",
        titulo: "Mercado Bom Preço Ltda.",
        detalhe: "Belo Horizonte",
        valor: "142 pedidos",
      },
      { id: "b", titulo: "Padaria Trigo Fino", detalhe: "Contagem", valor: "87 pedidos" },
      { id: "c", titulo: "Café Serra Azul", detalhe: "Nova Lima", valor: "63 pedidos" },
    ],
  },
  "/entregas": {
    titulo: "Entregas",
    resumo: "9 rotas hoje · 2 atrasadas",
    linhas: [
      {
        id: "a",
        titulo: "Rota Centro",
        detalhe: "5 paradas · saída 08:30",
        status: { texto: "Em rota", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Rota Savassi",
        detalhe: "4 paradas · saída 09:00",
        status: { texto: "Atrasada", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Rota Pampulha",
        detalhe: "6 paradas · saída 10:15",
        status: { texto: "Concluída", cor: "success" },
      },
    ],
  },
  "/estoque": {
    titulo: "Estoque",
    resumo: "412 produtos · 6 abaixo do mínimo",
    linhas: [
      {
        id: "a",
        titulo: "Café torrado em grãos 1 kg",
        detalhe: "CAF-1KG",
        valor: "18 un.",
        status: { texto: "Abaixo do mínimo", cor: "warning" },
      },
      { id: "b", titulo: "Açúcar cristal 5 kg", detalhe: "ACU-5KG", valor: "240 un." },
      { id: "c", titulo: "Farinha de trigo 1 kg", detalhe: "FAR-1KG", valor: "96 un." },
    ],
  },
  "/faturas": {
    titulo: "Faturas",
    resumo: "Dezembro · 2 vencem esta semana",
    linhas: [
      {
        id: "a",
        titulo: "Fatura 2026-118",
        detalhe: "Mercado Bom Preço · vence 12/12",
        valor: "R$ 4.380,00",
        status: { texto: "Em aberto", cor: "info" },
      },
      {
        id: "b",
        titulo: "Fatura 2026-117",
        detalhe: "Café Serra Azul · paga 05/12",
        valor: "R$ 2.180,50",
        status: { texto: "Paga", cor: "success" },
      },
    ],
  },
  "/entregas/transportadoras/contratos": {
    titulo: "Contratos",
    resumo: "3 transportadoras · 1 contrato vence em janeiro",
    linhas: [
      {
        id: "a",
        titulo: "Expresso Serrano",
        detalhe: "Capital e região metropolitana · até 30/06",
        status: { texto: "Vigente", cor: "success" },
      },
      {
        id: "b",
        titulo: "TransMinas Cargas",
        detalhe: "Interior · até 15/01",
        status: { texto: "Renovar", cor: "warning" },
      },
    ],
  },
  "/entregas/transportadoras/fretes": {
    titulo: "Tabela de frete",
    resumo: "Valores por faixa de peso · atualizada em 01/12",
    linhas: [
      { id: "a", titulo: "Até 5 kg", detalhe: "Capital", valor: "R$ 18,90" },
      { id: "b", titulo: "De 5 a 30 kg", detalhe: "Capital", valor: "R$ 34,50" },
      { id: "c", titulo: "Acima de 30 kg", detalhe: "Capital", valor: "R$ 1,40/kg" },
    ],
  },
  "/estoque/movimentacoes": {
    titulo: "Movimentações",
    resumo: "Hoje · 38 entradas e 112 saídas",
    linhas: [
      {
        id: "a",
        titulo: "Entrada · NF 88.412",
        detalhe: "Café torrado em grãos 1 kg",
        valor: "+60 un.",
      },
      { id: "b", titulo: "Saída · pedido #4821", detalhe: "Açúcar cristal 5 kg", valor: "−12 un." },
    ],
  },
  "/estoque/inventario": {
    titulo: "Contagens abertas",
    resumo: "2 contagens em andamento",
    linhas: [
      {
        id: "a",
        titulo: "Corredor A · secos",
        detalhe: "Iniciada às 7h · 84 de 120 itens",
        status: { texto: "Em contagem", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Câmara fria",
        detalhe: "Agendada para 16h",
        status: { texto: "Agendada", cor: "info" },
      },
    ],
  },
  "/estoque/inventario/divergencias": {
    titulo: "Divergências",
    resumo: "4 itens com diferença na última contagem",
    linhas: [
      {
        id: "a",
        titulo: "Farinha de trigo 1 kg",
        detalhe: "FAR-1KG · sistema 96, contado 90",
        valor: "−6 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Óleo de soja 900 ml",
        detalhe: "OLE-900 · sistema 40, contado 42",
        valor: "+2 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Açúcar cristal 5 kg",
        detalhe: "ACU-5KG · sistema 30, contado 27",
        valor: "−3 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "d",
        titulo: "Café torrado 1 kg",
        detalhe: "CAF-1KG · sistema 18, contado 19",
        valor: "+1 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
    ],
  },
  "/entregas/ocorrencias": {
    titulo: "Ocorrências",
    resumo: "2 abertas · última às 11h20",
    linhas: [
      {
        id: "a",
        titulo: "Cliente ausente",
        detalhe: "Rota Savassi · parada 3",
        status: { texto: "Reagendar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Volume avariado",
        detalhe: "Rota Centro · parada 5",
        status: { texto: "Em análise", cor: "info" },
      },
    ],
  },
  "/lojas/centro": {
    titulo: "Loja Centro",
    resumo: "Av. Afonso Pena, 1500 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "42" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 18.430,00" },
    ],
  },
  "/lojas/savassi": {
    titulo: "Loja Savassi",
    resumo: "Rua Pernambuco, 880 · aberta até 22h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "27" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 11.205,40" },
    ],
  },
  "/lojas/pampulha": {
    titulo: "Loja Pampulha",
    resumo: "Av. Otacílio Negrão de Lima, 3200 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "19" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 7.982,10" },
    ],
  },
};

/** A página aberta: o título, o resumo e as linhas da rota. */
export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho] ?? telas["/pedidos"];
  return (
    <Page title={tela.titulo} description={tela.resumo}>
      <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
        {tela.linhas.map((linha) => (
          <li key={linha.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            {/* `basis-44`: sem espaço, o selo e o valor descem para a linha de baixo. */}
            <span className="flex min-w-0 flex-1 basis-44 flex-col">
              <span className="break-words text-body text-foreground">{linha.titulo}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{linha.detalhe}</span>
            </span>
            {linha.status && (
              <Chip variant="tonal" color={linha.status.cor} density="compact">
                {linha.status.texto}
              </Chip>
            )}
            {linha.valor && <span className="text-body tabular-nums">{linha.valor}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
```

#### Fundo do painel

`background` desenha atrás do painel inteiro, do header ao fim, na permanente e na temporária: fica parado enquanto o conteúdo rola e não recebe toque. A camada é a parte `background`; posicione o conteúdo dentro dela (um degradê de altura toda, uma capa borrada no topo). O rail não desenha fundo.

```tsx title="fundo-do-painel.tsx"
import { AppShell, Drawer } from "@geminexus/reactify";

import { AppDeExemplo, Marca, Tela, navegacao } from "./loja";

function FundoDoPainel() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          start={<Drawer header={<Marca />} />}
          end={
            <Drawer
              location="end"
              label="Detalhes do pedido"
              header={<span className="text-title">Pedido 1042</span>}
              // Atrás do painel inteiro, parado enquanto o conteúdo rola.
              background={
                <div className="h-full bg-linear-to-b from-primary/35 via-primary/10 to-transparent" />
              }
            >
              <div className="flex flex-col gap-2 px-3 pb-6 text-body">
                <span>Cliente: Marina Alves</span>
                <span className="text-muted-foreground">3 itens · R$ 418,90</span>
              </div>
            </Drawer>
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
```

```tsx title="loja.tsx"
import {
  Button,
  Chip,
  KitProvider,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  BellIcon,
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        // Grupo: abre os filhos em acordeão (ou flyout, com `submenu`).
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        badge: 2,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        badge: 4,
        children: [
          { id: "posicao", label: "Posição do estoque", href: "/estoque" },
          { id: "movimentacoes", label: "Movimentações", href: "/estoque/movimentacoes" },
          {
            id: "inventario",
            label: "Inventário",
            badge: 4,
            children: [
              { id: "contagens", label: "Contagens abertas", href: "/estoque/inventario" },
              {
                id: "divergencias",
                label: "Divergências",
                href: "/estoque/inventario/divergencias",
                badge: 4,
              },
            ],
          },
        ],
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    // Sem ícone: no rail recolhido, cada loja aparece pela inicial.
    id: "lojas",
    label: "Lojas",
    items: [
      { id: "centro", label: "Centro", href: "/lojas/centro" },
      { id: "savassi", label: "Savassi", href: "/lojas/savassi" },
      { id: "pampulha", label: "Pampulha", href: "/lojas/pampulha" },
    ],
  },
];

/** A marca da loja; `compacta` deixa só o símbolo (o rail recolhido). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      {compacta ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
    </span>
  );
}

/** Quem está logado: as iniciais e, aberta, o nome e o cargo. */
export function Conta({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
      <span className={compacta ? "sr-only" : "flex min-w-0 flex-col"}>
        <span className="break-words text-ui text-foreground">Marina Alves</span>
        <span className="break-words text-meta text-muted-foreground">Gerente</span>
      </span>
    </span>
  );
}

/** As ações da barra do topo: os avisos e as iniciais de quem está logado. */
export function AcoesDaBarra() {
  return (
    <>
      <Button variant="text" size="icon" aria-label="Avisos">
        <BellIcon aria-hidden />
      </Button>
      <span
        role="img"
        aria-label="Marina Alves"
        className="flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
    </>
  );
}

/**
 * O app de exemplo: no app de verdade, o caminho e a navegação vêm do router;
 * aqui, um estado faz o papel dele e o `KitProvider` marca o item ativo pelo
 * `currentPath`.
 */
export function AppDeExemplo({
  inicial = "/pedidos",
  children,
}: {
  inicial?: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}

interface Linha {
  id: string;
  titulo: string;
  detalhe: string;
  valor?: string;
  status?: { texto: string; cor: "warning" | "progress" | "success" | "info" };
}

const telas: Record<string, { titulo: string; resumo: string; linhas: Linha[] }> = {
  "/inicio": {
    titulo: "Início",
    resumo: "Quarta, 9 de dezembro · loja Centro",
    linhas: [
      { id: "a", titulo: "Pedidos para aprovar", detalhe: "Desde ontem às 18h", valor: "3" },
      { id: "b", titulo: "Entregas na rua", detalhe: "4 rotas saíram às 8h30", valor: "17" },
      { id: "c", titulo: "Produtos abaixo do mínimo", detalhe: "Reposição sugerida", valor: "6" },
    ],
  },
  "/pedidos": {
    titulo: "Pedidos",
    resumo: "128 pedidos · 3 aguardando pagamento",
    linhas: [
      {
        id: "4821",
        titulo: "Mercado Bom Preço",
        detalhe: "#4821 · entrega 12/12",
        valor: "R$ 1.249,90",
        status: { texto: "Aguardando pagamento", cor: "warning" },
      },
      {
        id: "4820",
        titulo: "Padaria Trigo Fino",
        detalhe: "#4820 · entrega 11/12",
        valor: "R$ 386,00",
        status: { texto: "Em separação", cor: "progress" },
      },
      {
        id: "4819",
        titulo: "Café Serra Azul",
        detalhe: "#4819 · entrega 10/12",
        valor: "R$ 2.180,50",
        status: { texto: "Entregue", cor: "success" },
      },
      {
        id: "4818",
        titulo: "Empório Vila Rica",
        detalhe: "#4818 · entrega 10/12",
        valor: "R$ 714,20",
        status: { texto: "Entregue", cor: "success" },
      },
    ],
  },
  "/clientes": {
    titulo: "Clientes",
    resumo: "864 clientes · 12 novos no mês",
    linhas: [
      {
        id: "a",
        titulo: "Mercado Bom Preço Ltda.",
        detalhe: "Belo Horizonte",
        valor: "142 pedidos",
      },
      { id: "b", titulo: "Padaria Trigo Fino", detalhe: "Contagem", valor: "87 pedidos" },
      { id: "c", titulo: "Café Serra Azul", detalhe: "Nova Lima", valor: "63 pedidos" },
    ],
  },
  "/entregas": {
    titulo: "Entregas",
    resumo: "9 rotas hoje · 2 atrasadas",
    linhas: [
      {
        id: "a",
        titulo: "Rota Centro",
        detalhe: "5 paradas · saída 08:30",
        status: { texto: "Em rota", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Rota Savassi",
        detalhe: "4 paradas · saída 09:00",
        status: { texto: "Atrasada", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Rota Pampulha",
        detalhe: "6 paradas · saída 10:15",
        status: { texto: "Concluída", cor: "success" },
      },
    ],
  },
  "/estoque": {
    titulo: "Estoque",
    resumo: "412 produtos · 6 abaixo do mínimo",
    linhas: [
      {
        id: "a",
        titulo: "Café torrado em grãos 1 kg",
        detalhe: "CAF-1KG",
        valor: "18 un.",
        status: { texto: "Abaixo do mínimo", cor: "warning" },
      },
      { id: "b", titulo: "Açúcar cristal 5 kg", detalhe: "ACU-5KG", valor: "240 un." },
      { id: "c", titulo: "Farinha de trigo 1 kg", detalhe: "FAR-1KG", valor: "96 un." },
    ],
  },
  "/faturas": {
    titulo: "Faturas",
    resumo: "Dezembro · 2 vencem esta semana",
    linhas: [
      {
        id: "a",
        titulo: "Fatura 2026-118",
        detalhe: "Mercado Bom Preço · vence 12/12",
        valor: "R$ 4.380,00",
        status: { texto: "Em aberto", cor: "info" },
      },
      {
        id: "b",
        titulo: "Fatura 2026-117",
        detalhe: "Café Serra Azul · paga 05/12",
        valor: "R$ 2.180,50",
        status: { texto: "Paga", cor: "success" },
      },
    ],
  },
  "/entregas/transportadoras/contratos": {
    titulo: "Contratos",
    resumo: "3 transportadoras · 1 contrato vence em janeiro",
    linhas: [
      {
        id: "a",
        titulo: "Expresso Serrano",
        detalhe: "Capital e região metropolitana · até 30/06",
        status: { texto: "Vigente", cor: "success" },
      },
      {
        id: "b",
        titulo: "TransMinas Cargas",
        detalhe: "Interior · até 15/01",
        status: { texto: "Renovar", cor: "warning" },
      },
    ],
  },
  "/entregas/transportadoras/fretes": {
    titulo: "Tabela de frete",
    resumo: "Valores por faixa de peso · atualizada em 01/12",
    linhas: [
      { id: "a", titulo: "Até 5 kg", detalhe: "Capital", valor: "R$ 18,90" },
      { id: "b", titulo: "De 5 a 30 kg", detalhe: "Capital", valor: "R$ 34,50" },
      { id: "c", titulo: "Acima de 30 kg", detalhe: "Capital", valor: "R$ 1,40/kg" },
    ],
  },
  "/estoque/movimentacoes": {
    titulo: "Movimentações",
    resumo: "Hoje · 38 entradas e 112 saídas",
    linhas: [
      {
        id: "a",
        titulo: "Entrada · NF 88.412",
        detalhe: "Café torrado em grãos 1 kg",
        valor: "+60 un.",
      },
      { id: "b", titulo: "Saída · pedido #4821", detalhe: "Açúcar cristal 5 kg", valor: "−12 un." },
    ],
  },
  "/estoque/inventario": {
    titulo: "Contagens abertas",
    resumo: "2 contagens em andamento",
    linhas: [
      {
        id: "a",
        titulo: "Corredor A · secos",
        detalhe: "Iniciada às 7h · 84 de 120 itens",
        status: { texto: "Em contagem", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Câmara fria",
        detalhe: "Agendada para 16h",
        status: { texto: "Agendada", cor: "info" },
      },
    ],
  },
  "/estoque/inventario/divergencias": {
    titulo: "Divergências",
    resumo: "4 itens com diferença na última contagem",
    linhas: [
      {
        id: "a",
        titulo: "Farinha de trigo 1 kg",
        detalhe: "FAR-1KG · sistema 96, contado 90",
        valor: "−6 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Óleo de soja 900 ml",
        detalhe: "OLE-900 · sistema 40, contado 42",
        valor: "+2 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Açúcar cristal 5 kg",
        detalhe: "ACU-5KG · sistema 30, contado 27",
        valor: "−3 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "d",
        titulo: "Café torrado 1 kg",
        detalhe: "CAF-1KG · sistema 18, contado 19",
        valor: "+1 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
    ],
  },
  "/entregas/ocorrencias": {
    titulo: "Ocorrências",
    resumo: "2 abertas · última às 11h20",
    linhas: [
      {
        id: "a",
        titulo: "Cliente ausente",
        detalhe: "Rota Savassi · parada 3",
        status: { texto: "Reagendar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Volume avariado",
        detalhe: "Rota Centro · parada 5",
        status: { texto: "Em análise", cor: "info" },
      },
    ],
  },
  "/lojas/centro": {
    titulo: "Loja Centro",
    resumo: "Av. Afonso Pena, 1500 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "42" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 18.430,00" },
    ],
  },
  "/lojas/savassi": {
    titulo: "Loja Savassi",
    resumo: "Rua Pernambuco, 880 · aberta até 22h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "27" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 11.205,40" },
    ],
  },
  "/lojas/pampulha": {
    titulo: "Loja Pampulha",
    resumo: "Av. Otacílio Negrão de Lima, 3200 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "19" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 7.982,10" },
    ],
  },
};

/** A página aberta: o título, o resumo e as linhas da rota. */
export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho] ?? telas["/pedidos"];
  return (
    <Page title={tela.titulo} description={tela.resumo}>
      <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
        {tela.linhas.map((linha) => (
          <li key={linha.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            {/* `basis-44`: sem espaço, o selo e o valor descem para a linha de baixo. */}
            <span className="flex min-w-0 flex-1 basis-44 flex-col">
              <span className="break-words text-body text-foreground">{linha.titulo}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{linha.detalhe}</span>
            </span>
            {linha.status && (
              <Chip variant="tonal" color={linha.status.cor} density="compact">
                {linha.status.texto}
              </Chip>
            )}
            {linha.valor && <span className="text-body tabular-nums">{linha.valor}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
```

#### Rail com marca e iniciais

`header` e `footer` recebem `{ collapsed }`: recolhido, a marca vira o símbolo e o pé mostra só as iniciais. O item sem ícone (as lojas) mostra a inicial do rótulo. Passe o mouse ou o foco para expandir.

```tsx title="rail-com-marca.tsx"
import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

function RailComMarca() {
  return (
    <AppDeExemplo inicial="/clientes">
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              mode="rail"
              // Recolhido, a marca vira o símbolo e o pé mostra só as iniciais.
              header={({ collapsed }) => <Marca compacta={collapsed} />}
              footer={({ collapsed }) => <Conta compacta={collapsed} />}
            />
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
```

```tsx title="loja.tsx"
import {
  Button,
  Chip,
  KitProvider,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  BellIcon,
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        // Grupo: abre os filhos em acordeão (ou flyout, com `submenu`).
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        badge: 2,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        badge: 4,
        children: [
          { id: "posicao", label: "Posição do estoque", href: "/estoque" },
          { id: "movimentacoes", label: "Movimentações", href: "/estoque/movimentacoes" },
          {
            id: "inventario",
            label: "Inventário",
            badge: 4,
            children: [
              { id: "contagens", label: "Contagens abertas", href: "/estoque/inventario" },
              {
                id: "divergencias",
                label: "Divergências",
                href: "/estoque/inventario/divergencias",
                badge: 4,
              },
            ],
          },
        ],
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    // Sem ícone: no rail recolhido, cada loja aparece pela inicial.
    id: "lojas",
    label: "Lojas",
    items: [
      { id: "centro", label: "Centro", href: "/lojas/centro" },
      { id: "savassi", label: "Savassi", href: "/lojas/savassi" },
      { id: "pampulha", label: "Pampulha", href: "/lojas/pampulha" },
    ],
  },
];

/** A marca da loja; `compacta` deixa só o símbolo (o rail recolhido). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      {compacta ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
    </span>
  );
}

/** Quem está logado: as iniciais e, aberta, o nome e o cargo. */
export function Conta({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
      <span className={compacta ? "sr-only" : "flex min-w-0 flex-col"}>
        <span className="break-words text-ui text-foreground">Marina Alves</span>
        <span className="break-words text-meta text-muted-foreground">Gerente</span>
      </span>
    </span>
  );
}

/** As ações da barra do topo: os avisos e as iniciais de quem está logado. */
export function AcoesDaBarra() {
  return (
    <>
      <Button variant="text" size="icon" aria-label="Avisos">
        <BellIcon aria-hidden />
      </Button>
      <span
        role="img"
        aria-label="Marina Alves"
        className="flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
    </>
  );
}

/**
 * O app de exemplo: no app de verdade, o caminho e a navegação vêm do router;
 * aqui, um estado faz o papel dele e o `KitProvider` marca o item ativo pelo
 * `currentPath`.
 */
export function AppDeExemplo({
  inicial = "/pedidos",
  children,
}: {
  inicial?: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}

interface Linha {
  id: string;
  titulo: string;
  detalhe: string;
  valor?: string;
  status?: { texto: string; cor: "warning" | "progress" | "success" | "info" };
}

const telas: Record<string, { titulo: string; resumo: string; linhas: Linha[] }> = {
  "/inicio": {
    titulo: "Início",
    resumo: "Quarta, 9 de dezembro · loja Centro",
    linhas: [
      { id: "a", titulo: "Pedidos para aprovar", detalhe: "Desde ontem às 18h", valor: "3" },
      { id: "b", titulo: "Entregas na rua", detalhe: "4 rotas saíram às 8h30", valor: "17" },
      { id: "c", titulo: "Produtos abaixo do mínimo", detalhe: "Reposição sugerida", valor: "6" },
    ],
  },
  "/pedidos": {
    titulo: "Pedidos",
    resumo: "128 pedidos · 3 aguardando pagamento",
    linhas: [
      {
        id: "4821",
        titulo: "Mercado Bom Preço",
        detalhe: "#4821 · entrega 12/12",
        valor: "R$ 1.249,90",
        status: { texto: "Aguardando pagamento", cor: "warning" },
      },
      {
        id: "4820",
        titulo: "Padaria Trigo Fino",
        detalhe: "#4820 · entrega 11/12",
        valor: "R$ 386,00",
        status: { texto: "Em separação", cor: "progress" },
      },
      {
        id: "4819",
        titulo: "Café Serra Azul",
        detalhe: "#4819 · entrega 10/12",
        valor: "R$ 2.180,50",
        status: { texto: "Entregue", cor: "success" },
      },
      {
        id: "4818",
        titulo: "Empório Vila Rica",
        detalhe: "#4818 · entrega 10/12",
        valor: "R$ 714,20",
        status: { texto: "Entregue", cor: "success" },
      },
    ],
  },
  "/clientes": {
    titulo: "Clientes",
    resumo: "864 clientes · 12 novos no mês",
    linhas: [
      {
        id: "a",
        titulo: "Mercado Bom Preço Ltda.",
        detalhe: "Belo Horizonte",
        valor: "142 pedidos",
      },
      { id: "b", titulo: "Padaria Trigo Fino", detalhe: "Contagem", valor: "87 pedidos" },
      { id: "c", titulo: "Café Serra Azul", detalhe: "Nova Lima", valor: "63 pedidos" },
    ],
  },
  "/entregas": {
    titulo: "Entregas",
    resumo: "9 rotas hoje · 2 atrasadas",
    linhas: [
      {
        id: "a",
        titulo: "Rota Centro",
        detalhe: "5 paradas · saída 08:30",
        status: { texto: "Em rota", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Rota Savassi",
        detalhe: "4 paradas · saída 09:00",
        status: { texto: "Atrasada", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Rota Pampulha",
        detalhe: "6 paradas · saída 10:15",
        status: { texto: "Concluída", cor: "success" },
      },
    ],
  },
  "/estoque": {
    titulo: "Estoque",
    resumo: "412 produtos · 6 abaixo do mínimo",
    linhas: [
      {
        id: "a",
        titulo: "Café torrado em grãos 1 kg",
        detalhe: "CAF-1KG",
        valor: "18 un.",
        status: { texto: "Abaixo do mínimo", cor: "warning" },
      },
      { id: "b", titulo: "Açúcar cristal 5 kg", detalhe: "ACU-5KG", valor: "240 un." },
      { id: "c", titulo: "Farinha de trigo 1 kg", detalhe: "FAR-1KG", valor: "96 un." },
    ],
  },
  "/faturas": {
    titulo: "Faturas",
    resumo: "Dezembro · 2 vencem esta semana",
    linhas: [
      {
        id: "a",
        titulo: "Fatura 2026-118",
        detalhe: "Mercado Bom Preço · vence 12/12",
        valor: "R$ 4.380,00",
        status: { texto: "Em aberto", cor: "info" },
      },
      {
        id: "b",
        titulo: "Fatura 2026-117",
        detalhe: "Café Serra Azul · paga 05/12",
        valor: "R$ 2.180,50",
        status: { texto: "Paga", cor: "success" },
      },
    ],
  },
  "/entregas/transportadoras/contratos": {
    titulo: "Contratos",
    resumo: "3 transportadoras · 1 contrato vence em janeiro",
    linhas: [
      {
        id: "a",
        titulo: "Expresso Serrano",
        detalhe: "Capital e região metropolitana · até 30/06",
        status: { texto: "Vigente", cor: "success" },
      },
      {
        id: "b",
        titulo: "TransMinas Cargas",
        detalhe: "Interior · até 15/01",
        status: { texto: "Renovar", cor: "warning" },
      },
    ],
  },
  "/entregas/transportadoras/fretes": {
    titulo: "Tabela de frete",
    resumo: "Valores por faixa de peso · atualizada em 01/12",
    linhas: [
      { id: "a", titulo: "Até 5 kg", detalhe: "Capital", valor: "R$ 18,90" },
      { id: "b", titulo: "De 5 a 30 kg", detalhe: "Capital", valor: "R$ 34,50" },
      { id: "c", titulo: "Acima de 30 kg", detalhe: "Capital", valor: "R$ 1,40/kg" },
    ],
  },
  "/estoque/movimentacoes": {
    titulo: "Movimentações",
    resumo: "Hoje · 38 entradas e 112 saídas",
    linhas: [
      {
        id: "a",
        titulo: "Entrada · NF 88.412",
        detalhe: "Café torrado em grãos 1 kg",
        valor: "+60 un.",
      },
      { id: "b", titulo: "Saída · pedido #4821", detalhe: "Açúcar cristal 5 kg", valor: "−12 un." },
    ],
  },
  "/estoque/inventario": {
    titulo: "Contagens abertas",
    resumo: "2 contagens em andamento",
    linhas: [
      {
        id: "a",
        titulo: "Corredor A · secos",
        detalhe: "Iniciada às 7h · 84 de 120 itens",
        status: { texto: "Em contagem", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Câmara fria",
        detalhe: "Agendada para 16h",
        status: { texto: "Agendada", cor: "info" },
      },
    ],
  },
  "/estoque/inventario/divergencias": {
    titulo: "Divergências",
    resumo: "4 itens com diferença na última contagem",
    linhas: [
      {
        id: "a",
        titulo: "Farinha de trigo 1 kg",
        detalhe: "FAR-1KG · sistema 96, contado 90",
        valor: "−6 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Óleo de soja 900 ml",
        detalhe: "OLE-900 · sistema 40, contado 42",
        valor: "+2 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Açúcar cristal 5 kg",
        detalhe: "ACU-5KG · sistema 30, contado 27",
        valor: "−3 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "d",
        titulo: "Café torrado 1 kg",
        detalhe: "CAF-1KG · sistema 18, contado 19",
        valor: "+1 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
    ],
  },
  "/entregas/ocorrencias": {
    titulo: "Ocorrências",
    resumo: "2 abertas · última às 11h20",
    linhas: [
      {
        id: "a",
        titulo: "Cliente ausente",
        detalhe: "Rota Savassi · parada 3",
        status: { texto: "Reagendar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Volume avariado",
        detalhe: "Rota Centro · parada 5",
        status: { texto: "Em análise", cor: "info" },
      },
    ],
  },
  "/lojas/centro": {
    titulo: "Loja Centro",
    resumo: "Av. Afonso Pena, 1500 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "42" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 18.430,00" },
    ],
  },
  "/lojas/savassi": {
    titulo: "Loja Savassi",
    resumo: "Rua Pernambuco, 880 · aberta até 22h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "27" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 11.205,40" },
    ],
  },
  "/lojas/pampulha": {
    titulo: "Loja Pampulha",
    resumo: "Av. Otacílio Negrão de Lima, 3200 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "19" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 7.982,10" },
    ],
  },
};

/** A página aberta: o título, o resumo e as linhas da rota. */
export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho] ?? telas["/pedidos"];
  return (
    <Page title={tela.titulo} description={tela.resumo}>
      <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
        {tela.linhas.map((linha) => (
          <li key={linha.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            {/* `basis-44`: sem espaço, o selo e o valor descem para a linha de baixo. */}
            <span className="flex min-w-0 flex-1 basis-44 flex-col">
              <span className="break-words text-body text-foreground">{linha.titulo}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{linha.detalhe}</span>
            </span>
            {linha.status && (
              <Chip variant="tonal" color={linha.status.cor} density="compact">
                {linha.status.texto}
              </Chip>
            )}
            {linha.valor && <span className="text-body tabular-nums">{linha.valor}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
```

#### Submenus em três níveis

Um grupo aceita, entre os filhos, outro grupo de links (`NavChildGroup`): o terceiro nível. Com `submenu="flyout"`, ele abre outro menu ao lado; no acordeão, abre embaixo. O caminho até a página aberta fica marcado nos dois. No rail, o ponteiro no submenu mantém o painel aberto, e sair dos dois o recolhe.

```tsx title="rail-com-flyout.tsx"
import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

function RailComFlyout() {
  return (
    <AppDeExemplo inicial="/estoque/inventario/divergencias">
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar actions={<AcoesDaBarra />} />}
          start={
            <Drawer
              mode="rail"
              // O grupo abre ao lado; o grupo de dentro (Inventário, Transportadoras)
              // abre outro submenu, pela seta para a direita ou pelo hover.
              submenu="flyout"
              header={({ collapsed }) => <Marca compacta={collapsed} />}
              footer={({ collapsed }) => <Conta compacta={collapsed} />}
            />
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
```

```tsx title="loja.tsx"
import {
  Button,
  Chip,
  KitProvider,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  BellIcon,
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        // Grupo: abre os filhos em acordeão (ou flyout, com `submenu`).
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        badge: 2,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        badge: 4,
        children: [
          { id: "posicao", label: "Posição do estoque", href: "/estoque" },
          { id: "movimentacoes", label: "Movimentações", href: "/estoque/movimentacoes" },
          {
            id: "inventario",
            label: "Inventário",
            badge: 4,
            children: [
              { id: "contagens", label: "Contagens abertas", href: "/estoque/inventario" },
              {
                id: "divergencias",
                label: "Divergências",
                href: "/estoque/inventario/divergencias",
                badge: 4,
              },
            ],
          },
        ],
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    // Sem ícone: no rail recolhido, cada loja aparece pela inicial.
    id: "lojas",
    label: "Lojas",
    items: [
      { id: "centro", label: "Centro", href: "/lojas/centro" },
      { id: "savassi", label: "Savassi", href: "/lojas/savassi" },
      { id: "pampulha", label: "Pampulha", href: "/lojas/pampulha" },
    ],
  },
];

/** A marca da loja; `compacta` deixa só o símbolo (o rail recolhido). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      {compacta ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
    </span>
  );
}

/** Quem está logado: as iniciais e, aberta, o nome e o cargo. */
export function Conta({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
      <span className={compacta ? "sr-only" : "flex min-w-0 flex-col"}>
        <span className="break-words text-ui text-foreground">Marina Alves</span>
        <span className="break-words text-meta text-muted-foreground">Gerente</span>
      </span>
    </span>
  );
}

/** As ações da barra do topo: os avisos e as iniciais de quem está logado. */
export function AcoesDaBarra() {
  return (
    <>
      <Button variant="text" size="icon" aria-label="Avisos">
        <BellIcon aria-hidden />
      </Button>
      <span
        role="img"
        aria-label="Marina Alves"
        className="flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
    </>
  );
}

/**
 * O app de exemplo: no app de verdade, o caminho e a navegação vêm do router;
 * aqui, um estado faz o papel dele e o `KitProvider` marca o item ativo pelo
 * `currentPath`.
 */
export function AppDeExemplo({
  inicial = "/pedidos",
  children,
}: {
  inicial?: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}

interface Linha {
  id: string;
  titulo: string;
  detalhe: string;
  valor?: string;
  status?: { texto: string; cor: "warning" | "progress" | "success" | "info" };
}

const telas: Record<string, { titulo: string; resumo: string; linhas: Linha[] }> = {
  "/inicio": {
    titulo: "Início",
    resumo: "Quarta, 9 de dezembro · loja Centro",
    linhas: [
      { id: "a", titulo: "Pedidos para aprovar", detalhe: "Desde ontem às 18h", valor: "3" },
      { id: "b", titulo: "Entregas na rua", detalhe: "4 rotas saíram às 8h30", valor: "17" },
      { id: "c", titulo: "Produtos abaixo do mínimo", detalhe: "Reposição sugerida", valor: "6" },
    ],
  },
  "/pedidos": {
    titulo: "Pedidos",
    resumo: "128 pedidos · 3 aguardando pagamento",
    linhas: [
      {
        id: "4821",
        titulo: "Mercado Bom Preço",
        detalhe: "#4821 · entrega 12/12",
        valor: "R$ 1.249,90",
        status: { texto: "Aguardando pagamento", cor: "warning" },
      },
      {
        id: "4820",
        titulo: "Padaria Trigo Fino",
        detalhe: "#4820 · entrega 11/12",
        valor: "R$ 386,00",
        status: { texto: "Em separação", cor: "progress" },
      },
      {
        id: "4819",
        titulo: "Café Serra Azul",
        detalhe: "#4819 · entrega 10/12",
        valor: "R$ 2.180,50",
        status: { texto: "Entregue", cor: "success" },
      },
      {
        id: "4818",
        titulo: "Empório Vila Rica",
        detalhe: "#4818 · entrega 10/12",
        valor: "R$ 714,20",
        status: { texto: "Entregue", cor: "success" },
      },
    ],
  },
  "/clientes": {
    titulo: "Clientes",
    resumo: "864 clientes · 12 novos no mês",
    linhas: [
      {
        id: "a",
        titulo: "Mercado Bom Preço Ltda.",
        detalhe: "Belo Horizonte",
        valor: "142 pedidos",
      },
      { id: "b", titulo: "Padaria Trigo Fino", detalhe: "Contagem", valor: "87 pedidos" },
      { id: "c", titulo: "Café Serra Azul", detalhe: "Nova Lima", valor: "63 pedidos" },
    ],
  },
  "/entregas": {
    titulo: "Entregas",
    resumo: "9 rotas hoje · 2 atrasadas",
    linhas: [
      {
        id: "a",
        titulo: "Rota Centro",
        detalhe: "5 paradas · saída 08:30",
        status: { texto: "Em rota", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Rota Savassi",
        detalhe: "4 paradas · saída 09:00",
        status: { texto: "Atrasada", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Rota Pampulha",
        detalhe: "6 paradas · saída 10:15",
        status: { texto: "Concluída", cor: "success" },
      },
    ],
  },
  "/estoque": {
    titulo: "Estoque",
    resumo: "412 produtos · 6 abaixo do mínimo",
    linhas: [
      {
        id: "a",
        titulo: "Café torrado em grãos 1 kg",
        detalhe: "CAF-1KG",
        valor: "18 un.",
        status: { texto: "Abaixo do mínimo", cor: "warning" },
      },
      { id: "b", titulo: "Açúcar cristal 5 kg", detalhe: "ACU-5KG", valor: "240 un." },
      { id: "c", titulo: "Farinha de trigo 1 kg", detalhe: "FAR-1KG", valor: "96 un." },
    ],
  },
  "/faturas": {
    titulo: "Faturas",
    resumo: "Dezembro · 2 vencem esta semana",
    linhas: [
      {
        id: "a",
        titulo: "Fatura 2026-118",
        detalhe: "Mercado Bom Preço · vence 12/12",
        valor: "R$ 4.380,00",
        status: { texto: "Em aberto", cor: "info" },
      },
      {
        id: "b",
        titulo: "Fatura 2026-117",
        detalhe: "Café Serra Azul · paga 05/12",
        valor: "R$ 2.180,50",
        status: { texto: "Paga", cor: "success" },
      },
    ],
  },
  "/entregas/transportadoras/contratos": {
    titulo: "Contratos",
    resumo: "3 transportadoras · 1 contrato vence em janeiro",
    linhas: [
      {
        id: "a",
        titulo: "Expresso Serrano",
        detalhe: "Capital e região metropolitana · até 30/06",
        status: { texto: "Vigente", cor: "success" },
      },
      {
        id: "b",
        titulo: "TransMinas Cargas",
        detalhe: "Interior · até 15/01",
        status: { texto: "Renovar", cor: "warning" },
      },
    ],
  },
  "/entregas/transportadoras/fretes": {
    titulo: "Tabela de frete",
    resumo: "Valores por faixa de peso · atualizada em 01/12",
    linhas: [
      { id: "a", titulo: "Até 5 kg", detalhe: "Capital", valor: "R$ 18,90" },
      { id: "b", titulo: "De 5 a 30 kg", detalhe: "Capital", valor: "R$ 34,50" },
      { id: "c", titulo: "Acima de 30 kg", detalhe: "Capital", valor: "R$ 1,40/kg" },
    ],
  },
  "/estoque/movimentacoes": {
    titulo: "Movimentações",
    resumo: "Hoje · 38 entradas e 112 saídas",
    linhas: [
      {
        id: "a",
        titulo: "Entrada · NF 88.412",
        detalhe: "Café torrado em grãos 1 kg",
        valor: "+60 un.",
      },
      { id: "b", titulo: "Saída · pedido #4821", detalhe: "Açúcar cristal 5 kg", valor: "−12 un." },
    ],
  },
  "/estoque/inventario": {
    titulo: "Contagens abertas",
    resumo: "2 contagens em andamento",
    linhas: [
      {
        id: "a",
        titulo: "Corredor A · secos",
        detalhe: "Iniciada às 7h · 84 de 120 itens",
        status: { texto: "Em contagem", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Câmara fria",
        detalhe: "Agendada para 16h",
        status: { texto: "Agendada", cor: "info" },
      },
    ],
  },
  "/estoque/inventario/divergencias": {
    titulo: "Divergências",
    resumo: "4 itens com diferença na última contagem",
    linhas: [
      {
        id: "a",
        titulo: "Farinha de trigo 1 kg",
        detalhe: "FAR-1KG · sistema 96, contado 90",
        valor: "−6 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Óleo de soja 900 ml",
        detalhe: "OLE-900 · sistema 40, contado 42",
        valor: "+2 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Açúcar cristal 5 kg",
        detalhe: "ACU-5KG · sistema 30, contado 27",
        valor: "−3 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "d",
        titulo: "Café torrado 1 kg",
        detalhe: "CAF-1KG · sistema 18, contado 19",
        valor: "+1 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
    ],
  },
  "/entregas/ocorrencias": {
    titulo: "Ocorrências",
    resumo: "2 abertas · última às 11h20",
    linhas: [
      {
        id: "a",
        titulo: "Cliente ausente",
        detalhe: "Rota Savassi · parada 3",
        status: { texto: "Reagendar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Volume avariado",
        detalhe: "Rota Centro · parada 5",
        status: { texto: "Em análise", cor: "info" },
      },
    ],
  },
  "/lojas/centro": {
    titulo: "Loja Centro",
    resumo: "Av. Afonso Pena, 1500 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "42" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 18.430,00" },
    ],
  },
  "/lojas/savassi": {
    titulo: "Loja Savassi",
    resumo: "Rua Pernambuco, 880 · aberta até 22h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "27" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 11.205,40" },
    ],
  },
  "/lojas/pampulha": {
    titulo: "Loja Pampulha",
    resumo: "Av. Otacílio Negrão de Lima, 3200 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "19" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 7.982,10" },
    ],
  },
};

/** A página aberta: o título, o resumo e as linhas da rota. */
export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho] ?? telas["/pedidos"];
  return (
    <Page title={tela.titulo} description={tela.resumo}>
      <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
        {tela.linhas.map((linha) => (
          <li key={linha.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            {/* `basis-44`: sem espaço, o selo e o valor descem para a linha de baixo. */}
            <span className="flex min-w-0 flex-1 basis-44 flex-col">
              <span className="break-words text-body text-foreground">{linha.titulo}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{linha.detalhe}</span>
            </span>
            {linha.status && (
              <Chip variant="tonal" color={linha.status.cor} density="compact">
                {linha.status.texto}
              </Chip>
            )}
            {linha.valor && <span className="text-body tabular-nums">{linha.valor}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Percorre os itens; no rail, o foco expande o painel como o hover. |
| `Enter` `Espaço` | Abre ou fecha o grupo; no flyout, abre o submenu. |
| `→` `←` | No flyout, abrem e fecham o submenu do terceiro nível. |
| `Esc` | Fecha um nível do flyout (ou a drawer temporária) e devolve o foco ao item que o abriu. |

- Permanente e rail são `aside` com o nome de `label`; a temporária é um diálogo.
- O item ativo traz `aria-current="page"`; a contagem entra no nome (“Pedidos, 3 pendentes”).
- No rail recolhido, o rótulo vira o nome do link e uma dica no hover e no foco.
- O botão do rail alterna o nome entre "Fixar menu" e "Soltar menu"; fixado, ele leva `data-pinned`.
- Com `backdrop="content"`, o foco continua preso no painel, mas o menu da esquerda recebe o clique; com `backdrop="none"`, a temporária não é modal (o resto da página segue usável).

## Quando usar e quando não usar

Use dentro do **AppShell**, em `start` (a navegação) ou `end` (detalhes, filtros).

- Para um painel de detalhe que abre e fecha numa tela só, prefira o **Dialog**.
- Para a navegação do celular, some a **BottomNav**.

## Veja também

- [AppShell](https://geminexus.github.io/Reactify/componentes/app-shell.md)
- [BottomNav](https://geminexus.github.io/Reactify/componentes/bottom-nav.md)
- [AppBar](https://geminexus.github.io/Reactify/componentes/app-bar.md)
