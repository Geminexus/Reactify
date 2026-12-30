# Person

Uma pessoa, conta ou empresa em linha: avatar, nome e uma linha de apoio. Para a célula de tabela, a lista de responsáveis e o cartão de perfil.

```tsx
import { Person } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `name` (obrigatória) | `string` | — | Nome da pessoa, da conta ou da empresa: o texto principal e a fonte das iniciais. |
| `description` | `ReactNode` | — | A linha de apoio sob o nome: e-mail, cargo, cidade. Texto longo corta com reticências e abre inteiro na dica (`TruncatedText`); um nó (um link, um `Chip`) só corta. |
| `src` | `string` | — | URL da foto. Sem ela (ou se falhar), as iniciais do `name`. |
| `avatar` | `ReactNode \| false` | — | O avatar no lugar do padrão (um ícone, o logo já pronto); `false` tira o avatar e deixa só o texto. |
| `badge` | `ReactNode` | — | Marca no canto do avatar (presença, contagem): um `StatusDot`, um `Badge`. O estado vai em texto para o leitor de tela (o `label` do `StatusDot`), não só na cor. @example <Person name="Renata Souza" badge={<StatusDot color="success" label="Online" />} /> |
| `color` | `KitColor` | `"neutral"` | Tom do fundo das iniciais: um tom do kit ou uma cor livre. Padrão: `"neutral"`. |
| `size` | `PersonSize` | `"md"` | `sm`: avatar de 32px, para célula de tabela e linha densa. `md` (padrão): 40px. `lg`: 48px, para o topo de um painel. No `layout="vertical"`, o avatar sobe um degrau (48, 64 e 96px). |
| `layout` | `PersonLayout` | `"horizontal"` | `horizontal` (padrão): avatar ao lado do texto. `vertical`: avatar em cima e o texto centrado, para o cartão de perfil. |
| `reverse` | `boolean` | `false` | O avatar no fim da linha, com o texto alinhado ao fim (a pessoa no canto de um cabeçalho). |
| `meta` | `ReactNode` | — | Conteúdo no fim da linha, depois do texto: um `Chip` de papel, a data, um ícone. No `vertical`, fica embaixo. |
| `href` | `string` | — | Destino ao tocar (o perfil): a pessoa inteira vira um link só, pelo `linkRenderer` do `KitProvider`, com o nome como nome do link. |
| `loading` | `boolean` | `false` | Carregando: o esqueleto com a mesma caixa (avatar e duas linhas), sem salto ao chegar. |
| `classNames` | `ClassNames<PersonPart>` | — | Classes por parte (`personParts`); somam às do kit e às dos padrões. |
| `slotProps` | `SlotProps<PersonSlotProps>` | — | Props das subpeças (`PersonSlotProps`): o `Avatar` em `avatar`. |
| `ref` | `Ref<HTMLDivElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-layout` (`"horizontal" | "vertical"`): A forma em vigor (`layout`).
  - `data-size` (`"sm" | "md" | "lg"`): O tamanho (`size`).
  - `data-reverse`: O avatar vai para o fim da linha (`reverse`).
  - `data-loading`: Carregando: o esqueleto no lugar da pessoa.
- `classNames.avatar`
- `classNames.body`
- `classNames.name`
- `classNames.description`
- `classNames.meta`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [PersonLayout](https://geminexus.github.io/Reactify/api/tipos/PersonLayout.md), [PersonPart](https://geminexus.github.io/Reactify/api/tipos/PersonPart.md), [PersonSize](https://geminexus.github.io/Reactify/api/tipos/PersonSize.md), [PersonSlotProps](https://geminexus.github.io/Reactify/api/tipos/PersonSlotProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Anatomia

- `className`: Raiz
- `classNames.avatar`: Avatar
- `classNames.body`: Coluna do texto
- `classNames.name`: Nome
- `classNames.description`: Linha de apoio
- `classNames.meta`: Fim da linha (meta)

## Guia

### Props

#### Tamanho

`size` muda o avatar e o texto juntos: `sm` (32px) para célula de tabela e linha densa, `md` (padrão `"md"`, 40px) para a linha comum e `lg` (48px) para o topo de um painel. O avatar sai do `name` (as iniciais) ou do `src`, e é decorativo: o nome já está escrito ao lado. Sem `description`, o nome fica centrado na altura do avatar.

```tsx title="tamanhos.tsx"
import { Person, Stack } from "@geminexus/reactify";

function PersonSizes() {
  return (
    <Stack gap="lg">
      {/* `sm` para a célula de tabela, `md` (padrão) para a linha comum e
          `lg` para o topo de um painel. */}
      <Person size="sm" name="Renata Souza" description="renata@lojaaurora.com.br" />
      <Person name="Renata Souza" description="renata@lojaaurora.com.br" />
      <Person size="lg" name="Renata Souza" description="Gerente da Loja Aurora" />
      {/* Sem descrição, o nome fica centrado na altura do avatar. */}
      <Person name="Renata Souza" />
    </Stack>
  );
}
```

#### Presença e fim da linha

`badge` põe uma marca no canto do avatar (um `StatusDot` de presença, um `Badge` de contagem); o estado vai em texto para o leitor de tela, não só na cor. `meta` é o que fica no fim da linha: o papel, a data, um ícone. O nome e o e-mail longos cortam com reticências antes do `meta` e abrem inteiros na dica, no mouse e no foco.

```tsx title="presenca-e-meta.tsx"
import { Chip, Person, Stack, StatusDot } from "@geminexus/reactify";

