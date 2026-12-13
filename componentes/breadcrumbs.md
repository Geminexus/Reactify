# Breadcrumbs

A trilha até a página atual, a partir de links prontos. Recolhe o meio num menu quando é longa e mostra o nome inteiro do nível cortado.

```tsx
import { Breadcrumbs } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `ReadonlyArray<BreadcrumbConfig>` | — | Os níveis da trilha, da raiz à página atual (o último item). |
| `maxItems` | `number` | — | Máximo de níveis à vista (mínimo 2; sem ele, todos). Passando disso, ficam o primeiro nível, um botão `…` e os últimos `maxItems - 1`; os do meio abrem num menu de links. |
| `className` | `string` | — | Classes extras na raiz da trilha (o `nav`). |
| `classNames` | `ClassNames<BreadcrumbsPart>` | — | Classes por parte (`breadcrumbsParts`): `list` (a lista), `item` (cada `li` de nível), `link` (os níveis com link), `current` (a página atual), `separator` (o separador entre níveis), `icon` (a casa do ícone do nível) e `ellipsis` (o botão `…` da trilha recolhida). O `list` troca o espaçamento a partir de `sm` (640px): para vencer, use a mesma variante (`sm:gap-4`). O nível do meio sem `href` não é link nem página atual: não recebe `link` nem `current`, só o `item` do `li` dele. |
| `slots` | `Slots<{ level: { item: BreadcrumbConfig; index: number; current: boolean; }; separator: { index: number; item?: BreadcrumbConfig; current: boolean; }; }>` | — | Conteúdo por parte. `separator`, entre níveis: recebe `{ index }` (0 no primeiro separador) e o padrão, que é `icons.separator` (o mesmo ícone da seta do Stepper). `level`, o nível inteiro, com `renderDefault`. |
| `itemProps` | `BreadcrumbItemPropsFn` | — | Props do elemento de cada nível (o link, a página atual ou o texto sem link) e dos links do menu do `…`: eventos, `data-*`, `aria-*`, `className`. @example itemProps={(item) => ({ onPointerEnter: () => prefetch(item.href) })} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

- `slots.level`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ item: BreadcrumbConfig; index: number; current: boolean; }>`
- `slots.separator`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ index: number; item?: BreadcrumbConfig \| undefined; current: boolean; }>`

### Partes

- `classNames.list`
- `classNames.item`
- `classNames.link`
- `classNames.current`
  - `data-current`: A página atual (o último nível; também `aria-current`).
- `classNames.separator`
- `classNames.icon`
- `classNames.ellipsis`

Tipos do kit citados: [BreadcrumbConfig](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbConfig.md), [BreadcrumbItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbItemPropsFn.md), [BreadcrumbsPart](https://geminexus.github.io/Reactify/api/tipos/BreadcrumbsPart.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.list`: Lista
- `classNames.item`: Nível
- `classNames.link`: Nível com link
- `classNames.current`: Página atual
- `classNames.separator`: Separador
- `classNames.icon`: Ícone do nível
- `classNames.ellipsis`: Botão dos níveis ocultos (…)

## Guia

### Props

#### Trilha recolhida

Com `maxItems`, ficam à vista o primeiro nível, o botão `…` e os últimos `maxItems - 1`; o botão abre um menu com os links do meio. O mínimo é 2.

```tsx title="recolhida.tsx"
import { Breadcrumbs } from "@geminexus/reactify";

import { productTrail } from "./trilhas";

function Collapsed() {
  // Seis níveis, quatro à vista: o primeiro, o "…" e os três últimos.
  return <Breadcrumbs items={productTrail} maxItems={4} />;
}
```

```ts title="trilhas.ts"
import type { BreadcrumbConfig } from "@geminexus/reactify";

// O caminho de um produto no catálogo, da raiz ao produto aberto.
export const productTrail: BreadcrumbConfig[] = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Casa e cozinha", href: "/catalogo/casa" },
  { label: "Utensílios", href: "/catalogo/casa/utensilios" },
  { label: "Panelas", href: "/catalogo/casa/utensilios/panelas" },
  { label: "Antiaderentes", href: "/catalogo/casa/utensilios/panelas/antiaderentes" },
  { label: "Jogo de panelas 5 peças grafite" },
];
```

