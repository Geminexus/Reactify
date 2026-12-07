import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-BPsh7KBR.js";import{t as i}from"./doc-example-5E_SVwDw.js";var a=t(),o=`import { Card, List, QueryState, useFormat } from "@geminexus/reactify";

import { useOrdersFetch } from "./busca";

export default function FetchAdapter() {
  const { formatNumber } = useFormat();
  const request = useOrdersFetch();
  return (
    <Card title="Pedidos de hoje" className="w-full">
      {/* O resultado do TanStack Query entra direto; outro formato, campo a campo. */}
      <QueryState
        // #region adaptador
        query={{
          status: request.loading ? "pending" : request.error ? "error" : "success",
          data: request.data,
          error: request.error,
          refetch: request.reload,
        }}
        // #endregion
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
              description: \`#\${order.id} · \${order.city}\`,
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
`,s=`import { useCallback, useEffect, useState } from "react";

import { orders, type Order } from "./pedidos";

/**
 * Um hook de busca qualquer, com os nomes dele (\`loading\`, \`reload\`), no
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
`,c=`export interface Order {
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
`,l=`import {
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
// \`status\` (403 é "sem acesso") e o \`detail\`; a \`message\` crua nunca aparece.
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

export default function OrdersQuery() {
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
                description: \`#\${order.id} · \${order.city} · \${formatDate(order.createdAt, "time")}\`,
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
`,u=`import { Button, DataTable, type ColumnConfig } from "@geminexus/reactify";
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

export default function OrdersTable() {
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
`,d={toc:[{id:`querystate`,title:`QueryState`,level:2},{id:`os-estados-de-uma-busca`,title:`Os estados de uma busca`,level:3},{id:`na-tabela-e-na-lista`,title:`Na tabela e na lista`,level:2},{id:`atualizando-sem-tirar-os-pedidos`,title:`Atualizando sem tirar os pedidos`,level:3},{id:`outra-biblioteca`,title:`Outra biblioteca`,level:2},{id:`hook-próprio-no-querystate`,title:`Hook próprio no QueryState`,level:3}]};function f(e){let t={code:`code`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...n(),...e.components};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsxs)(t.p,{children:[`Toda tela que busca dados tem os mesmos estados. O kit os desenha a partir do estado da busca, num formato só (`,(0,a.jsx)(t.code,{children:`DataStateInput`}),`): o resultado do TanStack Query serve direto.`]}),`
`,(0,a.jsx)(t.h2,{id:`querystate`,children:(0,a.jsx)(t.code,{children:`QueryState`})}),`
`,(0,a.jsxs)(t.p,{children:[`O `,(0,a.jsx)(t.code,{children:`QueryState`}),` decide o que a tela mostra: o esqueleto enquanto carrega, o erro com "Tentar de novo", o vazio com a ação que resolve, o "sem acesso" no 403 ou o conteúdo. Troque o estado da busca no exemplo.`]}),`
`,(0,a.jsx)(i,{title:`Os estados de uma busca`,example:r(`estados-de-dados-query-state`,{"query-state.tsx":l,"pedidos.ts":c},{layout:`wide`}),id:`os-estados-de-uma-busca`}),`
`,(0,a.jsxs)(t.ul,{children:[`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Carregando:`}),` `,(0,a.jsx)(t.code,{children:`skeleton`}),` aceita um preset (`,(0,a.jsx)(t.code,{children:`{ preset: "list", rows: 3 }`}),`) ou um nó, numa região que anuncia "Carregando".`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Vazio:`}),` sem `,(0,a.jsx)(t.code,{children:`isEmpty`}),`, lista vazia, `,(0,a.jsx)(t.code,{children:`null`}),` ou `,(0,a.jsx)(t.code,{children:`undefined`}),`. A ação do `,(0,a.jsx)(t.code,{children:`empty`}),` é um `,(0,a.jsx)(t.code,{children:`ActionConfig`}),`.`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Erro:`}),` o kit lê do erro só o `,(0,a.jsx)(t.code,{children:`status`}),` (403 vira "sem acesso", sem tentar de novo) e o `,(0,a.jsx)(t.code,{children:`detail`}),`; a `,(0,a.jsx)(t.code,{children:`message`}),` crua nunca aparece. Sem `,(0,a.jsx)(t.code,{children:`refetch`}),`, não há "Tentar de novo".`]}),`
`,(0,a.jsxs)(t.li,{children:[(0,a.jsx)(t.strong,{children:`Conteúdo:`}),` `,(0,a.jsx)(t.code,{children:`children`}),` é uma função que recebe o dado já carregado e não vazio.`]}),`
`]}),`
`,(0,a.jsxs)(t.p,{children:[(0,a.jsx)(t.code,{children:`slots`}),` troca o desenho de cada estado (`,(0,a.jsx)(t.code,{children:`loading`}),`, `,(0,a.jsx)(t.code,{children:`empty`}),`, `,(0,a.jsx)(t.code,{children:`error`}),`, `,(0,a.jsx)(t.code,{children:`forbidden`}),`), e `,(0,a.jsx)(t.code,{children:`classNames`}),` estiliza as partes do vazio e do erro.`]}),`
`,(0,a.jsx)(t.h2,{id:`na-tabela-e-na-lista`,children:`Na tabela e na lista`}),`
`,(0,a.jsxs)(t.p,{children:[`A `,(0,a.jsx)(t.code,{children:`DataTable`}),` e a `,(0,a.jsx)(t.code,{children:`List`}),` aceitam o mesmo `,(0,a.jsx)(t.code,{children:`query`}),` (sem o `,(0,a.jsx)(t.code,{children:`data`}),`: os itens vêm em `,(0,a.jsx)(t.code,{children:`items`}),`) ou só `,(0,a.jsx)(t.code,{children:`loading`}),`. Com itens em tela, a nova busca não os tira: aparece a marca "Atualizando". Clique em "Atualizar".`]}),`
`,(0,a.jsx)(i,{title:`Atualizando sem tirar os pedidos`,example:r(`estados-de-dados-tabela`,{"tabela.tsx":u,"pedidos.ts":c},{layout:`wide`}),id:`atualizando-sem-tirar-os-pedidos`}),`
`,(0,a.jsxs)(t.p,{children:[`No `,(0,a.jsx)(t.code,{children:`QueryState`}),`, se a nova busca falhar com o dado em tela, o dado fica e o aviso de erro aparece acima dele.`]}),`
`,(0,a.jsx)(t.h2,{id:`outra-biblioteca`,children:`Outra biblioteca`}),`
`,(0,a.jsxs)(t.p,{children:[`Para um hook que não segue o formato, mapeie os campos. Só `,(0,a.jsx)(t.code,{children:`status`}),` é obrigatório; `,(0,a.jsx)(t.code,{children:`data`}),`, `,(0,a.jsx)(t.code,{children:`error`}),`, `,(0,a.jsx)(t.code,{children:`isFetching`}),` e `,(0,a.jsx)(t.code,{children:`refetch`}),` são opcionais. A primeira busca do exemplo falha de propósito: "Tentar de novo" chama o `,(0,a.jsx)(t.code,{children:`refetch`}),`.`]}),`
`,(0,a.jsx)(i,{title:`Hook próprio no QueryState`,example:r(`estados-de-dados-adaptador`,{"adaptador.tsx":o,"busca.ts":s,"pedidos.ts":c},{layout:`wide`}),id:`hook-próprio-no-querystate`}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`query={{
  status: request.loading ? "pending" : request.error ? "error" : "success",
  data: request.data,
  error: request.error,
  refetch: request.reload,
}}
`})}),`
`,(0,a.jsxs)(t.table,{children:[(0,a.jsx)(t.thead,{children:(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.th,{children:`Campo`}),(0,a.jsx)(t.th,{children:`Tipo`}),(0,a.jsx)(t.th,{children:`O que o kit faz`})]})}),(0,a.jsxs)(t.tbody,{children:[(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsx)(t.code,{children:`status`})}),(0,a.jsxs)(t.td,{children:[(0,a.jsx)(t.code,{children:`"pending"`}),`, `,(0,a.jsx)(t.code,{children:`"error"`}),`, `,(0,a.jsx)(t.code,{children:`"success"`})]}),(0,a.jsx)(t.td,{children:`Escolhe o estado`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsx)(t.code,{children:`data`})}),(0,a.jsx)(t.td,{children:`o dado`}),(0,a.jsxs)(t.td,{children:[`Vai para o `,(0,a.jsx)(t.code,{children:`children`}),`; com erro, fica em tela`]})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsx)(t.code,{children:`error`})}),(0,a.jsx)(t.td,{children:(0,a.jsx)(t.code,{children:`unknown`})}),(0,a.jsxs)(t.td,{children:[`Lê só `,(0,a.jsx)(t.code,{children:`status`}),` e `,(0,a.jsx)(t.code,{children:`detail`}),` (também em `,(0,a.jsx)(t.code,{children:`problem`}),`)`]})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsx)(t.code,{children:`isFetching`})}),(0,a.jsx)(t.td,{children:(0,a.jsx)(t.code,{children:`boolean`})}),(0,a.jsx)(t.td,{children:`Com dado em tela, mostra "Atualizando"`})]}),(0,a.jsxs)(t.tr,{children:[(0,a.jsx)(t.td,{children:(0,a.jsx)(t.code,{children:`refetch`})}),(0,a.jsx)(t.td,{children:(0,a.jsx)(t.code,{children:`() => unknown`})}),(0,a.jsx)(t.td,{children:`Liga o "Tentar de novo"`})]})]})]}),`
`,(0,a.jsxs)(t.p,{children:[`O tipo de entrada é o `,(0,a.jsx)(t.code,{children:`DataStateInput`}),`; o `,(0,a.jsx)(t.code,{children:`DataState`}),` é o mesmo formato completo, com todos os campos, para quem monta o estado à mão. Os dois vêm de `,(0,a.jsx)(t.code,{children:`@geminexus/reactify`}),`.`]})]})}var p=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,a.jsx)(t,{...e,children:(0,a.jsx)(f,{...e})}):f(e)});export{p as default,d as handle};