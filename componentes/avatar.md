# Avatar

Foto de uma pessoa ou marca, com as iniciais do nome de reserva sem imagem, enquanto carrega e se falhar. Tem anel, marca no canto e o grupo com +N.

```tsx
import { Avatar, AvatarGroup } from "@geminexus/reactify";
```

## API

### Avatar

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `name` | `string` | — | Nome da pessoa ou da marca: nome acessível e fonte das iniciais. |
| `src` | `string` | — | URL da foto. Sem ela (ou enquanto carrega, ou se falhar), aparece a reserva. |
| `srcSet` | `string` | — | As versões da foto por densidade ou largura, como no `<img>`. |
| `sizes` | `string` | — | A largura de exibição de cada versão do `srcSet`, como no `<img>`. |
| `alt` | `string` | — | Texto alternativo. Padrão: `name`. `""` deixa o avatar decorativo (fora do leitor de tela), para quando o nome já está escrito ao lado. |
| `size` (aceita breakpoint) | `Responsive<AvatarSize> \| number` | `"md"` | Lado do quadrado (ou do círculo): `xs` 24px, `sm` 32, `md` 40, `lg` 64, `xl` 96, `2xl` 128, `3xl` 160 e `4xl` 192. Aceita valor por breakpoint (`{ base: "xl", md: "2xl" }`). Um número é o lado em px, para o caso livre (`56`), seguindo a escala do kit como os nomeados; sem breakpoint. Dentro de um `AvatarGroup`, o do grupo vale quando o avatar não diz o seu. |
| `href` | `string` | — | Destino ao tocar no avatar (o perfil da pessoa): o avatar vira o link, pelo `linkRenderer` do `KitProvider`, com o nome dele (`alt`/`name`) como nome do link e o anel de foco no raio do avatar. |
| `ring` | `boolean \| KitColor` | — | Anel em volta, afastado por um fio da cor da superfície. `true`: a cor da marca (`--brand`); um tom do kit usa o sólido dele, e uma cor livre, ela mesma. |
| `color` | `KitColor` | `"neutral"` | Tom do fundo das iniciais: um tom do kit ou uma cor livre, na superfície do `variant`. No `tonal` com cor livre, o texto sai na própria cor sobre ela clareada: o AA desse par fica com o app (o `flat` escolhe preto ou branco pelo contraste). |
| `variant` | `AvatarVariant` | `"tonal"` | Superfície da reserva: `tonal` (o par apagado do `color`), `flat` (a cor cheia, para a amostra de uma cor da marca) ou `solo` (o fundo neutro `muted`, com o `color` só nas iniciais). |
| `rounded` | `KitRounded` | `"full"` | Raio. `md` ou `xl` para o logo de uma marca. |
| `fallback` | `Slot<AvatarFallbackVars>` | — | O que aparece sem imagem, enquanto ela carrega e se ela falhar. Padrão: as iniciais de `name`; sem nome, o ícone `user` do `KitProvider`. Em função, recebe `{ name, initials }` e o `renderDefault` (para somar algo às iniciais). O nome acessível continua o `alt`. |
| `badge` | `ReactNode` | — | Marca no canto do fim (presença, contagem), num anel da superfície. O estado vai em texto, não só na cor (um `sr-only` com "Online"). A posição segue a prop `rounded` (na borda do círculo com `full`, no canto com os outros): com o raio mudado só por `className`, passe também `rounded`. |
| `classNames` | `ClassNames<AvatarPart, AvatarClassState>` | — | Classes por parte (`avatarParts`): `image` (a foto), `fallback` (a reserva) e `badge` (a casa da marca). Cada parte aceita texto ou função do estado (`AvatarClassState`). A raiz segue no `className`. |
| `slotProps` | `SlotProps<AvatarSlotProps>` | — | Props das subpeças (`AvatarSlotProps`): o `<img>` em `image`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-fallback`: A reserva está à vista (sem `src`, carregando ou com erro).
- `classNames.image`
- `classNames.fallback`
- `classNames.badge`
- `classNames.link`

Tipos do kit citados: [AvatarClassState](https://geminexus.github.io/Reactify/api/tipos/AvatarClassState.md), [AvatarFallbackVars](https://geminexus.github.io/Reactify/api/tipos/AvatarFallbackVars.md), [AvatarPart](https://geminexus.github.io/Reactify/api/tipos/AvatarPart.md), [AvatarSize](https://geminexus.github.io/Reactify/api/tipos/AvatarSize.md), [AvatarSlotProps](https://geminexus.github.io/Reactify/api/tipos/AvatarSlotProps.md), [AvatarVariant](https://geminexus.github.io/Reactify/api/tipos/AvatarVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [Slot](https://geminexus.github.io/Reactify/api/tipos/Slot.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

### AvatarGroup

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `max` | `number` | — | Quantos avatares aparecem; o resto vira "+N", com o nome por extenso ("Mais 3 pessoas", a mensagem `avatarMore`). Padrão: todos. |
| `size` (aceita breakpoint) | `Responsive<AvatarSize>` | `"md"` | Tamanho de todos os avatares do grupo (e do "+N"); o do avatar vence. Aceita valor por breakpoint. |
| `label` | `string` | — | Nome acessível do grupo ("Responsáveis"). |
| `children` (obrigatória) | `ReactNode` | — | Os `Avatar` do grupo, na ordem em que aparecem. |
| `classNames` | `ClassNames<AvatarGroupPart>` | — | Classes por parte (`avatarGroupParts`): `more` (o "+N"). A raiz segue no `className`. |
| `slots` | `Slots<AvatarGroupSlots>` | — | Conteúdo do "+N" (`more`). O kit mantém a casa redonda no tamanho do grupo; o padrão (`renderDefault`) é o texto "+N" lido por extenso. Para torná-lo acionável, embrulhe o padrão num botão: o nome dele vem do anúncio. Dê ao botão `size-full rounded-full` para ele ocupar a casa inteira: a área de toque passa a ser o círculo, não só o texto "+N". @example slots={{ more: ({ hidden }, renderDefault) => ( <button type="button" className="size-full rounded-full" onClick={() => abrir(hidden)} > {renderDefault()} </button> ) }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

- `slots.more`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<AvatarGroupMoreVars>`

