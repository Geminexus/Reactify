# AppBar

A barra do topo da casca: botão de menu, marca, navegação em linha, título, uma busca no meio e as ações à direita.

```tsx
import { AppBar } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `AppBarVariant` | `"docked"` | Acabamento da barra. Padrão: `docked`; dentro de um `AppShell` `inset` (no desktop), a barra vira um painel com borda e raio. |
| `brand` | `ReactNode` | — | Logo ou nome do app, à esquerda. |
| `brandHref` | `string` | — | Destino da marca (em geral o início): a marca vira link pelo `linkRenderer`, com o foco do kit. O nome do link é o texto da marca ou o `alt` do logo; sem nenhum dos dois, avisa no console em desenvolvimento. @example <AppBar brand={<img src="/logo.svg" alt="Loja Centro" />} brandHref="/" /> |
| `nav` | `NavConfig \| boolean` | — | Navegação em linha, depois da marca, a partir do breakpoint de celular. `true` lê a `nav` do `AppShell`; uma `NavConfig` própria vence. As seções viram uma fila só, sem o título da seção; o grupo abre um menu embaixo. No celular a fila some (a `BottomNav` e a drawer cuidam); a faixa muda por `slotProps.nav.hide`. Sem espaço, a fila rola na horizontal com esmaecimento nas pontas, sem quebrar nem encolher: até cinco itens cabem bem. @example <AppShell nav={nav} appBar={<AppBar brand={<Logo />} brandHref="/" nav />} mobileNav={<BottomNav />}>…</AppShell> |
| `activeId` | `string` | — | `id` do item da página aberta na `nav`. Sem ele, o do `AppShell` (com `nav` em `true`) ou o item cujo `href` casa o `currentPath` do `KitProvider`. |
| `navItemProps` | `NavItemPropsFn` | — | Props do elemento de cada item da `nav` (pré-carregar a rota no hover, marcar para teste). Sem ela, com `nav` em `true`, vale o `navItemProps` do `AppShell`. Ver `NavItemPropsFn`. |
| `menuButton` | `"mobile" \| "always"` | `"mobile"` | Quando o botão de menu aparece. `mobile`: só no celular, onde ele abre a drawer temporária. `always`: também no desktop, onde ele alterna a navegação `start` conforme o modo dela (a permanente some, o rail fica fixo expandido, a temporária abre). Só vale dentro de um `AppShell` com drawer `start`; fora disso, avisa no console em desenvolvimento. Padrão: `mobile`. |
| `mobileMenu` | `boolean` | `true` | Fora de um `AppShell` (página de apresentação, site), com `nav`: onde a fila em linha some (no celular, por padrão), um botão de menu no fim da barra abre a mesma navegação numa gaveta, com a marca no cabeçalho. A gaveta fecha ao escolher um item e quando a rota muda. `false` desliga (a página traz o próprio menu). A gaveta se ajusta por `slotProps.mobileMenu` (lado, rodapé com a chamada da página). Dentro do `AppShell` não vale: lá o menu é a drawer `start` do shell. Padrão: `true`. @example <AppBar brand={<Logo />} brandHref="/" nav={nav} slotProps={{ mobileMenu: { footer: <Button block>Começar agora</Button> } }} /> |
| `title` | `ReactNode` | — | Título da página aberta. É um `<div data-slot="app-bar-title">`, não heading: o `h1` da tela é o da `Page`. |
| `children` | `ReactNode` | — | Conteúdo do meio, entre o título e as ações (um campo de busca, filtros). Ocupa o espaço que sobra. |
| `actions` | `ReactNode` | — | Ações à direita (busca, usuário, novo pedido). |
| `endButton` | `ReactNode` | — | O botão que abre a drawer `end` (detalhes, filtros), depois das ações. O kit só o posiciona: o app desenha o botão e o clique chama `useAppShell()?.setEndOpen(true)`. Ele aparece em qualquer largura; para mostrá-lo só no celular, o app confere `isMobile` no próprio botão. |
| `classNames` | `ClassNames<AppBarPart>` | — | Classes por parte (`appBarParts`); somam às do kit. |
| `slots` | `Slots<{ menuButton: AppBarMenuButtonVars; }>` | — | Conteúdo das partes. `menuButton` em função recebe `{ open, setOpen }` e o botão padrão; ele existe no celular (ou em qualquer largura, com `menuButton="always"`), com drawer `start` no shell. `open` é `true` quando a navegação está à vista por inteiro: a temporária aberta (no celular, ou de `mode="temporary"` no desktop), o rail fixo expandido ou a permanente à vista (não escondida). `setOpen(next)` leva a ele. |
| `slotProps` | `SlotProps<AppBarSlotProps>` | — | Props das subpeças (`AppBarSlotProps`): `nav` vai ao `<nav>` da navegação em linha, com o `hide` por breakpoint. @example slotProps={{ nav: { "aria-label": "Seções", hide: { base: true, lg: false } } }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

- `slots.menuButton`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<AppBarMenuButtonVars>`

