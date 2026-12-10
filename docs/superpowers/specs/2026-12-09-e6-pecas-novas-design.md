# E6: peças novas e Chip — design

Data: 2026-12-09. Estado: proposta para aprovação do dono.
Programa: [`2026-12-09-programa-lista-design.md`](2026-12-09-programa-lista-design.md),
entrega E6 (decisão 4 do dono, contratos K1, K2 e K8).

## Objetivo

Entregar as peças que o app Lista fez à mão e que qualquer app pede: avatar
com iniciais e anel, imagem com reserva, capa na grade da `List`, chip grande
para toque, navegação de topo na `AppBar` com a marca como link, faixa de
aviso sob a barra com `useOnline` e o `Metric` com rótulo no plural. Cada peça
sai com o caso comum em uma linha e as três portas do kit (prop, helper,
`data-*`).

## Estado atual (medido em `4d3b816f`)

- **Avatar:** só o primitivo (`primitives/avatar.tsx`, que reexporta a cópia
  `converted` de `vendor/`), com `size` `sm`/`default`/`lg` (24/32/40px), sem anel, sem
  iniciais calculadas, sem `srcSet` tipado. O TSDoc diz que "o kit não tem
  componente de avatar".
- **Imagem:** não há peça. O `Card` leva a mídia de ponta a ponta
  (`card.tsx:319-381`), mas o filho é um `<img>` cru, sem reserva nem
  `fallback`.
- **List grade:** a mídia vai numa placa de 40px (`list.tsx:202-215`,
  `size-10`), que não serve para capa.
- **Chip:** a densidade vai até 32px numa linha (`chip.tsx:147-155`, o teto
  que desenha a pílula com `rounded-xl`). O alvo de toque de 44px é um
  `after` só no clicável abaixo de `sm` (`:331-337`). A raiz é `items-start`
  (`:417`): com `min-h` maior, o rótulo fica no topo. O `stamp` é caption em
  caixa alta com fio na tinta a 60% (`:421`).
- **AppBar:** a marca é um `div` (`app-bar.tsx:206-218`), sem link; não há
  navegação em linha.
- **AppShell:** regiões `appBar`, `start`, `end`, `footer` e `mobileNav`
  (`app-shell.tsx:29-37`); nada entre a barra e o conteúdo.
- **Metric:** `label: string` (`metric.tsx:39`), rótulo antes do valor, sem
  plural.
- **Plural:** à mão nas `messages` (`count === 1`, `messages.ts:458-565`), sem
  `Intl.PluralRules`.

## Escopo

1. Helpers públicos: `initials` e `useOnline`. O plural é o `formatPlural`
   da E8 (§3.1), que a E6 consome.
2. `Avatar` e `AvatarGroup` (componentes).
3. `Image` (componente).
4. Capa (`cover`) na `List` com `layout="grid"`: só o encaixe.
5. `Chip` com `size`.
6. `AppBar` com `nav` em linha no desktop e `brandHref`.
7. Slot `banner` no `AppShell`.
8. `Metric` com `label` no plural.

## Fora

- `Page` com hero, `media` e `eyebrow`; aba única como título; "voltar ao
  topo" (decisão 4 do dono).
- Fileira rolável e esmaecimento das pontas: são da E6b (`ScrollRow` e o
  mecanismo único). Moldura de `iframe`: P2 do relatório, sem entrega no
  programa.
- Copiar com "Copiado" (`useCopy`, E8).
- O `Button` com `render` de link (o TSDoc é da E1).
- `mono` no Chip: o papel `code` da E7 resolve por `classNames.label`.
- Variante `tag` no Chip: o `stamp` cobre (seção 5).
- Cor automática do fundo do avatar a partir do nome.
- Esqueleto da grade com capa (o `skeleton` repassado do `QueryState` é da
  E2).

## Dependências

- **E2** mexe na `List` (composição, `renderItem`, mídia livre, `slotProps`).
  A seção 4 só encaixa a capa no que a E2 deixar.
- **E3** publica a geometria da casca. O `banner` mora dentro da região da
  barra, então entra no `--shell-top` (a faixa da região `appBar`) sem código
  novo.
- **E3b** entrega `label: ReactNode` com `textValue` no `Metric`. A E6 só soma
  o plural. Se a E3b ainda não tiver mesclado, a E6 faz as duas coisas.
- **E6b** é dona do esmaecimento de rolagem lateral (a fila da `AppBar` o usa).
- **E7** dá os papéis `label` e `code` (rótulo em caixa alta, código em mono).
- **E8** define o `formatPlural` (§3.1) e recomenda adiantá-lo num PR antes da
  E6 (decisão 17 dela). Se o PR não tiver mesclado, a task 1 desta entrega
  cria o `formatPlural` com o contrato da E8, e a E8 só migra as `messages`.