#### Partes

- `classNames.more`

Tipos do kit citados: [AvatarGroupMoreVars](https://geminexus.github.io/Reactify/api/tipos/AvatarGroupMoreVars.md), [AvatarGroupPart](https://geminexus.github.io/Reactify/api/tipos/AvatarGroupPart.md), [AvatarGroupSlots](https://geminexus.github.io/Reactify/api/tipos/AvatarGroupSlots.md), [AvatarSize](https://geminexus.github.io/Reactify/api/tipos/AvatarSize.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Peças

### AvatarGroup

Avatares lado a lado, cada um entrando um quarto do lado sobre o anterior. Com `max`, o resto vira "+N", lido por extenso ("Mais 3 pessoas"); `size` vale para todos, e o do avatar vence. O slot `more` troca o "+N" ou o torna acionável (abrir a lista dos ocultos), mantendo o nome por extenso.

```tsx title="grupo.tsx"
import { Avatar, AvatarGroup } from "@geminexus/reactify";

import { people } from "./people";

function Team() {
  return (
    <div className="flex flex-col gap-4">
      {/* Três à vista e o "+3", lido como "Mais 3 pessoas". */}
      <AvatarGroup max={3} label="Responsáveis">
        {people.map((person) => (
          <Avatar key={person.id} name={person.name} src={person.photo} />
        ))}
      </AvatarGroup>
      {/* No `sm`, as iniciais ficam numa letra só: o vizinho cobriria a segunda. */}
      <AvatarGroup size="sm" label="Equipe da entrega">
        {people.slice(0, 4).map((person) => (
          <Avatar key={person.id} name={person.name} />
        ))}
      </AvatarGroup>
    </div>
  );
}
```

```ts title="people.ts"
// Retratos ilustrados em SVG (data URI), para o exemplo não depender de rede.
// No app, `photo` é a URL da foto da pessoa.
const portrait = (background: string, skin: string, hair: string, shirt: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/><path d="M14 96c3-21 17-31 34-31s31 10 34 31z" fill="${shirt}"/><rect x="41" y="50" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="39" r="18" fill="${skin}"/><path d="M29 38c0-14 9-22 20-22s19 8 19 21c-5-7-12-10-21-10-7 0-13 4-18 11z" fill="${hair}"/></svg>`,
  )}`;

export interface Person {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export const people: Person[] = [
  {
    id: "maria",
    name: "Maria da Silva",
    role: "Compras",
    photo: portrait("#DCE7F3", "#E9B99A", "#5B3A29", "#3D6FA8"),
  },
  { id: "joao", name: "João Pereira", role: "Logística" },
  {
    id: "ana",
    name: "Ana Paula Ferreira",
    role: "Financeiro",
    photo: portrait("#EFE3D3", "#C98E6B", "#1F1A17", "#B0603F"),
  },
  { id: "carlos", name: "Carlos Eduardo Lima", role: "Vendas" },
  {
    id: "beatriz",
    name: "Beatriz Rocha",
    role: "Atendimento",
    photo: portrait("#E2EEDF", "#F1C7A8", "#A0522D", "#4F7F52"),
  },
  { id: "elio", name: "Élio Ávila", role: "Estoque" },
];

/** Uma imagem que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
```