### Partes

- `className`
  - `data-variant` (`"docked" | "floating" | "inset" | "plain"`): O acabamento em vigor: o `variant` dado ou, sem ele, `inset` dentro de um `AppShell` `inset` (no desktop) e `docked` no resto.
- `classNames.menuButton`
- `classNames.brand`
- `classNames.nav`
- `classNames.navItem`
  - `data-active`: A página aberta, ou o grupo que a contém (o link também traz `aria-current`).
  - `data-disabled`: Item indisponível (`disabled`).
- `classNames.navMenu`
- `classNames.title`
- `classNames.content`
- `classNames.actions`
- `classNames.endButton`

Tipos do kit citados: [AppBarMenuButtonVars](https://geminexus.github.io/Reactify/api/tipos/AppBarMenuButtonVars.md), [AppBarPart](https://geminexus.github.io/Reactify/api/tipos/AppBarPart.md), [AppBarSlotProps](https://geminexus.github.io/Reactify/api/tipos/AppBarSlotProps.md), [AppBarVariant](https://geminexus.github.io/Reactify/api/tipos/AppBarVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/NavItemPropsFn.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.menuButton`: Botão de menu
- `classNames.brand`: Marca
- `classNames.nav`: Navegação em linha
- `classNames.navItem`: Item da navegação
- `classNames.navMenu`: Menu do grupo
- `classNames.title`: Título
- `classNames.content`: Meio (children)
- `classNames.actions`: Ações
- `classNames.endButton`: Botão da drawer do fim

## Guia

### Props

#### Busca e ações

O `children` fica entre o título e as `actions` e ocupa o espaço que sobra: uma busca, um filtro. A `brand` vai à esquerda.

```tsx title="busca-e-acoes.tsx"
import { AppBar, Button, hideClass } from "@geminexus/reactify";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@geminexus/reactify/primitives";
import { PlusIcon, SearchIcon, StoreIcon } from "lucide-react";

function BuscaEAcoes() {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-border">
      <AppBar
        brand={
          <>
            <StoreIcon aria-hidden className="size-5 text-primary" />
            Loja Aurora
          </>
        }
        actions={
          <>
            {/* No celular, só o ícone: a busca fica com o espaço. */}
            <Button
              variant="flat"
              color="primary"
              size={{ mobile: "icon" }}
              aria-label="Novo pedido"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
            {/* No celular, o avatar sai (`hideClass`): mais espaço para a busca. */}
            <span
              role="img"
              aria-label="Marina Alves"
              className={`${hideClass("mobile")} flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground`}
            >
              MA
            </span>
          </>
        }
      >
        {/* O `children` fica no meio e ocupa o espaço que sobra. */}
        <InputGroup className="max-w-96">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Buscar pedido, cliente ou produto"
            placeholder="Buscar pedido, cliente ou produto"
          />
        </InputGroup>
      </AppBar>
    </div>
  );
}
```

#### Navegação em linha e marca como link

`nav` põe a navegação depois da marca, a partir do breakpoint de celular: `true` lê a `nav` do `AppShell`, e uma `NavConfig` própria vence. As seções viram uma fila só, o ativo sai da rota (`currentPath`) e o grupo abre um menu embaixo. Sem espaço, a fila rola com esmaecimento nas pontas; no celular ela some e a `BottomNav` cuida (`slotProps.nav.hide` troca a faixa). `brandHref` faz da marca um link para o início.

```tsx title="nav-em-linha.tsx"
import { AppBar, AppShell, BottomNav } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Marca, Tela, navegacao } from "./loja";

function NavEmLinha() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            // `nav` lê a navegação do AppShell; a marca leva ao início.
            <AppBar brand={<Marca />} brandHref="/inicio" nav actions={<AcoesDaBarra />} />
          }
          // No celular a fila some e a BottomNav cuida.
          mobileNav={<BottomNav />}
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
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        href: "/entregas",
        mobile: true,
      },
      { id: "estoque", label: "Estoque", icon: <BoxesIcon aria-hidden />, href: "/estoque" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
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

#### Menu de celular fora do AppShell

Numa página de apresentação ou num site, a barra fica solta, sem `AppShell`. Com `nav`, ela traz o próprio menu: abaixo do breakpoint de celular (`md`, 768px), onde a fila em linha some, um botão no fim da barra abre a mesma navegação numa gaveta, com a marca no cabeçalho. A gaveta fecha ao escolher um item e quando a rota muda. `slotProps.mobileMenu` ajusta a gaveta (o lado, o rodapé com a chamada da página) e `mobileMenu={false}` desliga. Veja no Celular.

```tsx title="menu-de-celular.tsx"
import { AppBar, Button, ThemeToggle, type NavConfig } from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";

// Os links do site: cada um leva a uma seção da página.
const secoes: NavConfig = [
  {
    id: "site",
    items: [
      { id: "recursos", label: "Recursos", href: "#recursos" },
      { id: "planos", label: "Planos", href: "#planos" },
      { id: "clientes", label: "Clientes", href: "#clientes" },
      { id: "ajuda", label: "Ajuda", href: "#ajuda" },
    ],
  },
];

function Marca() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary" />
      Balcão
    </span>
  );
}

