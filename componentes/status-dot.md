# StatusDot

Um ponto colorido com o estado de algo e o texto que o diz: online, ao vivo, sincronizando.

```tsx
import { StatusDot } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` (obrigatória) | `ReactNode` | — | O que o ponto diz ("Online", "Sincronizando"). Aparece ao lado do ponto; com `hideLabel`, só o leitor de tela o ouve. A cor nunca é o único sinal. |
| `hideLabel` | `boolean` | `false` | Esconde o texto do rótulo (o ponto no canto de um avatar, numa célula estreita). |
| `color` | `KitColor` | `"success"` | Um tom do kit ou uma cor CSS. Padrão: `"success"`. |
| `pulse` | `boolean` | `false` | Uma onda sai do ponto, em laço: ao vivo, gravando, sincronizando. Padrão: `false`. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | O tamanho do ponto. Padrão: `"md"`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<StatusDotPart>` | — | Classes por parte (`statusDotParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-pulse`: O ponto pulsa (`pulse`): algo acontece agora.
- `classNames.dot`
- `classNames.label`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [StatusDotPart](https://geminexus.github.io/Reactify/api/tipos/StatusDotPart.md).

## Anatomia

- `className`: Raiz
- `classNames.dot`: Ponto
- `classNames.label`: Rótulo

## Guia

### Props

#### Tons

`color` é um tom do kit ou uma cor CSS (padrão `"success"`). O texto ao lado diz o estado: a cor reforça, nunca diz sozinha.

```tsx title="tons.tsx"
import { Stack, StatusDot } from "@geminexus/reactify";

function Tones() {
  return (
    <Stack gap="sm">
      <StatusDot label="Online" />
      <StatusDot label="Ausente" color="warning" />
      <StatusDot label="Offline" color="neutral" />
      <StatusDot label="Falha na sincronização" color="danger" />
    </Stack>
  );
}
```

#### Pulso

`pulse` solta uma onda do ponto, em laço: use só para o que acontece agora (ao vivo, sincronizando, gravando). Mais de um ou dois pulsos na tela disputam a atenção. No movimento reduzido, o ponto fica parado.

```tsx title="pulso.tsx"
import { Stack, StatusDot } from "@geminexus/reactify";

function Pulse() {
  return (
    <Stack gap="sm">
      <StatusDot label="Sincronizando estoque" color="progress" pulse />
      <StatusDot label="Ao vivo" color="danger" pulse size="lg" />
    </Stack>
  );
}
```

### Exemplos

#### Equipe de vendas

No canto do `Avatar` (pelo `badge`), o ponto vai com `hideLabel`: o rótulo fica para o leitor de tela. Na ponta da linha, o mesmo estado por extenso.

```tsx title="equipe-de-vendas.tsx"
import { Avatar, Card, ListItem, StatusDot } from "@geminexus/reactify";

import { sellers, statusOf } from "./equipe";

function SalesTeam() {
  return (
    <Card title="Equipe de vendas" className="w-full max-w-md">
      <ul aria-label="Equipe de vendas" className="m-0 flex list-none flex-col p-0">
        {sellers.map((seller) => {
          const status = statusOf[seller.status];
          return (
            <li key={seller.id}>
              <ListItem
                title={seller.name}
                description={seller.store}
                // O ponto no canto do avatar: o rótulo fica só para o leitor de tela.
                media={
                  <Avatar
                    name={seller.name}
                    badge={<StatusDot label={status.label} color={status.color} hideLabel />}
                  />
                }
                meta={<StatusDot label={status.label} color={status.color} size="sm" />}
              />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
```

```ts title="equipe.ts"
export interface Seller {
  id: string;
  name: string;
  store: string;
  status: "online" | "away" | "offline";
}

export const sellers: Seller[] = [
  { id: "v1", name: "Marina Duarte", store: "Loja Centro", status: "online" },
  { id: "v2", name: "Rafael Lima", store: "Loja Norte", status: "away" },
  { id: "v3", name: "Bianca Souza", store: "Loja Centro", status: "online" },
  { id: "v4", name: "Otávio Reis", store: "Loja Sul", status: "offline" },
];

export const statusOf = {
  online: { label: "Online", color: "success" },
  away: { label: "Ausente", color: "warning" },
  offline: { label: "Offline", color: "neutral" },
} as const;
```

## Acessibilidade

- O `label` é obrigatório: é ele que o leitor de tela lê. Com `hideLabel`, some da tela e continua no texto da página.
- O ponto é decorativo (`aria-hidden`): a cor nunca é o único sinal do estado.
- A troca de estado não é anunciada sozinha: para avisar a pessoa de uma mudança, use o `toast` ou o `useAnnounce`.

## Quando usar e quando não usar

Use para um estado curto ao lado de um nome ou numa linha densa: presença, conexão, ao vivo, sincronização.

- Para o estado com mais peso, ou com ação, use o **Chip**.
- Para o andamento de uma tarefa, use o **Progress**.
- Para a situação de uma linha de tabela, a coluna `status` da **DataTable** já desenha o selo.

## Veja também

- [Chip](https://geminexus.github.io/Reactify/componentes/chip.md)
- [Avatar](https://geminexus.github.io/Reactify/componentes/avatar.md)
- [Progress](https://geminexus.github.io/Reactify/componentes/progress.md)