[API do AvatarGroup](https://geminexus.github.io/Reactify/api/AvatarGroup.md)

## Guia

### Props

#### Tamanhos

O padrão é `"md"`: 24, 32, 40, 64, 96 e 128 px, crescendo com a escala do celular. Aceita valor por breakpoint (`{ base: "xl", md: "2xl" }`).

```tsx title="tamanhos.tsx"
import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

const sizes = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;
const [maria, joao] = people;

function Sizes() {
  return (
    <div className="flex flex-wrap items-end gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Avatar name={maria.name} src={maria.photo} size={size} />
          {/* Sem foto: as iniciais, com a letra a 40% do lado. */}
          <Avatar name={joao.name} size={size} />
          <span className="text-meta text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  );
}
```

```ts title="people.ts"
// Retratos ilustrados em SVG (data URI), para o exemplo não depender de rede.
// No app, `photo` é a URL da foto da pessoa.
const portrait = (background: string, skin: string, hair: string, shirt: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/><path d="M14 96c3-21 17-31 34-31s31 10 34 31z" fill="${shirt}"/><rect x="41" y="50" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="39" r="18" fill="${skin}"/><path d="M29 38c0-14 9-22 20-22s19 8 19 21c-5-7-12-10-21-10-7 0-13 4-18 11z" fill="${hair}"/></svg>`,
  )}`;

export interface Person {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export const people: Person[] = [
  {
    id: "maria",
    name: "Maria da Silva",
    role: "Compras",
    photo: portrait("#DCE7F3", "#E9B99A", "#5B3A29", "#3D6FA8"),
  },
  { id: "joao", name: "João Pereira", role: "Logística" },
  {
    id: "ana",
    name: "Ana Paula Ferreira",
    role: "Financeiro",
    photo: portrait("#EFE3D3", "#C98E6B", "#1F1A17", "#B0603F"),
  },
  { id: "carlos", name: "Carlos Eduardo Lima", role: "Vendas" },
  {
    id: "beatriz",
    name: "Beatriz Rocha",
    role: "Atendimento",
    photo: portrait("#E2EEDF", "#F1C7A8", "#A0522D", "#4F7F52"),
  },
  { id: "elio", name: "Élio Ávila", role: "Estoque" },
];

/** Uma imagem que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
```

#### Reserva

Sem foto, enquanto ela carrega e se ela falhar, aparecem as iniciais do `name` (no tom de `color`); sem nome, o ícone `user` do provider. `fallback` troca a reserva (em função, recebe as iniciais e o `renderDefault`), `variant="flat"` pinta a cor cheia (a amostra de uma cor) e `rounded` desenha o logo de uma marca. Num `AvatarGroup` no `xs` ou no `sm`, as iniciais ficam numa letra só. A foto carrega preguiçosa: só baixa quando o avatar chega a 300px da área visível, e até lá a reserva fica à vista (numa fileira de 12 avatares, só os da tela pedem a foto). No avatar do topo da página, passe `slotProps={{ image: { loading: "eager", fetchPriority: "high" } }}` para baixar na hora.