function BarraDoSite() {
  return (
    <div className="min-h-80 bg-background">
      {/* Sem `AppShell`: no celular, a fila some e o botão de menu abre a
          mesma navegação numa gaveta, com a chamada da página no rodapé. */}
      <AppBar
        brand={<Marca />}
        brandHref="#inicio"
        nav={secoes}
        actions={<ThemeToggle />}
        slotProps={{
          mobileMenu: {
            footer: (
              <Button block variant="flat" color="primary" href="#planos">
                Começar agora
              </Button>
            ),
          },
        }}
      />
      <p className="p-6 text-body text-muted-foreground">
        Gestão de pedidos, estoque e entregas para lojas de bairro.
      </p>
    </div>
  );
}
```

#### Botão de menu no desktop

O botão de menu aparece no celular, onde abre a drawer temporária. Com `menuButton="always"` ele fica também no desktop e esconde ou mostra a drawer permanente (no rail, fixa a expansão).

```tsx title="menu-sempre.tsx"
import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

function MenuSempre() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            // No desktop, o botão esconde e mostra a drawer permanente.
            <AppBar menuButton="always" brand={<Marca />} actions={<AcoesDaBarra />} />
          }
          start={<Drawer footer={<Conta />} />}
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
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        href: "/entregas",
        mobile: true,
      },
      { id: "estoque", label: "Estoque", icon: <BoxesIcon aria-hidden />, href: "/estoque" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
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

#### Botão da drawer do fim

`endButton` fica depois das ações; o kit só o posiciona, e o clique chama `useAppShell().setEndOpen(true)`. O painel de filtros age na drawer: Aplicar filtra e fecha.

```tsx title="filtros-no-fim.tsx"
import {
  AppBar,
  AppShell,
  Button,
  Chip,
  Drawer,
  Page,
  SwitchField,
  useAppShell,
} from "@geminexus/reactify";
import { ListFilterIcon } from "lucide-react";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, navegacao } from "./loja";

const pedidos = [
  { codigo: "4821", cliente: "Mercado Bom Preço", pendente: true, hoje: true },
  { codigo: "4820", cliente: "Padaria Trigo Fino", pendente: false, hoje: true },
  { codigo: "4819", cliente: "Café Serra Azul", pendente: true, hoje: false },
  { codigo: "4818", cliente: "Empório Vila Rica", pendente: false, hoje: false },
];

interface Filtros {
  pendentes: boolean;
  hoje: boolean;
}

// O botão da barra: o kit só o posiciona; o clique abre a drawer `end`.
function BotaoDeFiltros({ ativos }: { ativos: number }) {
  const shell = useAppShell();
  return (
    <Button
      variant="outlined"
      prependIcon={<ListFilterIcon aria-hidden />}
      onClick={() => shell?.setEndOpen(true)}
    >
      Filtros{ativos > 0 ? ` (${ativos})` : ""}
    </Button>
  );
}

// O conteúdo da drawer age nela: Aplicar filtra e fecha.
function PainelDeFiltros({
  filtros,
  onAplicar,
}: {
  filtros: Filtros;
  onAplicar: (f: Filtros) => void;
}) {
  const shell = useAppShell();
  const [rascunho, setRascunho] = useState(filtros);
  return (
    <div className="flex flex-col gap-4 px-3 py-2">
      <SwitchField
        label="Só pagamento pendente"
        value={rascunho.pendentes}
        onChange={(valor) => setRascunho({ ...rascunho, pendentes: valor === true })}
      />
      <SwitchField
        label="Só entrega hoje"
        value={rascunho.hoje}
        onChange={(valor) => setRascunho({ ...rascunho, hoje: valor === true })}
      />
      <Button
        variant="flat"
        color="primary"
        block
        onClick={() => {
          onAplicar(rascunho);
          shell?.setEndOpen(false);
        }}
      >
        Aplicar filtros
      </Button>
    </div>
  );
}

function FiltrosNoFim() {
  const [filtros, setFiltros] = useState<Filtros>({ pendentes: false, hoje: false });
  const visiveis = pedidos.filter(
    (pedido) => (!filtros.pendentes || pedido.pendente) && (!filtros.hoje || pedido.hoje),
  );
  const ativos = Number(filtros.pendentes) + Number(filtros.hoje);
  return (
    <AppDeExemplo>
      {() => (
        <AppShell
          nav={navegacao}
          appBar={
            <AppBar
              brand={<Marca />}
              actions={<AcoesDaBarra />}
              endButton={<BotaoDeFiltros ativos={ativos} />}
            />
          }
          start={<Drawer footer={<Conta />} />}
          end={
            // Temporária também no desktop: abre por cima, pelo `endButton`.
            <Drawer location="end" mode="temporary" label="Filtros dos pedidos">
              <PainelDeFiltros filtros={filtros} onAplicar={setFiltros} />
            </Drawer>
          }
        >
          <Page title="Pedidos" description={`${visiveis.length} de ${pedidos.length} pedidos`}>
            <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
              {visiveis.map((pedido) => (
                <li
                  key={pedido.codigo}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3"
                >
                  <span className="font-mono text-meta">#{pedido.codigo}</span>
                  <span className="min-w-0 flex-1 text-body">{pedido.cliente}</span>
                  {pedido.pendente && (
                    <Chip variant="tonal" color="warning" density="compact">
                      Pagamento pendente
                    </Chip>
                  )}
                  {pedido.hoje && (
                    <Chip variant="tonal" color="info" density="compact">
                      Entrega hoje
                    </Chip>
                  )}
                </li>
              ))}
            </ul>
          </Page>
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
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        href: "/entregas",
        mobile: true,
      },
      { id: "estoque", label: "Estoque", icon: <BoxesIcon aria-hidden />, href: "/estoque" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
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

- A raiz é um `header`; o título é um `div`, não heading: o `h1` da tela é o da `Page`.
- O botão de menu tem nome (“Abrir menu”) e `aria-expanded`; no celular, abre a drawer como diálogo.
- A navegação em linha é um `nav` com um Tab por item; o ativo leva `aria-current="page"`, e o grupo abre com Enter, Espaço ou seta para baixo (Esc fecha e devolve o foco).
- Com `brandHref`, o nome do link é o texto da marca ou o `alt` do logo.
- Botão só de ícone nas ações precisa de `aria-label`.

## Quando usar e quando não usar

Use no `appBar` do **AppShell**, uma por tela.

- Para o título e as ações da página aberta, use a **Page**; a barra fica com o que vale para o app inteiro.

## Veja também

- [AppShell](https://geminexus.github.io/Reactify/componentes/app-shell.md)
- [Drawer](https://geminexus.github.io/Reactify/componentes/drawer.md)
- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