## Desenho

### 1. Helpers: `initials`, `useOnline` e o plural

Os dois primeiros são públicos em `helpers` (regra 11) e saem também pela
raiz.

```ts
/**
 * Iniciais de um nome: a primeira letra da primeira e da última palavra, em
 * caixa alta no `locale`. Pula o que não é letra nem número ("(Ana) Paula"
 * vira "AP") e conta grafemas, não unidades UTF-16 ("Élio" vira "É").
 *
 * @example
 * initials("Maria da Silva", "pt-BR"); // "MS"
 * initials("Mercado Central", "pt-BR", { max: 1 }); // "M"
 */
export function initials(name: string, locale: string, options?: { max?: 1 | 2 }): string;
```

- Palavras separadas por espaço; nome de uma palavra dá uma letra; vazio dá
  `""`.
- Grafemas por `Intl.Segmenter`; sem ele, `Array.from`.
- `locale` sem padrão, como as funções de formato (`AGENTS.md`, Formatação):
  o turco põe o pingo no "i".

**Plural: um helper só, o da E8.** A E6 não cria outro. Ela usa o
`formatPlural(count, forms, locale)` da E8 (§3.1) e o
`useFormat().formatPlural`. O contrato está lá:

- o `#` vira a contagem formatada;
- a chave numérica (`0`) casa a contagem exata e vence a categoria;
- `other` é o fallback.

Dois pontos tocam a E6:

- **O 0 no pt-BR.** O `Intl.PluralRules` põe o 0 em `one` no português
  (`new Intl.PluralRules("pt-BR").select(0) === "one"`), então "0 pedido" sai
  sem a chave `0`. Os exemplos da E6 passam a chave quando o zero pode
  aparecer.
- **Só texto.** As formas são `string`. O `Metric` (seção 8) e o "+N" do
  `AvatarGroup` só precisam de texto, então a E6 não pede formas em
  `ReactNode`.

```ts
/**
 * Se o aparelho está com rede (`navigator.onLine`), atualizado pelos eventos
 * `online` e `offline`. No servidor e antes de hidratar, `true`. Não diz se o
 * servidor responde: falha de requisição é do `QueryState`.
 *
 * @example
 * const online = useOnline();
 */
export function useOnline(): boolean;
```

O hook usa `useSyncExternalStore`, com um ouvinte por evento para a página
toda.

### 2. `Avatar` e `AvatarGroup`

Em `components/content/avatar/`, sobre o primitivo (`primitives/avatar`). O
primitivo fica como está e o TSDoc dele aponta para o componente, como o
`Button` (`AGENTS.md`, "Qual Button").

```ts
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface AvatarProps
  extends Omit<ComponentProps<"span">, "children" | "color">, KitCommonProps {
  /** Nome da pessoa ou da marca: nome acessível e fonte das iniciais. */
  name?: string;
  src?: string;
  srcSet?: string;
  sizes?: string;
  /**
   * Texto alternativo. Padrão: `name`. `""` deixa o avatar decorativo (fora
   * do leitor de tela), para quando o nome já está escrito ao lado.
   */
  alt?: string;
  /** Lado do quadrado. Padrão: `md`. Aceita valor por breakpoint. */
  size?: Responsive<AvatarSize>;
  /** Anel em volta, afastado por um fio da cor da superfície. `true`: a cor da marca. */
  ring?: boolean | KitColor;
  /** Tom do fundo das iniciais. Padrão: `neutral`. */
  color?: KitColor;
  /** Raio. Padrão: `full` (círculo); `md` ou `xl` para o logo de uma marca. */
  rounded?: KitRounded;
  /**
   * O que aparece sem imagem, enquanto ela carrega e se ela falhar. Padrão:
   * as iniciais de `name`; sem nome, o ícone `user` do `KitProvider`.
   */
  fallback?: ReactNode;
  /** Marca no canto do fim (presença, contagem). O estado vai em texto, não só na cor. */
  badge?: ReactNode;
  classNames?: ClassNames<AvatarPart, AvatarClassState>;
  /** Props do `<img>` (`loading`, `crossOrigin`, `ref`…). */
  slotProps?: { image?: Omit<ComponentProps<"img">, "src" | "srcSet" | "sizes" | "alt"> };
}

export const avatarParts = ["image", "fallback", "badge"] as const;
export const avatarStates = [
  { part: "root", attr: "data-fallback", when: "A reserva está à vista (sem `src`, carregando ou com erro)." },
] as const satisfies readonly StateAttribute<AvatarPart>[];
export const avatarResponsiveProps = ["size"] as const;
```

