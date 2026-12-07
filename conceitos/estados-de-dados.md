# Estados de dados

Carregando, vazio, erro e sem acesso a partir do estado da busca, com o QueryState, a List e a DataTable.

Toda tela que busca dados tem os mesmos estados. O kit os desenha a partir do estado da busca, num formato só (`DataStateInput`): o resultado do TanStack Query serve direto.

## `QueryState`

O `QueryState` decide o que a tela mostra: o esqueleto enquanto carrega, o erro com "Tentar de novo", o vazio com a ação que resolve, o "sem acesso" no 403 ou o conteúdo. Troque o estado da busca no exemplo.

### Os estados de uma busca

```tsx title="query-state.tsx"
import {
  Card,
  ChipGroup,
  List,
  QueryState,
  toast,
  useFormat,
  type DataStateInput,
} from "@geminexus/reactify";
import { InboxIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { orders, type Order } from "./pedidos";

const scenarios = [
  { value: "success", label: "Com pedidos" },
  { value: "pending", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
  { value: "forbidden", label: "Sem acesso" },
];

// O que uma busca devolveria em cada cenário. O kit lê do erro só o
// `status` (403 é "sem acesso") e o `detail`; a `message` crua nunca aparece.
function queryOf(scenario: string, refetch: () => void): DataStateInput<Order[]> {
  switch (scenario) {
    case "pending":
      return { status: "pending" };
    case "empty":
      return { status: "success", data: [] };
    case "error":
      return {
        status: "error",
        error: { status: 503, detail: "O servidor de pedidos não respondeu." },
        refetch,
      };
    case "forbidden":
      return { status: "error", error: { status: 403 } };
    default:
      return { status: "success", data: orders };
  }
}

function OrdersQuery() {
  const { formatDate, formatNumber } = useFormat();
  const [scenario, setScenario] = useState(["success"]);
  // "Tentar de novo" busca outra vez: carrega e volta com os pedidos.
  const refetch = () => {
    setScenario(["pending"]);
    setTimeout(() => setScenario(["success"]), 1200);
  };
  return (
    <div className="flex w-full flex-col gap-4">
      <ChipGroup
        label="Estado da busca"
        items={scenarios}
        value={scenario}
        onValueChange={setScenario}
        mandatory
      />
      <Card title="Pedidos de hoje" className="w-full">
        <QueryState
          query={queryOf(scenario[0], refetch)}
          skeleton={{ preset: "list", rows: 3 }}
          empty={{
            icon: <InboxIcon aria-hidden />,
            title: "Nenhum pedido hoje",
            description: "Os pedidos da loja aparecem aqui assim que entram.",
            action: {
              label: "Novo pedido",
              icon: <PlusIcon aria-hidden />,
              onSelect: () => toast("Abrindo o formulário de pedido"),
            },
          }}
        >
          {(data) => (
            <List
              label="Pedidos de hoje"
              divider="line"
              items={data}
              render={(order) => ({
                id: order.id,
                title: order.customer,
                description: `#${order.id} · ${order.city} · ${formatDate(order.createdAt, "time")}`,
                details: (
                  <span className="tabular-nums">{formatNumber("currency", order.total)}</span>
                ),
              })}
            />
          )}
        </QueryState>
      </Card>
    </div>
  );
}
```

```ts title="pedidos.ts"
export interface Order {
  id: string;
  customer: string;
  city: string;
  total: number;
  createdAt: string;
}

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    total: 1249.9,
    createdAt: "2026-12-06T09:12:00",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    total: 386,
    createdAt: "2026-12-06T08:47:00",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    total: 2180.5,
    createdAt: "2026-12-06T08:05:00",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    total: 714.2,
    createdAt: "2026-12-06T07:30:00",
  },
];
```

- **Carregando:** `skeleton` aceita um preset (`{ preset: "list", rows: 3 }`) ou um nó, numa região que anuncia "Carregando".
- **Vazio:** sem `isEmpty`, lista vazia, `null` ou `undefined`. A ação do `empty` é um `ActionConfig`.
- **Erro:** o kit lê do erro só o `status` (403 vira "sem acesso", sem tentar de novo) e o `detail`; a `message` crua nunca aparece. Sem `refetch`, não há "Tentar de novo".
- **Conteúdo:** `children` é uma função que recebe o dado já carregado e não vazio.

`slots` troca o desenho de cada estado (`loading`, `empty`, `error`, `forbidden`), e `classNames` estiliza as partes do vazio e do erro.

## Na tabela e na lista

A `DataTable` e a `List` aceitam o mesmo `query` (sem o `data`: os itens vêm em `items`) ou só `loading`. Com itens em tela, a nova busca não os tira: aparece a marca "Atualizando". Clique em "Atualizar".

### Atualizando sem tirar os pedidos

```tsx title="tabela.tsx"
import { Button, DataTable, type ColumnConfig } from "@geminexus/reactify";
import { RefreshCwIcon } from "lucide-react";
import { useState } from "react";

import { orders, type Order } from "./pedidos";

