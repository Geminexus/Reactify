import {
  ChipGroup,
  QueryState,
  queryStateParts,
  type DataStateInput,
  type EmptyConfig,
  type QueryStateProps,
} from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import atualizando from "../../../examples/query-state/atualizando.example.tsx?raw";
import erro from "../../../examples/query-state/erro.example.tsx?raw";
import erroPorSlot from "../../../examples/query-state/erro-por-slot.example.tsx?raw";
import esqueleto from "../../../examples/query-state/esqueleto.example.tsx?raw";
import faturas from "../../../examples/query-state/faturas.ts?raw";
import faturasDoCliente from "../../../examples/query-state/faturas-do-cliente.example.tsx?raw";
import listaDeFaturas from "../../../examples/query-state/lista-de-faturas.tsx?raw";
import semAcesso from "../../../examples/query-state/sem-acesso.example.tsx?raw";
import vazio from "../../../examples/query-state/vazio.example.tsx?raw";
import { invoices, type Invoice } from "../../../examples/query-state/faturas";
import { InvoiceList } from "../../../examples/query-state/lista-de-faturas";

const emptyInvoices: EmptyConfig = {
  icon: <FileTextIcon aria-hidden />,
  title: "Nenhuma fatura em aberto",
  description: "As faturas emitidas aparecem aqui até o pagamento.",
  action: { label: "Emitir fatura", icon: <PlusIcon aria-hidden />, onSelect: () => {} },
};

const responses = [
  { value: "success", label: "Com faturas" },
  { value: "pending", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
];

function queryOf(response: string): DataStateInput<Invoice[]> {
  if (response === "pending") return { status: "pending" };
  if (response === "empty") return { status: "success", data: [] };
  if (response === "error") {
    return { status: "error", error: { status: 503, detail: "O servidor não respondeu." } };
  }
  return { status: "success", data: invoices };
}

type UsageProps = Pick<QueryStateProps<Invoice[]>, "skeleton" | "errorMessage">;

// O Uso troca a resposta da busca por fichas acima da peça; os controles
// mudam as props que o código mostra.
function FaturasEmAberto(props: UsageProps) {
  const [response, setResponse] = useState(["success"]);
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <ChipGroup
        label="Resposta da busca"
        items={responses}
        value={response}
        onValueChange={setResponse}
        mandatory
      />
      <QueryState {...props} query={queryOf(response[0] ?? "success")} empty={emptyInvoices}>
        {(data) => <InvoiceList invoices={data} />}
      </QueryState>
    </div>
  );
}