```tsx
// O caso comum: foto com as iniciais de reserva.
<Avatar name="Maria da Silva" src={customer.photo} />
// Num item de lista, com o nome ao lado: decorativo.
<ListItem media={<Avatar name={c.name} src={c.photo} alt="" />} title={c.name} />
// O perfil do cliente, maior na mesa.
<Avatar name={c.name} src={c.photo} srcSet={c.photoSet} size={{ base: "xl", md: "2xl" }} ring />
```

- **Escala** (a maquete confirma): `xs` 24px · `sm` 32 · `md` 40 · `lg` 64 ·
  `xl` 96 · `2xl` 128. O lado sai do `--spacing` (`size-6` a `size-32`) e
  cresce com a escala do celular.
- **Iniciais:** `initials(name, locale)`, em peso 600, com o tamanho da letra
  a 40% do lado (`calc` sobre a variável do tamanho). Pela `color`, o fundo e a
  tinta vêm do `surfaceProps` tonal, cujo par já passa AA.
- **Anel:** `box-shadow` em duas camadas: o fio da `--surface`, depois a cor.
  Não é `outline`, que é do foco (regra do Foco Único). A espessura cresce com
  o tamanho: 2px até `md`, 3px em `lg` e 4px em `xl` e `2xl`. `true` usa
  `var(--brand)`; um tom usa o sólido dele.
- **Carregamento:** o primitivo mostra a reserva até a imagem carregar e
  quando ela falha. O `data-fallback` diz isso à raiz.
- **Nome acessível:** com `alt` (ou `name`) não vazio, a imagem leva esse
  `alt`. A reserva vira `role="img"` com `aria-label`, e as letras ficam
  `aria-hidden` (ler "MS" não informa). Com `alt=""`, o avatar sai da árvore
  acessível.

```ts
export interface AvatarGroupProps extends ComponentProps<"div">, KitCommonProps {
  /** Quantos avatares aparecem; o resto vira "+N". Padrão: todos. */
  max?: number;
  /** Tamanho de todos os avatares do grupo; o do avatar vence. */
  size?: Responsive<AvatarSize>;
  /** Nome acessível do grupo ("Responsáveis"). */
  label?: string;
  children: ReactNode;
  classNames?: ClassNames<"more">;
}
```

```tsx
<AvatarGroup max={3} label="Responsáveis">
  {team.map((p) => <Avatar key={p.id} name={p.name} src={p.photo} />)}
</AvatarGroup>
```

- O grupo é só composição: uma config seria o mesmo `map`.
- Raiz `role="group"`. O "+N" sai com `formatCount`, e o nome acessível vem
  da mensagem nova `avatarMore(count)` ("Mais 3 pessoas"), escrita com o
  `formatPlural`.
- A sobreposição é um quarto do lado. O fio de separação é da `--surface`:
  num `Card`, a cor do cartão.

### 3. `Image`

Em `components/content/image/`. A raiz é um `span` em bloco, que vale dentro
de link, botão e parágrafo, e é ela que guarda a proporção (a reserva).

```ts
/** `square` 1:1 · `video` 16:9 · `photo` 4:3 · `portrait` 3:4 · `auto`: a da própria imagem. */
export type ImageAspect = "auto" | "square" | "video" | "photo" | "portrait";

export interface ImageProps
  extends Omit<ComponentProps<"span">, "children" | "onLoad" | "onError">,
    Pick<
      ComponentProps<"img">,
      | "src" | "srcSet" | "sizes" | "width" | "height" | "loading" | "decoding"
      | "fetchPriority" | "crossOrigin" | "referrerPolicy" | "onLoad" | "onError"
    >,
    KitCommonProps {
  /** Obrigatório. `""` quando a imagem é decorativa (o texto ao lado já diz). */
  alt: string;
  /** Proporção da caixa, reservada antes de carregar. Padrão: `auto`. Aceita valor por breakpoint. */
  aspect?: Responsive<ImageAspect>;
  /** Como a imagem ocupa a caixa. Padrão: `cover`. */
  fit?: "cover" | "contain";
  /** Raio. Padrão: `none` (quem contém a imagem recorta). */
  rounded?: KitRounded;
  /** O que aparece sem `src` ou se a imagem falhar. Padrão: placa neutra com o ícone `image`. */
  fallback?: ReactNode;
  classNames?: ClassNames<ImagePart, ImageClassState>;
  slotProps?: { image?: Omit<ComponentProps<"img">, "src" | "srcSet" | "sizes" | "alt"> };
}

export const imageParts = ["image", "fallback"] as const;
export const imageStates = [
  { part: "root", attr: "data-loading", when: "A imagem ainda não carregou." },
  { part: "root", attr: "data-error", when: "Sem `src`, ou o carregamento falhou: a reserva está à vista." },
] as const satisfies readonly StateAttribute<ImagePart>[];
export const imageResponsiveProps = ["aspect"] as const;
```