const columns: ColumnConfig<Order>[] = [
  { id: "id", header: "Pedido", priority: 2 },
  { id: "customer", header: "Cliente", priority: 1 },
  { id: "city", header: "Cidade", priority: 3 },
  { id: "createdAt", header: "Feito em", type: "date", format: "datetime", priority: 2 },
  { id: "total", header: "Valor", type: "number", format: "currency", priority: 2 },
];

function OrdersTable() {
  const [isFetching, setIsFetching] = useState(false);
  // Com os pedidos já em tela, a nova busca não os tira: a tabela marca
  // "Atualizando" e volta quando ela termina.
  const refetch = () => {
    setIsFetching(true);
    setTimeout(() => setIsFetching(false), 1500);
  };
  return (
    <div className="flex w-full flex-col gap-3">
      <Button
        className="self-start"
        loading={isFetching}
        prependIcon={<RefreshCwIcon aria-hidden />}
        onClick={refetch}
      >
        Atualizar
      </Button>
      <DataTable
        items={orders}
        columns={columns}
        query={{ status: "success", isFetching, refetch }}
      />
    </div>
  );
}
```

```ts title="pedidos.ts"
export interface Order {
  id: string;
  customer: string;
  city: string;
  total: number;
  createdAt: string;
}

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    total: 1249.9,
    createdAt: "2026-12-06T09:12:00",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    total: 386,
    createdAt: "2026-12-06T08:47:00",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    total: 2180.5,
    createdAt: "2026-12-06T08:05:00",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    total: 714.2,
    createdAt: "2026-12-06T07:30:00",
  },
];
```

No `QueryState`, se a nova busca falhar com o dado em tela, o dado fica e o aviso de erro aparece acima dele.

## Outra biblioteca

Para um hook que não segue o formato, mapeie os campos. Só `status` é obrigatório; `data`, `error`, `isFetching` e `refetch` são opcionais. A primeira busca do exemplo falha de propósito: "Tentar de novo" chama o `refetch`.

### Hook próprio no QueryState

```tsx title="adaptador.tsx"
import { Card, List, QueryState, useFormat } from "@geminexus/reactify";

import { useOrdersFetch } from "./busca";

function FetchAdapter() {
  const { formatNumber } = useFormat();
  const request = useOrdersFetch();
  return (
    <Card title="Pedidos de hoje" className="w-full">
      {/* O resultado do TanStack Query entra direto; outro formato, campo a campo. */}
      <QueryState
        query={{
          status: request.loading ? "pending" : request.error ? "error" : "success",
          data: request.data,
          error: request.error,
          refetch: request.reload,
        }}
        skeleton={{ preset: "list", rows: 3 }}
      >
        {(orders) => (
          <List
            label="Pedidos de hoje"
            divider="line"
            items={orders}
            render={(order) => ({
              id: order.id,
              title: order.customer,
              description: `#${order.id} · ${order.city}`,
              details: (
                <span className="tabular-nums">{formatNumber("currency", order.total)}</span>
              ),
            })}
          />
        )}
      </QueryState>
    </Card>
  );
}
```

```ts title="busca.ts"
import { useCallback, useEffect, useState } from "react";

import { orders, type Order } from "./pedidos";

/**
 * Um hook de busca qualquer, com os nomes dele (`loading`, `reload`), no
 * lugar de uma biblioteca de dados. A primeira busca falha de propósito, para
 * mostrar o erro; a segunda traz os pedidos.
 */
export function useOrdersFetch() {
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>();
  const [data, setData] = useState<Order[]>();
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      if (attempt === 0) {
        setError({ status: 504, detail: "A busca dos pedidos passou do tempo." });
      } else {
        setError(undefined);
        setData(orders);
      }
      setLoading(false);
    }, 900);
    return () => clearTimeout(timer);
  }, [attempt]);
  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { loading, error, data, reload };
}
```

```ts title="pedidos.ts"
export interface Order {
  id: string;
  customer: string;
  city: string;
  total: number;
  createdAt: string;
}

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    total: 1249.9,
    createdAt: "2026-12-06T09:12:00",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    total: 386,
    createdAt: "2026-12-06T08:47:00",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    total: 2180.5,
    createdAt: "2026-12-06T08:05:00",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    total: 714.2,
    createdAt: "2026-12-06T07:30:00",
  },
];
```

```tsx
query={{
  status: request.loading ? "pending" : request.error ? "error" : "success",
  data: request.data,
  error: request.error,
  refetch: request.reload,
}}
```

| Campo        | Tipo                                | O que o kit faz                                 |
| ------------ | ----------------------------------- | ----------------------------------------------- |
| `status`     | `"pending"`, `"error"`, `"success"` | Escolhe o estado                                |
| `data`       | o dado                              | Vai para o `children`; com erro, fica em tela   |
| `error`      | `unknown`                           | Lê só `status` e `detail` (também em `problem`) |
| `isFetching` | `boolean`                           | Com dado em tela, mostra "Atualizando"          |
| `refetch`    | `() => unknown`                     | Liga o "Tentar de novo"                         |

O tipo de entrada é o `DataStateInput`; o `DataState` é o mesmo formato completo, com todos os campos, para quem monta o estado à mão. Os dois vêm de `@geminexus/reactify`.