import { team } from "./equipe";

function PresenceAndMeta() {
  return (
    <Stack gap="md" className="w-full max-w-md">
      {team.map((member) => (
        <Person
          key={member.id}
          name={member.name}
          description={member.email}
          // A presença vai em texto para o leitor de tela, não só na cor.
          badge={
            <StatusDot
              color={member.online ? "success" : "neutral"}
              label={member.online ? "Online" : "Ausente"}
              hideLabel
            />
          }
          // No fim da linha: o papel da pessoa. O nome longo corta antes dele.
          meta={<Chip variant="tonal">{member.role}</Chip>}
        />
      ))}
    </Stack>
  );
}
```

```ts title="equipe.ts"
export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  online: boolean;
  openOrders: number;
}

// A equipe da loja; a foto fica de fora de propósito: as iniciais são o padrão.
export const team: Member[] = [
  {
    id: "u1",
    name: "Renata Souza",
    email: "renata@lojaaurora.com.br",
    role: "Gerente",
    online: true,
    openOrders: 12,
  },
  {
    id: "u2",
    name: "Diego Martins",
    email: "diego@lojaaurora.com.br",
    role: "Entregas",
    online: true,
    openOrders: 7,
  },
  {
    id: "u3",
    name: "Lúcia Andrade de Albuquerque Figueiredo",
    email: "lucia.andrade.figueiredo@lojaaurora.com.br",
    role: "Financeiro",
    online: false,
    openOrders: 3,
  },
  {
    id: "u4",
    name: "Paulo Nogueira",
    email: "paulo@lojaaurora.com.br",
    role: "Estoque",
    online: false,
    openOrders: 0,
  },
];
```

#### Cartão de perfil

`layout="vertical"` empilha: avatar em cima, um degrau maior (48, 64 e 96px), e o texto centrado, com o `meta` embaixo. É a forma do cartão de perfil e do topo de uma página de pessoa.

```tsx title="cartao-de-perfil.tsx"
import { Button, Card, Grid, Person } from "@geminexus/reactify";
import { MailIcon } from "lucide-react";

import { team } from "./equipe";

function ProfileCards() {
  return (
    <Grid minItemWidth="14rem" gap="md" className="w-full">
      {team.slice(0, 3).map((member) => (
        <Card key={member.id} align="center">
          {/* `vertical`: avatar em cima e texto centrado; o avatar sobe um degrau. */}
          <Person
            layout="vertical"
            size="md"
            name={member.name}
            description={member.role}
            meta={`${member.openOrders} pedidos em aberto`}
          />
          <Button
            block
            variant="outlined"
            color="neutral"
            prependIcon={<MailIcon aria-hidden />}
            href={`mailto:${member.email}`}
          >
            Enviar e-mail
          </Button>
        </Card>
      ))}
    </Grid>
  );
}
```

```ts title="equipe.ts"
export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  online: boolean;
  openOrders: number;
}

// A equipe da loja; a foto fica de fora de propósito: as iniciais são o padrão.
export const team: Member[] = [
  {
    id: "u1",
    name: "Renata Souza",
    email: "renata@lojaaurora.com.br",
    role: "Gerente",
    online: true,
    openOrders: 12,
  },
  {
    id: "u2",
    name: "Diego Martins",
    email: "diego@lojaaurora.com.br",
    role: "Entregas",
    online: true,
    openOrders: 7,
  },
  {
    id: "u3",
    name: "Lúcia Andrade de Albuquerque Figueiredo",
    email: "lucia.andrade.figueiredo@lojaaurora.com.br",
    role: "Financeiro",
    online: false,
    openOrders: 3,
  },
  {
    id: "u4",
    name: "Paulo Nogueira",
    email: "paulo@lojaaurora.com.br",
    role: "Estoque",
    online: false,
    openOrders: 0,
  },
];
```

### Exemplos

#### Na célula da tabela

Na `DataTable`, a pessoa entra pelo `cell` da coluna, no `sm`. Com `href`, a pessoa inteira é um link só (o `linkRenderer` do `KitProvider`), com o nome como nome do link.

```tsx title="na-tabela.tsx"
import { DataTable, Person, type ColumnConfig } from "@geminexus/reactify";

import { team, type Member } from "./equipe";

const columns: ColumnConfig<Member>[] = [
  {
    id: "name",
    header: "Pessoa",
    priority: 1,
    // A pessoa na célula: `sm` acompanha a altura da linha, e o `href` leva
    // ao perfil pelo link do app.
    cell: (member) => (
      <Person
        size="sm"
        name={member.name}
        description={member.email}
        href={`/equipe/${member.id}`}
      />
    ),
  },
  { id: "role", header: "Área", priority: 2 },
  { id: "openOrders", header: "Pedidos em aberto", type: "number", priority: 2 },
];