```tsx
<Image src={product.photo} srcSet={product.photoSet} alt={product.name} aspect="square" rounded="xl" />
<Card media={<Image src={banner} alt="" aspect="video" />} title="Caneca 350 ml" href="/produtos/caneca" />
```

- **Reserva:** com `aspect`, a caixa tem a proporção e o fundo `bg-muted`
  antes da imagem chegar, então nada salta. Com `auto`, vale o `width` e o
  `height` do `<img>`.
- **Entrada:** a imagem vai de transparente a opaca na duração base, com a
  curva de entrada. Com movimento reduzido, os tokens zeram a transição.
- **Erro:** a reserva toma a caixa. Com `alt` não vazio, a reserva é
  `role="img"` com aquele `aria-label`. Erro antes de hidratar (o HTML do
  servidor) é lido num efeito de layout (`complete && naturalWidth === 0`).
- **Padrões:** `loading="lazy"` e `decoding="async"`. Imagem do topo da
  página passa `loading="eager"` e `fetchPriority="high"`.
- **No `Card`:** a `media` já põe o filho em bloco e na largura toda. A
  `Image` entra ali sem mudança no `Card`.

### 4. Capa na `List` em grade (encaixe)

O item ganha o campo `cover`. A E2 já mexe na mídia; esta seção só diz onde
a capa entra.

```ts
interface ListItemContent {
  // …o que a E2 deixar
  /**
   * Capa do cartão na grade: no topo, de ponta a ponta, com o raio do cartão
   * menos o fio. Nas linhas (`simple`, `media`), sem `media`, vira a
   * miniatura na casa da mídia. Em geral uma `Image` com `aspect` e `alt=""`
   * (o título já nomeia o item).
   */
  cover?: ReactNode;
}
```

```tsx
<List
  layout="grid"
  columns={{ base: 2, sm: 3, md: 4 }}
  label="Produtos"
  items={products}
  render={(p) => ({
    id: p.id,
    title: p.name,
    description: p.category,
    href: `/produtos/${p.id}`,
    cover: <Image src={p.photo} alt="" aspect="square" />,
  })}
/>
```

- Na grade, a capa encosta na borda pela mesma variável do respiro do cartão
  (como o `--card-bleed` do `Card`), em qualquer densidade. O raio do topo é
  `calc(var(--radius-xl) - 1px)` (regra do Raio Aninhado).
- Com `layout` por breakpoint (`{ base: "media", md: "grid" }`), o mesmo
  conteúdo serve às duas formas: miniatura nas linhas, capa na grade.
- A parte `cover` entra em `listParts`. Na composição da E2, a peça composta
  é `ListItemCover`.
- O link esticado do título cobre a capa: o clique nela abre o item. No item
  desabilitado, a capa esmaece como a mídia.
- **A conferir na story:** o foco para dentro (`focus-outline-inset`) do
  cartão segue visível sobre a capa. Se não seguir, a capa ganha o recuo do
  contorno.

### 5. `Chip` com `size`

```ts
export type ChipSize = "md" | "lg";
/**
 * Alvo e escala do chip. `md`: o de hoje (a altura sai da densidade). `lg`:
 * a altura do `Button` `lg`, com o conteúdo centrado na linha; para chip
 * tocado no celular. Aceita valor por breakpoint. Padrão: `md`.
 */
size?: Responsive<ChipSize>;
```

```tsx
<Chip size="lg" onClick={() => setRegion(r.id)} selected={r.id === region}>{r.name}</Chip>
<Chip size={{ base: "lg", md: "md" }} href={`/pedidos/${o.id}`} classNames={{ label: "text-code" }}>{o.code}</Chip>
```

- **`size`, não densidade.** A densidade é o respiro que a subárvore herda
  (`inherit`). O tamanho é o alvo da peça, escolhido no uso, como o `size` do
  `Button`. O `md` segue a densidade como hoje. O `lg` fixa a altura e soma a
  densidade só no respiro lateral e no vão.
- **Altura do `lg`:** a tabela do `Button` `lg` (`buttonHeights.lg`). São 48px
  abaixo de `sm`, que com a escala do celular (1,0667) dão 51,2px, e 40px a
  partir de `sm`. É uma tabela só, então chip e botão lado a lado ficam
  alinhados.