export default defineComponentDoc({
  name: "QueryState",
  slug: "query-state",
  category: "feedback",
  summary:
    "Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo.",
  thumbnail: (
    <div className="w-96">
      <QueryState query={{ status: "success", data: [] }} empty={emptyInvoices}>
        {() => null}
      </QueryState>
    </div>
  ),
  thumbnailScale: 0.5,
  usage: {
    component: FaturasEmAberto,
    children: "{(invoices) => <InvoiceList invoices={invoices} />}",
    codeProps: { query: "invoicesQuery", empty: "emptyInvoices" },
    controls: [
      {
        prop: "skeleton",
        kind: "switch",
        label: "skeleton (preset list)",
        on: { value: { preset: "list", rows: 3 }, code: '{ preset: "list", rows: 3 }' },
      },
      {
        prop: "errorMessage",
        kind: "switch",
        on: { value: "As faturas não carregaram" },
      },
    ],
  },
  api: ["QueryState"],
  anatomy: {
    parts: queryStateParts,
    labels: {
      icon: "Ícone",
      title: "Título",
      description: "Descrição",
      action: "Ação",
    },
    render: (classNames) => (
      <div className="w-96">
        <QueryState
          query={{ status: "success", data: [] }}
          empty={emptyInvoices}
          classNames={classNames}
        >
          {() => null}
        </QueryState>
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Vazio",
        text: "`empty` diz o que falta, por quê e a ação que resolve (uma `ActionConfig`). Sem ele, o vazio é o título do idioma (“Nenhum item”). O que conta como vazio é o `isEmpty`; o padrão é lista vazia, `null` ou `undefined`.",
        example: exampleRef("query-state-vazio", { "vazio.tsx": vazio, "faturas.ts": faturas }),
      },
      {
        title: "Esqueleto",
        text: 'Na primeira busca (`status: "pending"`), o `skeleton` toma o lugar do conteúdo: o objeto de um preset do **Skeleton** (`{ preset: "list" }`) ou um nó. Sem ele, um bloco genérico; com `null`, nada.',
        example: exampleRef("query-state-esqueleto", {
          "esqueleto.tsx": esqueleto,
          "faturas.ts": faturas,
        }),
      },
      {
        title: "Erro e Tentar de novo",
        text: "O erro mostra o `detail` do servidor (de `error.detail` ou `error.problem.detail`), nunca a `message` crua, e o Tentar de novo chama o `refetch`. Sem `refetch`, o botão não aparece. Clique para buscar de novo.",
        example: exampleRef("query-state-erro", {
          "erro.tsx": erro,
          "faturas.ts": faturas,
          "lista-de-faturas.tsx": listaDeFaturas,
        }),
      },
      {
        title: "Sem acesso",
        text: "O erro com status 403 (em `error.status` ou `error.problem.status`) vira o sem acesso, sem Tentar de novo: buscar de novo não muda a resposta.",
        example: exampleRef("query-state-sem-acesso", {
          "sem-acesso.tsx": semAcesso,
          "faturas.ts": faturas,
          "lista-de-faturas.tsx": listaDeFaturas,
        }),
      },
      {
        title: "Atualizando e erro com dado em tela",
        text: "Com as faturas na tela, a nova busca (`isFetching`) não as tira: aparece a marca “Atualizando”. Se ela falha, o dado fica e o aviso com Tentar de novo entra acima dele.",
        example: exampleRef("query-state-atualizando", {
          "atualizando.tsx": atualizando,
          "faturas.ts": faturas,
          "lista-de-faturas.tsx": listaDeFaturas,
        }),
      },
    ],
    slots: [
      {
        title: "Erro por slot",
        text: "`slots` troca o conteúdo de um estado: `loading`, `empty`, `error` ou `forbidden`. Em função, `error` recebe o erro, o `detail` já lido e o `refetch`; aqui, o erro vira um **Alert** com a ação.",
        example: exampleRef("query-state-erro-por-slot", {
          "erro-por-slot.tsx": erroPorSlot,
          "faturas.ts": faturas,
          "lista-de-faturas.tsx": listaDeFaturas,
        }),
      },
    ],
    examples: [
      {
        title: "Faturas do cliente",
        text: "Uma peça para os cinco estados da mesma busca. Troque a resposta: o resultado do TanStack Query entra direto em `query`; de outra biblioteca, mapeie `status`, `data`, `error` e `refetch`.",
        example: exampleRef(
          "query-state-faturas-do-cliente",
          {
            "faturas-do-cliente.tsx": faturasDoCliente,
            "faturas.ts": faturas,
            "lista-de-faturas.tsx": listaDeFaturas,
          },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    notes: [
      "O esqueleto fica numa região que anuncia “Carregando”.",
      'O erro e o sem acesso são anunciados na hora (`role="alert"`).',
      "A marca “Atualizando” é anunciada por uma região que já existe antes da nova busca, e por isso o leitor de tela a lê.",
    ],
  },
  related: ["Skeleton", "Alert"],
  whenToUse:
    "Use em toda lista ou página que lê dados do servidor: a tela não repete a mesma árvore de `if` para carregando, vazio e erro.\n\n- Numa ação que a pessoa dispara (salvar, excluir), use o `loading` do **Button** e o `toast()`.\n- A `List` e a `DataTable` já leem a busca pela `query` delas.",
});