function TeamTable() {
  return (
    <DataTable
      aria-label="Equipe da loja"
      className="w-full"
      items={team}
      getItemId={(member) => member.id}
      columns={columns}
    />
  );
}
```

```ts title="equipe.ts"
export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  online: boolean;
  openOrders: number;
}

// A equipe da loja; a foto fica de fora de propósito: as iniciais são o padrão.
export const team: Member[] = [
  {
    id: "u1",
    name: "Renata Souza",
    email: "renata@lojaaurora.com.br",
    role: "Gerente",
    online: true,
    openOrders: 12,
  },
  {
    id: "u2",
    name: "Diego Martins",
    email: "diego@lojaaurora.com.br",
    role: "Entregas",
    online: true,
    openOrders: 7,
  },
  {
    id: "u3",
    name: "Lúcia Andrade de Albuquerque Figueiredo",
    email: "lucia.andrade.figueiredo@lojaaurora.com.br",
    role: "Financeiro",
    online: false,
    openOrders: 3,
  },
  {
    id: "u4",
    name: "Paulo Nogueira",
    email: "paulo@lojaaurora.com.br",
    role: "Estoque",
    online: false,
    openOrders: 0,
  },
];
```

#### Responsáveis, com carregando

`loading` troca a pessoa pelo esqueleto na mesma caixa (avatar e duas linhas): nada salta quando os dados chegam. Clique em recarregar.

```tsx title="responsaveis.tsx"
import { Button, List, ListItem, Person } from "@geminexus/reactify";
import { useState } from "react";

import { team } from "./equipe";

function Assignees() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <List
        label="Responsáveis pelo pedido PED-1042"
        items={team.slice(0, 3)}
        getItemId={(member) => member.id}
        renderItem={(member) => (
          <ListItem
            title={
              // Carregando, o esqueleto ocupa a mesma caixa: nada salta ao chegar.
              <Person
                loading={loading}
                name={member.name}
                description={member.role}
                meta={member.online ? "Agora" : "Há 2 h"}
              />
            }
          />
        )}
      />
      <Button
        variant="outlined"
        color="neutral"
        className="self-start"
        onClick={() => {
          setLoading(true);
          setTimeout(() => setLoading(false), 1500);
        }}
      >
        Recarregar a equipe
      </Button>
    </div>
  );
}
```

```ts title="equipe.ts"
export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  online: boolean;
  openOrders: number;
}

// A equipe da loja; a foto fica de fora de propósito: as iniciais são o padrão.
export const team: Member[] = [
  {
    id: "u1",
    name: "Renata Souza",
    email: "renata@lojaaurora.com.br",
    role: "Gerente",
    online: true,
    openOrders: 12,
  },
  {
    id: "u2",
    name: "Diego Martins",
    email: "diego@lojaaurora.com.br",
    role: "Entregas",
    online: true,
    openOrders: 7,
  },
  {
    id: "u3",
    name: "Lúcia Andrade de Albuquerque Figueiredo",
    email: "lucia.andrade.figueiredo@lojaaurora.com.br",
    role: "Financeiro",
    online: false,
    openOrders: 3,
  },
  {
    id: "u4",
    name: "Paulo Nogueira",
    email: "paulo@lojaaurora.com.br",
    role: "Estoque",
    online: false,
    openOrders: 0,
  },
];
```

## Acessibilidade

- O avatar é decorativo (`alt` vazio): o leitor de tela lê o nome e a linha de apoio uma vez, sem repetir as iniciais.
- A marca de presença do `badge` precisa de texto: o `label` do `StatusDot` (com `hideLabel`, só o leitor de tela o ouve).
- Com `href`, há um link só, que envolve o avatar e o texto. Não ponha outro controle dentro do `meta` nesse caso: link dentro de link é inválido.
- O texto cortado vira parada de Tab e abre inteiro na dica, no mouse e no foco.
- Carregando, a raiz leva `aria-busy`.

## Quando usar e quando não usar

Use onde uma pessoa (ou conta, cliente, empresa) aparece com o nome: a célula de tabela, a lista de responsáveis, o autor de um comentário, o cartão de perfil.

- Só a foto, sem o nome ao lado: use o **Avatar** (ou o `AvatarGroup` para várias).
- A conta de quem está logado, com as ações dela: use o **UserMenu**.
- Uma linha de lista com título, descrição e ações já é o **ListItem**: a `Person` entra no `title` dele quando a linha é de uma pessoa.

## Veja também

- [Avatar](https://geminexus.github.io/Reactify/componentes/avatar.md)
- [UserMenu](https://geminexus.github.io/Reactify/componentes/user-menu.md)
- [ListItem](https://geminexus.github.io/Reactify/componentes/list.md#list-item)
- [StatusDot](https://geminexus.github.io/Reactify/componentes/status-dot.md)