- **Centrar sem perder a regra do ícone:** a raiz segue `items-start` (os
  ícones ficam na primeira linha quando o rótulo quebra). O respiro de cima e
  de baixo vira `max(<respiro da densidade>, (<altura> - 1lh - 2px) / 2)`.
  Numa linha, o conteúdo fica no meio. Com quebra, a caixa cresce.
- **Raio:** no `lg`, metade da altura, em `calc` sobre a mesma variável. É
  pílula numa linha e canto de cartão quando quebra, a mesma regra de hoje.
- **Texto:** papel `title` no `lg` (o mesmo do `Button` `lg`). No `stamp`, o
  `lg` só muda a altura, e a letra segue a do carimbo.
- `chipResponsiveProps` passa a `["density", "size"]`. O `size` entra na
  chave `Chip` do `KitDefaults`, e a `ChipGroup` o repassa como faz com a
  `density`.
- **Etiqueta ("tag"):** o carimbo já é a etiqueta pequena em caixa alta, com
  fio: `<Chip variant="stamp" color="neutral" density="compact">AO VIVO</Chip>`.
  Não entra variante `tag`. Com a E7, o carimbo usa o papel `label`, e quem
  quer a etiqueta em mono troca o token do papel.

### 6. `AppBar`: `nav` e `brandHref`

```ts
interface AppBarProps {
  /**
   * Navegação em linha, a partir do breakpoint de celular. `true` lê a `nav`
   * do `AppShell`; uma `NavConfig` própria vence. No celular some (a
   * `BottomNav` e a drawer cuidam). O ativo sai do `activeId` ou da rota
   * (`currentPath`).
   */
  nav?: NavConfig | boolean;
  /** `id` do item da página aberta; sem ele, o do `AppShell` ou o da rota. */
  activeId?: string;
  /** Destino da marca (em geral o início): a marca vira link pelo `linkRenderer`. */
  brandHref?: string;
  slotProps?: { nav?: Omit<ComponentProps<"nav">, "children"> & { hide?: HideValue } };
}
// appBarParts += "nav", "navItem"
export const appBarStates = [
  { part: "navItem", attr: "data-active", when: "A página aberta (o link também traz `aria-current`)." },
  { part: "navItem", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
] as const satisfies readonly StateAttribute<AppBarPart>[];
```

```tsx
<AppShell nav={nav} appBar={<AppBar brand={<Logo />} brandHref="/" nav />} mobileNav={<BottomNav />}>
```

- **Ordem na barra:** botão de menu, marca, `nav`, título, `children`, ações
  e `endButton`.
- **Itens:** a união inteira (K2).
  - O link sai pelo `renderNavLink` (o `target`, o `rel` e o desabilitado com
    motivo já moram lá).
  - A ação é um `<button>` que chama o `onSelect` (com o que a E2 der à
    `NavAction`: `badge`, `disabled`).
  - O grupo abre um menu embaixo. O `FlyoutGroup` sai de `nav-list.tsx` para
    `nav/nav-flyout.tsx`, com `side` por parâmetro.
  - Ícone opcional antes do rótulo. A contagem segue o `NavItemLabel` (nome
    acessível com a contagem).
- **Seções:** viram uma fila só; o título da seção não aparece na barra.
- **Ativo:** `bg-accent`, texto `foreground` em 600, `aria-current="page"` e
  `data-active`, como na `BottomNav`.
- **Visibilidade:** a partir do `mobileBreakpoint`, por CSS (`hideClass`), o
  que é seguro na pré-renderização. `slotProps.nav.hide` troca a faixa (ex.:
  `{ base: true, lg: false }`).
- **Muitos itens:** a fila não quebra nem encolhe. Sem espaço, ela rola na
  horizontal com esmaecimento nas bordas, pelo mecanismo único da E6b (antes
  dela, o `useOverflowEdges` interno). O TSDoc recomenda até cinco itens.
- **Marca como link:** `renderLink(brandHref, brand, …)`, com o foco do kit.
  O nome acessível é o texto da marca ou o `alt` do logo. Em dev, se o link
  ficar sem nome (sem texto, sem `alt`, sem `aria-label`), sai aviso por
  `warnOnce`. A regra de esconder a marca abaixo de `sm` com o botão de menu
  segue.

### 7. `AppShell`: `banner`

```ts
/**
 * Faixa sob a `AppBar`, na largura dela: aviso global (sem conexão,
 * manutenção). Fica presa com a barra quando o documento rola. Quem anuncia
 * é o conteúdo (o `Alert` `warning` já é `role="alert"`).
 */
banner?: ReactNode;
// appShellParts += "banner"
```