```tsx title="reserva.tsx"
import { Avatar } from "@geminexus/reactify";

import { brokenPhoto, people } from "./people";

const [maria, joao] = people;

function Fallbacks() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name={maria.name} src={maria.photo} size="lg" />
      {/* Sem `src`: as iniciais do nome. */}
      <Avatar name={joao.name} size="lg" color="primary" />
      {/* A foto que falha mostra as iniciais no mesmo tamanho. */}
      <Avatar name={maria.name} src={brokenPhoto} size="lg" />
      {/* Sem nome: o ícone `user` do provider, com o `alt` como nome. */}
      <Avatar alt="Cliente sem cadastro" size="lg" />
      {/* O logo de uma marca: raio em vez de círculo. */}
      <Avatar name="Mercado Central" size="lg" rounded="xl" color="success" />
      {/* A amostra de uma cor: `flat` pinta a cor cheia. */}
      <Avatar name="Azul oceano" size="lg" variant="flat" color="#1d4ed8" />
    </div>
  );
}
```

```ts title="people.ts"
// Retratos ilustrados em SVG (data URI), para o exemplo não depender de rede.
// No app, `photo` é a URL da foto da pessoa.
const portrait = (background: string, skin: string, hair: string, shirt: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/><path d="M14 96c3-21 17-31 34-31s31 10 34 31z" fill="${shirt}"/><rect x="41" y="50" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="39" r="18" fill="${skin}"/><path d="M29 38c0-14 9-22 20-22s19 8 19 21c-5-7-12-10-21-10-7 0-13 4-18 11z" fill="${hair}"/></svg>`,
  )}`;

export interface Person {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export const people: Person[] = [
  {
    id: "maria",
    name: "Maria da Silva",
    role: "Compras",
    photo: portrait("#DCE7F3", "#E9B99A", "#5B3A29", "#3D6FA8"),
  },
  { id: "joao", name: "João Pereira", role: "Logística" },
  {
    id: "ana",
    name: "Ana Paula Ferreira",
    role: "Financeiro",
    photo: portrait("#EFE3D3", "#C98E6B", "#1F1A17", "#B0603F"),
  },
  { id: "carlos", name: "Carlos Eduardo Lima", role: "Vendas" },
  {
    id: "beatriz",
    name: "Beatriz Rocha",
    role: "Atendimento",
    photo: portrait("#E2EEDF", "#F1C7A8", "#A0522D", "#4F7F52"),
  },
  { id: "elio", name: "Élio Ávila", role: "Estoque" },
];

/** Uma imagem que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
```

#### Anel e marca

`ring` desenha o anel afastado por um fio da superfície: `true` na cor da marca, um tom no sólido dele. `badge` põe uma marca no canto do fim; diga o estado em texto (`sr-only`), não só na cor. A posição segue a prop `rounded` (na borda do círculo ou no canto): com o raio mudado por `className`, passe também `rounded`.

```tsx title="anel.tsx"
import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

const [, , ana, carlos] = people;

function RingAndBadge() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {/* `ring` sozinho: a cor da marca, afastada por um fio da superfície. */}
      <Avatar name={ana.name} src={ana.photo} size="xl" ring />
      <Avatar name={carlos.name} size="xl" ring="progress" />
      {/* A presença vai em texto, não só na cor. */}
      <Avatar
        name={ana.name}
        src={ana.photo}
        size="lg"
        badge={
          <span className="block size-3.5 rounded-full bg-state-success-solid">
            <span className="sr-only">Online</span>
          </span>
        }
      />
    </div>
  );
}
```

