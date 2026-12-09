import{n as e,t}from"./query-state-L0ycBJcB.js";import{t as n}from"./file-text-CBLgB6xe.js";import{h as r}from"./preload-helper-k0ddOplx.js";import{r as i,t as a}from"./define-144l1Jj-.js";import{t as o}from"./faturas-DF4Fmt9W.js";import{t as s}from"./lista-de-faturas-CTTgdXHj.js";import{bn as c}from"./base-ui-D1DvZW_E.js";var l=`import { Button, Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { RefreshCwIcon, WifiOffIcon } from "lucide-react";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const loaded: DataStateInput<Invoice[]> = { status: "success", data: invoices };

export default function RefreshWithData() {
  const [query, setQuery] = useState(loaded);
  const refetch = (fail: boolean) => {
    setQuery({ ...loaded, isFetching: true });
    setTimeout(
      () =>
        setQuery(
          fail
            ? {
                status: "error",
                data: invoices,
                error: { status: 503, detail: "A conexão caiu no meio da busca." },
                refetch: () => refetch(false),
              }
            : loaded,
        ),
      1200,
    );
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button prependIcon={<RefreshCwIcon aria-hidden />} onClick={() => refetch(false)}>
          Atualizar
        </Button>
        <Button prependIcon={<WifiOffIcon aria-hidden />} onClick={() => refetch(true)}>
          Atualizar com falha
        </Button>
      </div>
      <Card title="Faturas em aberto">
        <QueryState query={query}>{(data) => <InvoiceList invoices={data} />}</QueryState>
      </Card>
    </div>
  );
}
`,u=`import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

export default function ErrorAndRetry() {
  const [query, setQuery] = useState<DataStateInput<Invoice[]>>(() => failed());

  // A busca falha; "Tentar de novo" carrega e volta com as faturas.
  function failed(): DataStateInput<Invoice[]> {
    return {
      status: "error",
      // O kit lê do erro só o \`status\` e o \`detail\`; a \`message\` crua nunca aparece.
      error: { status: 503, detail: "O servidor de faturas não respondeu. Tente em instantes." },
      refetch: () => {
        setQuery({ status: "pending" });
        setTimeout(() => setQuery({ status: "success", data: invoices }), 1200);
      },
    };
  }

  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState query={query} skeleton={{ preset: "list", rows: 3 }}>
        {(data) => <InvoiceList invoices={data} />}
      </QueryState>
    </Card>
  );
}
`,d=`import { Alert, Button, Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

export default function ErrorSlot() {
  const [loaded, setLoaded] = useState(false);
  const query: DataStateInput<Invoice[]> = loaded
    ? { status: "success", data: invoices }
    : {
        status: "error",
        error: { status: 504, detail: "A consulta ao banco passou de 30 segundos." },
        refetch: () => setLoaded(true),
      };
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState
        query={query}
        slots={{
          // O slot recebe o erro, o \`detail\` já lido e o \`refetch\`.
          error: ({ detail, refetch }) => (
            <Alert
              tone="danger"
              title="As faturas não carregaram"
              actions={
                refetch && (
                  <Button
                    size="sm"
                    variant="outlined"
                    color="currentColor"
                    onClick={() => refetch()}
                  >
                    Carregar de novo
                  </Button>
                )
              }
            >
              {detail}
            </Alert>
          ),
        }}
      >
        {(data) => <InvoiceList invoices={data} />}
      </QueryState>
    </Card>
  );
}
`,f=`import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

// A primeira busca, ainda sem resposta.
const query: DataStateInput<Invoice[]> = { status: "pending" };

export default function SkeletonWhileLoading() {
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState query={query} skeleton={{ preset: "list", rows: 3 }}>
        {(data) => <p className="text-ui">{data.length} faturas</p>}
      </QueryState>
    </Card>
  );
}
`,p=`export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
`,m=`import { Card, ChipGroup, QueryState, toast, type DataStateInput } from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const scenarios = [
  { value: "success", label: "Com faturas" },
  { value: "pending", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
  { value: "forbidden", label: "Sem acesso" },
];

// O que a busca devolveria em cada cenário.
function queryOf(scenario: string, refetch: () => void): DataStateInput<Invoice[]> {
  switch (scenario) {
    case "pending":
      return { status: "pending" };
    case "empty":
      return { status: "success", data: [] };
    case "error":
      return {
        status: "error",
        error: { status: 503, detail: "O servidor de faturas não respondeu." },
        refetch,
      };
    case "forbidden":
      return { status: "error", error: { status: 403 } };
    default:
      return { status: "success", data: invoices };
  }
}

export default function CustomerInvoices() {
  const [scenario, setScenario] = useState(["success"]);
  const refetch = () => {
    setScenario(["pending"]);
    setTimeout(() => setScenario(["success"]), 1200);
  };
  return (
    <div className="flex w-full flex-col gap-4">
      <ChipGroup
        label="Resposta da busca"
        items={scenarios}
        value={scenario}
        onValueChange={setScenario}
        mandatory
      />
      <Card title="Faturas em aberto" subtitle="Mercado Bom Preço" className="w-full">
        <QueryState
          query={queryOf(scenario[0], refetch)}
          skeleton={{ preset: "list", rows: 3 }}
          empty={{
            icon: <FileTextIcon aria-hidden />,
            title: "Nenhuma fatura em aberto",
            description: "As faturas do cliente aparecem aqui até o pagamento.",
            action: {
              label: "Emitir fatura",
              icon: <PlusIcon aria-hidden />,
              onSelect: () => toast("Abrindo a emissão de fatura"),
            },
          }}
        >
          {(data) => <InvoiceList invoices={data} />}
        </QueryState>
      </Card>
    </div>
  );
}
`,h=`import { List, useFormat } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

/** A lista que a tela desenha quando as faturas chegam. */
export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <List
      label="Faturas em aberto"
      divider="line"
      items={invoices}
      render={(invoice) => ({
        id: invoice.id,
        title: invoice.customer,
        description: \`#\${invoice.id} · vence em \${formatDate(invoice.dueDate, "date")}\`,
        details: <span className="tabular-nums">{formatNumber("currency", invoice.total)}</span>,
      })}
    />
  );
}
`,g=`import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";

import type { Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

// O 403 vem em \`error.status\` (ou em \`error.problem.status\`).
const query: DataStateInput<Invoice[]> = { status: "error", error: { status: 403 } };

export default function Forbidden() {
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState query={query}>{(data) => <InvoiceList invoices={data} />}</QueryState>
    </Card>
  );
}
`,_=`import { Card, QueryState, toast } from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";

import type { Invoice } from "./faturas";

export default function EmptyInvoices() {
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState
        query={{ status: "success", data: [] as Invoice[] }}
        empty={{
          icon: <FileTextIcon aria-hidden />,
          title: "Nenhuma fatura em aberto",
          description: "As faturas emitidas aparecem aqui até o pagamento.",
          action: {
            label: "Emitir fatura",
            icon: <PlusIcon aria-hidden />,
            onSelect: () => toast("Abrindo a emissão de fatura"),
          },
        }}
      >
        {(data) => <p className="text-ui">{data.length} faturas</p>}
      </QueryState>
    </Card>
  );
}
`,v=c(),y={icon:(0,v.jsx)(n,{"aria-hidden":!0}),title:`Nenhuma fatura em aberto`,description:`As faturas emitidas aparecem aqui até o pagamento.`,action:{label:`Emitir fatura`,icon:(0,v.jsx)(r,{"aria-hidden":!0}),onSelect:()=>{}}},b=[`success`,`pending`,`empty`,`error`,`forbidden`];function x(e){return e===`pending`?{status:`pending`}:e===`empty`?{status:`success`,data:[]}:e===`error`?{status:`error`,error:{status:503,detail:`O servidor não respondeu.`}}:e===`forbidden`?{status:`error`,error:{status:403}}:{status:`success`,data:o}}function S({response:e=`success`,...n}){return(0,v.jsx)(`div`,{className:`w-full max-w-md`,children:(0,v.jsx)(t,{...n,query:x(e),empty:y,children:e=>(0,v.jsx)(s,{invoices:e})})})}var C=a({name:`QueryState`,slug:`query-state`,category:`feedback`,summary:`Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo.`,thumbnail:(0,v.jsx)(`div`,{className:`w-96`,children:(0,v.jsx)(t,{query:{status:`success`,data:[]},empty:y,children:()=>null})}),thumbnailScale:.45,usage:{component:S,children:`{(invoices) => <InvoiceList invoices={invoices} />}`,codeProps:{query:`invoicesQuery`,empty:`emptyInvoices`},controls:[{prop:`response`,kind:`segment`,label:`query`,options:b,initial:`success`,code:!1},{prop:`skeleton`,kind:`switch`,label:`skeleton (preset list)`,on:{value:{preset:`list`,rows:3},code:`{ preset: "list", rows: 3 }`}},{prop:`errorMessage`,kind:`switch`,on:{value:`As faturas não carregaram`}}]},api:[`QueryState`],anatomy:{parts:e,labels:{icon:`Ícone`,title:`Título`,description:`Descrição`,action:`Ação`},render:e=>(0,v.jsx)(`div`,{className:`w-96`,children:(0,v.jsx)(t,{query:{status:`success`,data:[]},empty:y,classNames:e,children:()=>null})})},guide:{props:[{title:`Vazio`,text:"`empty` diz o que falta, por quê e a ação que resolve (uma `ActionConfig`). Sem ele, o vazio é o título do idioma (“Nenhum item”). O que conta como vazio é o `isEmpty`; o padrão é lista vazia, `null` ou `undefined`.",example:i(`query-state-vazio`,{"vazio.tsx":_,"faturas.ts":p})},{title:`Esqueleto`,text:'Na primeira busca (`status: "pending"`), o `skeleton` toma o lugar do conteúdo: o objeto de um preset do **Skeleton** (`{ preset: "list" }`) ou um nó. Sem ele, um bloco genérico; com `null`, nada.',example:i(`query-state-esqueleto`,{"esqueleto.tsx":f,"faturas.ts":p})},{title:`Erro e Tentar de novo`,text:"O erro mostra o `detail` do servidor (de `error.detail` ou `error.problem.detail`), nunca a `message` crua, e o Tentar de novo chama o `refetch`. Sem `refetch`, o botão não aparece. Clique para buscar de novo.",example:i(`query-state-erro`,{"erro.tsx":u,"faturas.ts":p,"lista-de-faturas.tsx":h})},{title:`Sem acesso`,text:"O erro com status 403 (em `error.status` ou `error.problem.status`) vira o sem acesso, sem Tentar de novo: buscar de novo não muda a resposta.",example:i(`query-state-sem-acesso`,{"sem-acesso.tsx":g,"faturas.ts":p,"lista-de-faturas.tsx":h})},{title:`Atualizando e erro com dado em tela`,text:"Com as faturas na tela, a nova busca (`isFetching`) não as tira: aparece a marca “Atualizando”. Se ela falha, o dado fica e o aviso com Tentar de novo entra acima dele.",example:i(`query-state-atualizando`,{"atualizando.tsx":l,"faturas.ts":p,"lista-de-faturas.tsx":h})}],slots:[{title:`Erro por slot`,text:"`slots` troca o conteúdo de um estado: `loading`, `empty`, `error` ou `forbidden`. Em função, `error` recebe o erro, o `detail` já lido e o `refetch`; aqui, o erro vira um **Alert** com a ação.",example:i(`query-state-erro-por-slot`,{"erro-por-slot.tsx":d,"faturas.ts":p,"lista-de-faturas.tsx":h})}],examples:[{title:`Faturas do cliente`,text:"Uma peça para os cinco estados da mesma busca. Troque a resposta: o resultado do TanStack Query entra direto em `query`; de outra biblioteca, mapeie `status`, `data`, `error` e `refetch`.",example:i(`query-state-faturas-do-cliente`,{"faturas-do-cliente.tsx":m,"faturas.ts":p,"lista-de-faturas.tsx":h},`wide`)}]},a11y:{notes:[`O esqueleto fica numa região que anuncia “Carregando”.`,'O erro e o sem acesso são anunciados na hora (`role="alert"`).',`A marca “Atualizando” é anunciada por uma região que já existe antes da nova busca, e por isso o leitor de tela a lê.`]},related:[`Skeleton`,`Alert`],whenToUse:"Use em toda lista ou página que lê dados do servidor: a tela não repete a mesma árvore de `if` para carregando, vazio e erro.\n\n- Numa ação que a pessoa dispara (salvar, excluir), use o `loading` do **Button** e o `toast()`.\n- A `List` e a `DataTable` já leem a busca pela `query` delas."});export{C as default};