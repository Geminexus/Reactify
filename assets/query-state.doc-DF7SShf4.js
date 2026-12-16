import{n as e,t}from"./query-state-D67nIi4W.js";import{t as n}from"./file-text-B5CZpSM0.js";import{at as r}from"./i18n-ZHmQ7Wpb.js";import{r as i,t as a}from"./define-CIHRzsRu.js";import{t as o}from"./faturas-DF4Fmt9W.js";import{t as s}from"./lista-de-faturas-C3hzLynF.js";import{On as c}from"./base-ui-BfAuwm1M.js";var l=`import { Button, Card, QueryState, type DataStateInput } from "@geminexus/reactify";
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
`,d=`import { Card, QueryState, toast, type DataStateInput } from "@geminexus/reactify";

import type { Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const sessionExpired: DataStateInput<Invoice[]> = {
  status: "error",
  error: { status: 401 },
  refetch: () => toast("Buscando de novo"),
};
const serverDown: DataStateInput<Invoice[]> = {
  status: "error",
  error: { status: 503 },
  refetch: () => toast("Buscando de novo"),
};

export default function ErrorByKind() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
      {[sessionExpired, serverDown].map((query, index) => (
        <Card key={index} title="Faturas em aberto">
          <QueryState
            query={query}
            // Só o 401 muda: "Entrar" no lugar do padrão; os outros tipos ficam no do kit.
            error={({ kind }) =>
              kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined
            }
          >
            {(data) => <InvoiceList invoices={data} />}
          </QueryState>
        </Card>
      ))}
    </div>
  );
}
`,f=`import { Alert, Button, Card, QueryState, type DataStateInput } from "@geminexus/reactify";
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
`,p=`import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";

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
`,m=`export interface Invoice {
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
`,h=`import { Card, ChipGroup, QueryState, toast, type DataStateInput } from "@geminexus/reactify";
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
`,g=`import { List, useFormat } from "@geminexus/reactify";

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
`,_=`import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";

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
`,v=`import { Card, QueryState, toast } from "@geminexus/reactify";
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
`,y=`import { EmptyState } from "@geminexus/reactify";
import { MapPinOffIcon } from "lucide-react";

// Sem busca nenhuma: a página 404 do app, com o título em \`h1\`.
export default function NotFoundPage() {
  return (
    <EmptyState
      className="w-full max-w-md"
      headingLevel={1}
      icon={<MapPinOffIcon aria-hidden />}
      title="Página não encontrada"
      description="O endereço pode ter mudado ou a fatura foi cancelada."
      action={{ label: "Voltar às faturas", href: "/faturas" }}
    />
  );
}
`,b=c(),x={icon:(0,b.jsx)(n,{"aria-hidden":!0}),title:`Nenhuma fatura em aberto`,description:`As faturas emitidas aparecem aqui até o pagamento.`,action:{label:`Emitir fatura`,icon:(0,b.jsx)(r,{"aria-hidden":!0}),onSelect:()=>{}}},S=[`success`,`pending`,`empty`,`error`,`forbidden`];function C(e){return e===`pending`?{status:`pending`}:e===`empty`?{status:`success`,data:[]}:e===`error`?{status:`error`,error:{status:503,detail:`O servidor não respondeu.`}}:e===`forbidden`?{status:`error`,error:{status:403}}:{status:`success`,data:o}}function w({response:e=`success`,...n}){return(0,b.jsx)(`div`,{className:`w-full max-w-md`,children:(0,b.jsx)(t,{...n,query:C(e),empty:x,children:e=>(0,b.jsx)(s,{invoices:e})})})}var T=a({name:`QueryState`,slug:`query-state`,category:`feedback`,summary:`Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo.`,thumbnail:(0,b.jsx)(`div`,{className:`w-96`,children:(0,b.jsx)(t,{query:{status:`success`,data:[]},empty:x,children:()=>null})}),thumbnailScale:.45,usage:{component:w,children:`{(invoices) => <InvoiceList invoices={invoices} />}`,codeProps:{query:`invoicesQuery`,empty:`emptyInvoices`},controls:[{prop:`response`,kind:`segment`,label:`query`,options:S,initial:`success`,code:!1},{prop:`skeleton`,kind:`switch`,label:`skeleton (preset list)`,on:{value:{preset:`list`,rows:3},code:`{ preset: "list", rows: 3 }`}},{prop:`errorMessage`,kind:`switch`,on:{value:`As faturas não carregaram`}}]},api:[`QueryState`,`EmptyState`],anatomy:{parts:e,labels:{state:`Quadro`,content:`Conteúdo`,icon:`Ícone`,title:`Título`,description:`Descrição`,action:`Ação`,refreshing:`Atualizando`},render:e=>(0,b.jsxs)(`div`,{className:`flex w-96 flex-col gap-4`,children:[(0,b.jsx)(t,{query:{status:`success`,data:[]},empty:x,classNames:e,children:()=>null}),(0,b.jsx)(t,{query:{status:`success`,data:[`FAT-1093`],isFetching:!0},classNames:e,children:e=>(0,b.jsxs)(`p`,{className:`text-ui`,children:[`Fatura `,e[0]]})})]})},guide:{props:[{title:`Vazio`,text:"`empty` diz o que falta, por quê e a ação que resolve (uma `ActionConfig`). Sem ele, o vazio é o título do idioma (“Nenhum item”). O que conta como vazio é o `isEmpty`; o padrão é lista vazia, `null` ou `undefined`.",example:i(`query-state-vazio`,{"vazio.tsx":v,"faturas.ts":m})},{title:`Esqueleto`,text:'Na primeira busca (`status: "pending"`), o `skeleton` toma o lugar do conteúdo: o objeto de um preset do **Skeleton** (`{ preset: "list" }`) ou um nó. Sem ele, um bloco genérico; com `null`, nada.',example:i(`query-state-esqueleto`,{"esqueleto.tsx":p,"faturas.ts":m})},{title:`Erro e Tentar de novo`,text:"O erro mostra o `detail` do servidor (de `error.detail` ou `error.problem.detail`), nunca a `message` crua, e o Tentar de novo chama o `refetch`. Sem `refetch`, o botão não aparece. Clique para buscar de novo.",example:i(`query-state-erro`,{"erro.tsx":u,"faturas.ts":m,"lista-de-faturas.tsx":g})},{title:`Sem acesso`,text:"O erro com status 403 (em `error.status` ou `error.problem.status`) vira o sem acesso, sem Tentar de novo: buscar de novo não muda a resposta. Dentro de um **Card**, o quadro fica sem moldura; fora, com fio (`frame`).",example:i(`query-state-sem-acesso`,{"sem-acesso.tsx":_,"faturas.ts":m,"lista-de-faturas.tsx":g})},{title:`Erro por tipo`,text:"O erro é dito pelo tipo da falha (`errorKind`, de `helpers`): sem conexão, rede, servidor, sessão expirada (401), sem acesso (403), não encontrado (404) ou desconhecido, cada um com título, dica e ícone do kit. Tentar de novo só aparece onde buscar de novo pode mudar a resposta. `error` troca o padrão: em objeto, para todo erro; em função, por tipo, devolvendo `undefined` para ficar no padrão. Aqui, o 401 ganha “Entrar”.",example:i(`query-state-erro-por-tipo`,{"erro-por-tipo.tsx":d,"faturas.ts":m,"lista-de-faturas.tsx":g})},{title:`Vazio sem busca`,text:"O quadro do vazio é o **EmptyState**, que serve também sem `query`: a página 404 do app, uma seleção vazia. `headingLevel` põe o título na navegação por títulos (`1` numa página); o mesmo vale no `QueryState`.",example:i(`query-state-vazio-sem-busca`,{"vazio-sem-busca.tsx":y})},{title:`Atualizando e erro com dado em tela`,text:"Com as faturas na tela, a nova busca (`isFetching`) não as tira: aparece a marca “Atualizando”. Se ela falha, o dado fica e o aviso com Tentar de novo entra acima dele.",example:i(`query-state-atualizando`,{"atualizando.tsx":l,"faturas.ts":m,"lista-de-faturas.tsx":g})}],slots:[{title:`Erro por slot`,text:"`slots` troca o conteúdo de um estado: `loading`, `empty`, `error` ou `forbidden`. Em função, `error` recebe o erro, o `detail` já lido e o `refetch`; aqui, o erro vira um **Alert** com a ação.",example:i(`query-state-erro-por-slot`,{"erro-por-slot.tsx":f,"faturas.ts":m,"lista-de-faturas.tsx":g})}],examples:[{title:`Faturas do cliente`,text:"Uma peça para os cinco estados da mesma busca. Troque a resposta: o resultado do TanStack Query entra direto em `query`; de outra biblioteca, mapeie `status`, `data`, `error` e `refetch`.",example:i(`query-state-faturas-do-cliente`,{"faturas-do-cliente.tsx":h,"faturas.ts":m,"lista-de-faturas.tsx":g},`wide`)}]},a11y:{notes:[`O esqueleto fica numa região que anuncia “Carregando”.`,'O erro e o sem acesso são anunciados na hora (`role="alert"`).',`A marca “Atualizando” é anunciada por uma região que já existe antes da nova busca, e por isso o leitor de tela a lê.`]},related:[`Skeleton`,`Alert`],whenToUse:"Use em toda lista ou página que lê dados do servidor: a tela não repete a mesma árvore de `if` para carregando, vazio e erro.\n\n- Numa ação que a pessoa dispara (salvar, excluir), use o `loading` do **Button** e o `toast()`.\n- A `List` e a `DataTable` já leem a busca pela `query` delas."});export{T as default};