#### Com ícones

`icon` vai antes do rótulo, dentro do mesmo link. É decorativo: o nome acessível segue o `label`.

```tsx title="com-icones.tsx"
import { Breadcrumbs } from "@geminexus/reactify";
import { FileTextIcon, HouseIcon, TruckIcon } from "lucide-react";

function WithIcons() {
  return (
    <Breadcrumbs
      items={[
        { label: "Início", href: "/inicio", icon: <HouseIcon aria-hidden /> },
        { label: "Entregas", href: "/entregas", icon: <TruckIcon aria-hidden /> },
        { label: "Entrega ENT-3107", icon: <FileTextIcon aria-hidden /> },
      ]}
    />
  );
}
```

#### Nível sem link

Um nível do meio sem `href` (uma seção sem página própria) vira texto, sem hover nem cursor de link. O último nível é sempre a página atual e ignora o `href`.

```tsx title="nivel-sem-link.tsx"
import { Breadcrumbs } from "@geminexus/reactify";

function LevelWithoutLink() {
  return (
    <Breadcrumbs
      items={[
        { label: "Estoque", href: "/estoque" },
        // Seção sem página própria: vira texto, sem link.
        { label: "Depósito Norte" },
        { label: "Prateleira B-12", href: "/estoque/prateleiras/b-12" },
        { label: "Caixa 0458" },
      ]}
    />
  );
}
```

#### Textos longos

Cada nível com link corta em 192px; a página atual só corta quando não cabe na linha, e a trilha quebra antes de cortar. O nível cortado abre o nome inteiro num tooltip no mouse e no foco.

```tsx title="textos-longos.tsx"
import { Breadcrumbs } from "@geminexus/reactify";

function LongTexts() {
  return (
    <div className="w-full max-w-md">
      <Breadcrumbs
        items={[
          { label: "Fornecedores", href: "/fornecedores" },
          {
            label: "Distribuidora Paulista de Utilidades Domésticas e Embalagens",
            href: "/fornecedores/218",
          },
          { label: "Fatura FAT-2026-0931 com revisão manual das divergências de frete" },
        ]}
      />
    </div>
  );
}
```

#### Rótulo em nó e props por nível

`label` aceita um nó (ícone, selo); passe `textValue` para o nome acessível e a dica do corte. `itemProps(item, { index, current })` põe eventos, `data-*` e classe no elemento de cada nível (pré-carregar a rota no hover); o `aria-current` continua do kit.

```tsx title="props-por-nivel.tsx"
import { Breadcrumbs, Chip } from "@geminexus/reactify";

function PropsPerLevel() {
  return (
    <Breadcrumbs
      items={[
        { label: "Pedidos", href: "/pedidos" },
        {
          label: (
            <span className="inline-flex items-center gap-2">
              Mercado Central <Chip density="compact">VIP</Chip>
            </span>
          ),
          textValue: "Mercado Central",
          href: "/pedidos/mercado-central",
        },
        { label: "Pedido PED-1042" },
      ]}
      // O `data-level` marca cada nível; no seu app, `onPointerEnter` pré-carrega a rota.
      itemProps={(_item, { index }) => ({ "data-level": String(index) })}
    />
  );
}
```

### Slots

#### Separador

O slot `separator` troca o separador entre os níveis; em função, recebe `{ index }` e o padrão. Para trocar em todo o kit, use `icons.separator` no `KitProvider`. O slot `level` troca o nível inteiro (link, página atual ou texto), recebe `{ item, index, current }` e `renderDefault` para embrulhar o do kit; os níveis do menu do `…` ficam fora.

```tsx title="separador.tsx"
import { Breadcrumbs } from "@geminexus/reactify";

function CustomSeparator() {
  return (
    <Breadcrumbs
      items={[
        { label: "Clientes", href: "/clientes" },
        { label: "Mercado Central", href: "/clientes/mercado-central" },
        { label: "Pedido PED-1042" },
      ]}
      slots={{ separator: <span aria-hidden>/</span> }}
    />
  );
}
```