```tsx
function Shell({ children }: { children: ReactNode }) {
  const online = useOnline();
  return (
    <AppShell
      appBar={<AppBar brand="Loja" brandHref="/" nav />}
      banner={online ? null : <Alert tone="warning" density="compact" rounded="none" title="Você está sem conexão." />}
      nav={nav}
    >
      {children}
    </AppShell>
  );
}
```

- A caixa do banner fica dentro da região `bar`, depois da barra, e só existe
  com conteúdo. Ela é presa junto com a barra (`scroll="document"`) e entra na
  faixa que a E3 mede: o `--shell-top`, que popovers, toasts e o "voltar ao
  topo" já somam.
- No `inset`, ela é um painel com borda e raio e o mesmo respiro da barra (o `p-1` da região e `mt-1` abaixo da barra: 8px entre os painéis). Sob uma `AppBar` `floating`, acompanha a pílula (margens laterais, `mt-2`, borda e raio), pela variante que a barra registra no shell (`data-app-bar-variant`).

### 8. `Metric` com plural

```ts
interface MetricProps {
  /**
   * Nome do número: texto, nó (com `textValue`, da E3b) ou as formas do
   * plural (`PluralForms`), escolhidas pelo `value`. Nas formas, sem `#`: o
   * número já é o valor.
   */
  label: ReactNode | PluralForms;
}
```

```tsx
<Metric label={{ one: "pedido em aberto", other: "pedidos em aberto" }} value={openOrders} />
```

- A forma sai de `formatPlural(value, label)` do `useFormat`. Sem valor (`—`)
  ou carregando, vale `other`.
- Para separar as formas de um nó React, a regra é "objeto simples com
  `other`, que não é elemento nem lista".
- Com formas, o nome do link e o `messages.metricLoading` usam a forma
  escolhida; o `textValue` não é preciso.
- Uma forma com `#` gera `warnOnce` em dev: o número sairia duas vezes.

## Comportamento

| Peça     | Teclado e ARIA                                                                                                                                | 390 / 820 / 1440                                                                    | Claro e escuro                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Avatar   | Não focável. `alt` na imagem, `role="img"` na reserva, decorativo com `alt=""`.                                                                | O tamanho por breakpoint resolve por CSS.                                           | O par das iniciais vem do `surfaceProps` (AA). O anel é decoração. |
| Grupo    | `role="group"` com `label`; o "+N" com nome por extenso.                                                                                       | A sobreposição não estoura a linha: o grupo é `inline-flex` e não quebra.            | O fio de separação na `--surface`.                                 |
| Image    | `alt` obrigatório; a reserva com erro leva o `alt`.                                                                                            | A proporção por breakpoint é CSS; nada salta.                                       | Reserva `bg-muted` e ícone `muted-foreground` (AA de ícone 3:1).   |
| List     | Igual a hoje: o título é o único focável e o link cobre a capa.                                                                                | A capa encosta na borda em toda densidade; colunas pela largura da lista.           | Sem cor nova.                                                     |
| Chip lg  | O mesmo do chip. O alvo real passa de 44px no celular.                                                                                         | `lg` no celular e `md` na mesa por breakpoint. O rótulo longo quebra; nada é cortado.    | Sem cor nova.                                                     |
| AppBar   | Um Tab por item (padrão de navegação de site, não `toolbar`). O grupo abre com Enter, Espaço e seta para baixo; Esc fecha e devolve o foco.     | Some abaixo de `md`. Em 820, rola na horizontal se não couber. Em 1440, em linha.   | Ativo `bg-accent` com o texto em `foreground` (par já testado).    |
| Banner   | O conteúdo anuncia (o `Alert`).                                                                                                                | Na largura da barra, em toda largura.                                               | O do conteúdo.                                                    |
| Metric   | Sem mudança.                                                                                                                                  | Sem mudança.                                                                        | Sem mudança.                                                      |

## Itens que pedem maquete (o dono aprova antes)

1. **Avatar:** a escala de seis tamanhos, as iniciais, o anel nas três
   espessuras e o grupo com "+N", sobre fundo e sobre cartão, nos dois temas.
2. **Image:** a reserva vazia, a reserva com erro e a entrada.
3. **List em grade com capa:** em 390, 820 e 1440, com e sem `description`, e
   o item selecionado.
4. **Chip `lg`:** ao lado do `Button` `lg`, numa linha e quebrado, com o
   ícone, o fechar e o `stamp`.
5. **AppBar com `nav`:** item ativo, grupo aberto, desabilitado com motivo e
   a fila cheia em 820, nas variantes `docked`, `floating` e `inset`.
6. **Banner** sob a barra, nas mesmas três variantes.

O `Metric` e os helpers não pedem maquete.

## Decisões em aberto (com recomendação)