```ts title="people.ts"
// Retratos ilustrados em SVG (data URI), para o exemplo não depender de rede.
// No app, `photo` é a URL da foto da pessoa.
const portrait = (background: string, skin: string, hair: string, shirt: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/><path d="M14 96c3-21 17-31 34-31s31 10 34 31z" fill="${shirt}"/><rect x="41" y="50" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="39" r="18" fill="${skin}"/><path d="M29 38c0-14 9-22 20-22s19 8 19 21c-5-7-12-10-21-10-7 0-13 4-18 11z" fill="${hair}"/></svg>`,
  )}`;

export interface Person {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export const people: Person[] = [
  {
    id: "maria",
    name: "Maria da Silva",
    role: "Compras",
    photo: portrait("#DCE7F3", "#E9B99A", "#5B3A29", "#3D6FA8"),
  },
  { id: "joao", name: "João Pereira", role: "Logística" },
  {
    id: "ana",
    name: "Ana Paula Ferreira",
    role: "Financeiro",
    photo: portrait("#EFE3D3", "#C98E6B", "#1F1A17", "#B0603F"),
  },
  { id: "carlos", name: "Carlos Eduardo Lima", role: "Vendas" },
  {
    id: "beatriz",
    name: "Beatriz Rocha",
    role: "Atendimento",
    photo: portrait("#E2EEDF", "#F1C7A8", "#A0522D", "#4F7F52"),
  },
  { id: "elio", name: "Élio Ávila", role: "Estoque" },
];

/** Uma imagem que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
```

### Exemplos

#### Lista de clientes

Com o nome escrito ao lado, `alt=""` deixa o avatar decorativo: o leitor de tela não lê o nome duas vezes.

```tsx title="clientes.tsx"
import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

function Customers() {
  return (
    <ul className="flex max-w-sm flex-col divide-y divide-border">
      {people.map((person) => (
        <li key={person.id} className="flex items-center gap-3 py-2">
          {/* O nome está ao lado: `alt=""` tira o avatar do leitor de tela. */}
          <Avatar name={person.name} src={person.photo} alt="" />
          <div className="flex min-w-0 flex-col">
            <span className="text-ui">{person.name}</span>
            <span className="text-meta text-muted-foreground">{person.role}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
```

```ts title="people.ts"
// Retratos ilustrados em SVG (data URI), para o exemplo não depender de rede.
// No app, `photo` é a URL da foto da pessoa.
const portrait = (background: string, skin: string, hair: string, shirt: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/><path d="M14 96c3-21 17-31 34-31s31 10 34 31z" fill="${shirt}"/><rect x="41" y="50" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="39" r="18" fill="${skin}"/><path d="M29 38c0-14 9-22 20-22s19 8 19 21c-5-7-12-10-21-10-7 0-13 4-18 11z" fill="${hair}"/></svg>`,
  )}`;

export interface Person {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export const people: Person[] = [
  {
    id: "maria",
    name: "Maria da Silva",
    role: "Compras",
    photo: portrait("#DCE7F3", "#E9B99A", "#5B3A29", "#3D6FA8"),
  },
  { id: "joao", name: "João Pereira", role: "Logística" },
  {
    id: "ana",
    name: "Ana Paula Ferreira",
    role: "Financeiro",
    photo: portrait("#EFE3D3", "#C98E6B", "#1F1A17", "#B0603F"),
  },
  { id: "carlos", name: "Carlos Eduardo Lima", role: "Vendas" },
  {
    id: "beatriz",
    name: "Beatriz Rocha",
    role: "Atendimento",
    photo: portrait("#E2EEDF", "#F1C7A8", "#A0522D", "#4F7F52"),
  },
  { id: "elio", name: "Élio Ávila", role: "Estoque" },
];

/** Uma imagem que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
```

## Acessibilidade

- Com foto, o nome acessível é o `alt` (padrão: `name`). Sem foto, a reserva é uma imagem com esse nome, e as iniciais ficam fora da leitura.
- Com `alt=""`, o avatar sai da árvore acessível; sem `name` nem `alt`, o kit avisa em dev.
- O grupo é um `group` com o nome de `label`, e o "+N" é lido como "Mais N pessoas" (a mensagem `avatarMore`).
- A raiz leva `ref` e as props nativas, e expõe `data-fallback` enquanto a reserva está à vista.

## Quando usar e quando não usar

Use para a foto de uma pessoa ou o logo de uma marca numa lista, num cabeçalho ou num perfil, e o grupo para os responsáveis por um registro.

- Para uma imagem de conteúdo (produto, capa), use a **Image**.
- Para um estado, use o **Chip**: a cor do avatar não diz estado.

## Veja também

- [List](https://geminexus.github.io/Reactify/componentes/list.md)
- [Chip](https://geminexus.github.io/Reactify/componentes/chip.md)