### Exemplos

#### Navegar pela trilha

Cada nível é o link do app: o `linkRenderer` do `KitProvider` desenha o `<a>` (no seu app, o `Link` do router). Entre numa seção e volte pela trilha.

```tsx title="navegar-pela-trilha.tsx"
import {
  Breadcrumbs,
  Button,
  KitProvider,
  useFormat,
  type LinkRenderer,
} from "@geminexus/reactify";
import { ChevronRightIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { sections, trailTo } from "./catalogo";

function NavigateByTrail() {
  const [path, setPath] = useState("/catalogo/casa/utensilios");
  const { formatCount } = useFormat();
  // O link do app: aqui ele troca o caminho; no seu app, é o `Link` do router.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          event.preventDefault();
          setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  const trail = trailTo(path);
  const current = sections[path];
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <div className="flex w-full flex-col gap-4">
        <Breadcrumbs
          items={trail.map((section) => ({ label: section.name, href: section.path }))}
        />
        <h3 className="text-heading">{current.name}</h3>
        {current.subsections.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {current.subsections.map((subsection) => (
              <Button
                key={subsection}
                variant="outlined"
                appendIcon={<ChevronRightIcon aria-hidden />}
                onClick={() => setPath(subsection)}
              >
                {sections[subsection].name}
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-body text-muted-foreground">
            <span className="tabular-nums">{formatCount(current.productCount ?? 0)}</span> produtos
            nesta seção. Volte pela trilha.
          </p>
        )}
      </div>
    </KitProvider>
  );
}
```

```ts title="catalogo.ts"
// As seções do catálogo, cada uma com o caminho, o nome e as seções de dentro.
export interface Section {
  path: string;
  name: string;
  subsections: string[];
  productCount?: number;
}

export const sections: Record<string, Section> = {
  "/catalogo": {
    path: "/catalogo",
    name: "Catálogo",
    subsections: ["/catalogo/casa", "/catalogo/escritorio"],
  },
  "/catalogo/casa": {
    path: "/catalogo/casa",
    name: "Casa e cozinha",
    subsections: ["/catalogo/casa/utensilios", "/catalogo/casa/mesa-posta"],
  },
  "/catalogo/casa/utensilios": {
    path: "/catalogo/casa/utensilios",
    name: "Utensílios",
    subsections: [],
    productCount: 148,
  },
  "/catalogo/casa/mesa-posta": {
    path: "/catalogo/casa/mesa-posta",
    name: "Mesa posta",
    subsections: [],
    productCount: 63,
  },
  "/catalogo/escritorio": {
    path: "/catalogo/escritorio",
    name: "Escritório",
    subsections: ["/catalogo/escritorio/papelaria"],
  },
  "/catalogo/escritorio/papelaria": {
    path: "/catalogo/escritorio/papelaria",
    name: "Papelaria",
    subsections: [],
    productCount: 312,
  },
};

/** Os níveis da raiz até a seção aberta: cada prefixo do caminho é uma seção. */
export function trailTo(path: string) {
  const segments = path.split("/").filter(Boolean);
  return segments.map((_, index) => sections[`/${segments.slice(0, index + 1).join("/")}`]);
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Passa pelos links da trilha e pelo botão `…`. |
| `Enter` `Espaço` | No botão `…`, abre o menu dos níveis ocultos. |
| `Esc` | Fecha o menu e devolve o foco ao `…`. |

- A trilha é um `nav` com nome (“Trilha de navegação”, das `messages`).
- A página atual traz `aria-current="page"`; o nível do meio sem link não traz.
- O botão `…` diz quantos níveis esconde (“Mostrar 3 níveis ocultos”).

## Quando usar e quando não usar

Use em hierarquias de dois ou mais níveis (cliente e pedido, seção e produto).

- Na página de primeiro nível, não há para onde voltar: deixe sem trilha.
- Para seções irmãs da mesma página, use as **Tabs**.

## Veja também

- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
- [Tabs](https://geminexus.github.io/Reactify/componentes/tabs.md)