1. **Escala do Avatar** 24/32/40/64/96/128. **Recomendo** esta: cobre a
   lista (40), o detalhe (64) e o perfil (96 no celular e 128 na mesa). A
   maquete ajusta.
2. **`initials` público.** **Recomendo** que sim: é útil ao app (marca,
   rótulo do rail) e é curto de chamar (regra 11).
3. **Cor do `ring={true}`.** **Recomendo** a marca (`--brand`): o anel é
   marca pequena. A primária fica para a ação.
4. **Cor do fundo das iniciais tirada do nome.** **Recomendo** deixar fora
   agora: um tom de estado no avatar pode ler como estado.
5. **Chip `size` contra degrau de densidade.** **Recomendo** `size`: densidade
   é da subárvore, alvo é do uso.
6. **Altura do Chip `lg`.** O pedido era 52px no celular e 44px na mesa.
   **Recomendo** a tabela do `Button` `lg` (51,2px no celular com a escala e
   40px na mesa), para alinhar com o botão.
7. **"Tag" no Chip.** **Recomendo** o `stamp`, sem variante nova.
8. **`mono` no Chip.** **Recomendo** o papel `code` da E7 em
   `classNames.label`, sem prop.
9. **Quais itens vão na barra.** **Recomendo** a config inteira (ou uma
   própria em `nav`), sem marca por item como o `mobile`.
10. **Fila cheia na barra.** **Recomendo** rolar com esmaecimento, sem botão
    "Mais".
11. **Campo da capa.** **Recomendo** `cover` novo, em vez de um tamanho de
    `media`: o mesmo item serve às linhas e à grade.
12. **Quem cria o `formatPlural`.** **Recomendo** o PR adiantado da E8
    (decisão 17 dela). Sem ele, a task 1 da E6 o cria com o contrato da E8
    §3.1, e a E8 só migra as `messages`. Nunca dois helpers.
13. **`Metric` com o valor primeiro** (`order="value-first"`, pedido do app,
    fora do escopo dado). **Recomendo** incluir: é uma linha de CSS e apaga o
    `flex-col-reverse` do app. A ordem do leitor de tela segue rótulo e
    valor.
14. **`loading="lazy"` como padrão da `Image`.** **Recomendo** que sim.
15. **Anúncio do banner.** **Recomendo** que o conteúdo anuncie (o `Alert`),
    sem região viva na caixa.

## Testes (rápidos; só onde há lógica)

- `lib/initials.test.ts`: os casos abaixo.

  | Entrada                  | Saída  |
  | ------------------------ | ------ |
  | "Maria da Silva"         | "MS"   |
  | "joão"                   | "J"    |
  | "Élio Ávila"             | "ÉÁ"   |
  | "(Ana) Paula"            | "AP"   |
  | "   "                    | ""     |
  | `max: 1`                 | uma letra |
  | "ismail" com `tr`        | "İ"    |

- `lib/format.test.ts` (`formatPlural`): só se a E6 o criar. Os casos são os
  da E8 ("Testes rápidos" de lá), sem repetir.
- `lib/use-online.test.tsx`: o evento `offline` leva a `false` e o `online` a
  `true`; no `renderToString`, `true`.
- `avatar.test.tsx`:
  - sem `src`, as iniciais com `role="img"` e o nome;
  - com `alt=""`, fora da árvore acessível;
  - o grupo com `max` mostra "+N" com o nome por extenso.
- `image.test.tsx`: o evento `error` mostra a reserva com o `alt` e marca
  `data-error`.
- `app-bar.test.tsx`:
  - com `currentPath`, o link da rota tem `aria-current="page"`;
  - `brandHref` desenha o link pelo `linkRenderer` com o nome da marca.
- `metric.test.tsx`: o `value` 1 escolhe `one` e 248 escolhe `other`, e o
  nome do link segue a forma escolhida.
- `helpers.test.ts`: os nomes novos na lista pública.
- Sem e2e. **Stories novas:** `content/avatar.stories.tsx` e
  `content/image.stories.tsx` (Playground, Variantes, Customizado), sem
  `play`.
- Chip `lg`, AppBar com `nav`, banner e List com capa entram como caso nas
  stories que já existem (o quadro `Variantes`), sem story nova e sem `play`.
  É onde a crítica de UX (regra 13) acontece.

## Documentação (mínima)

- TSDoc de toda prop e helper novos, com `@example`.
- **Páginas novas:** `componentes/avatar.doc.tsx` (Avatar e AvatarGroup como
  `members`) e `componentes/image.doc.tsx`.
  - Cada uma com `thumbnail`, as props e um exemplo.
  - As duas entram na categoria `dados` em `componentCategories`, com as
    partes em `partsByKey`.
- **Páginas existentes, só o essencial** (a prop nova e um exemplo):
  `chip.doc.tsx`, `app-bar.doc.tsx`, `app-shell.doc.tsx`, `list.doc.tsx` e
  `metric.doc.tsx`.
- `recursos/utilitarios.mdx`: `initials` e `useOnline`, uma linha e um
  exemplo cada. O `formatPlural` é documentado pela E8.
- `make docs:agent-guide` regrava o guia do consumidor. A tabela do guia
  ganha `Avatar`, `AvatarGroup` e `Image`.
- O resto fica para a E9.

## Tasks (em ordem; arquivos disjuntos onde dá)

1. **Mecanismos públicos.**
   - `lib/initials.ts` e `lib/use-online.ts` (novos) e `helpers.ts`;
   - `lib/icons.tsx` (os papéis `user` e `image`);
   - só sem o PR adiantado da E8: `lib/format.ts` e `lib/use-format.ts`
     (`formatPlural` e `PluralForms`, com o contrato da E8 §3.1);
   - os testes.
2. **Avatar e AvatarGroup** (depois da 1).
   - `components/content/avatar/*`;
   - `primitives/avatar.tsx` (só o TSDoc);
   - `lib/messages.ts` e `lib/messages/en-US.ts` (`avatarMore`);
   - os registros: `src/index.ts`, `lib/kit-defaults.tsx`,
     `lib/kit-defaults-classes.ts`, `apps/docs/app/api/parts.ts` e
     `apps/docs/app/catalog/categories.ts`;
   - a story e a página.
3. **Image** (depois da 2: os mesmos registros).
   - `components/content/image/*`;
   - os registros;
   - a story e a página.
4. **List com capa** (depois da E2 e da 3).
   - `components/data/list/*` (o que a E2 deixar);
   - `list.doc.tsx`.
5. **Chip `size`** (paralela à 2).
   - `components/content/chip/chip.tsx` e `chip-group.tsx`;
   - a story do Chip e `chip.doc.tsx`.
6. **AppBar `nav` e `brandHref`** (paralela à 2).
   - `components/shell/app-bar/*`;
   - `components/shell/nav/nav-flyout.tsx` (novo) e `nav-list.tsx` (a
     extração);
   - a story e `app-bar.doc.tsx`.
7. **AppShell `banner`** (depois da 1, paralela à 6).
   - `components/shell/app-shell/app-shell.tsx`;
   - a story e `app-shell.doc.tsx`.
8. **Metric plural** (depois da 1 e da E3b).
   - `components/data/metric/*`;
   - `metric.doc.tsx`.
9. **Fecho.**
   - `recursos/utilitarios.mdx`;
   - `make docs:agent-guide`;
   - o changeset.

Cada task roda o `make check:fast PATHS=…` dos arquivos dela.

## Changeset previsto

Um `minor` de `@geminexus/reactify`, sem release própria (sai no lote):

- **Componentes novos:** `Avatar`, `AvatarGroup` e `Image`.
- **Helpers novos:** `initials` e `useOnline`. O `formatPlural` entra no
  changeset de quem o criar (o PR adiantado da E8 ou esta entrega).
- **`Chip`:** `size` (`md` ou `lg`, por breakpoint).
- **`AppBar`:** `nav` (em linha a partir do breakpoint de celular) e
  `brandHref`.
- **`AppShell`:** `banner`.
- **`List`:** `cover` no item.
- **`Metric`:** `label` no plural (e `order`, se aprovado).
- **Ícones:** os papéis `user` e `image` em `icons`.
- **Mensagens:** a nova `avatarMore`.

## Critérios de aceite

- O caso comum de cada peça cabe em uma linha (os `@example` acima).
- `<Avatar name="Maria da Silva" />` sem imagem mostra "MS" e é lido como
  "Maria da Silva". Com `alt=""`, não é lido.
- Uma `Image` que falha mostra a reserva no mesmo tamanho, sem salto.
- Na `List` em grade, a capa encosta nas três bordas de cima em toda
  densidade.
- O `Chip` `lg` mede ao menos 44px no celular, com o rótulo de uma linha no
  meio.
- A `AppBar` com `nav` marca o ativo pela rota e some abaixo do breakpoint de
  celular, sem salto no HTML do servidor.
- O banner fica sob a barra e preso com ela em `scroll="document"`.
- `initials` passa os testes acima. O `Metric` e o "+N" usam o
  `formatPlural`, sem helper paralelo.
- AA nos dois temas, nada cortado em 390, 820 e 1440, com a crítica de UX
  feita nas stories.
