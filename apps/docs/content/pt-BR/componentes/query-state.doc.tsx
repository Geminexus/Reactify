import {
  QueryState,
  queryStateParts,
  type DataStateInput,
  type EmptyConfig,
  type QueryStateProps,
} from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import atualizando from "../../../examples/query-state/atualizando.example.tsx?raw";
import atualizandoEsmaecido from "../../../examples/query-state/atualizando-esmaecido.example.tsx?raw";
import buscaSemResultado from "../../../examples/query-state/busca-sem-resultado.example.tsx?raw";
import erro from "../../../examples/query-state/erro.example.tsx?raw";
import erroPorTipo from "../../../examples/query-state/erro-por-tipo.example.tsx?raw";
import erroPorSlot from "../../../examples/query-state/erro-por-slot.example.tsx?raw";
import esqueleto from "../../../examples/query-state/esqueleto.example.tsx?raw";
import faturas from "../../../examples/query-state/faturas.ts?raw";
import faturasDoCliente from "../../../examples/query-state/faturas-do-cliente.example.tsx?raw";
import listaDeFaturas from "../../../examples/query-state/lista-de-faturas.tsx?raw";
import semAcesso from "../../../examples/query-state/sem-acesso.example.tsx?raw";
import vazio from "../../../examples/query-state/vazio.example.tsx?raw";
import vazioSemBusca from "../../../examples/query-state/vazio-sem-busca.example.tsx?raw";
import { invoices, type Invoice } from "../../../examples/query-state/faturas";
import { InvoiceList } from "../../../examples/query-state/lista-de-faturas";

const emptyInvoices: EmptyConfig = {
  icon: <FileTextIcon aria-hidden />,
  title: "Nenhuma fatura em aberto",
  description: "As faturas emitidas aparecem aqui até o pagamento.",
  action: { label: "Emitir fatura", icon: <PlusIcon aria-hidden />, onSelect: () => {} },
};

// A resposta da busca vem de `query`, que não cabe num controle: o controle
// `query` vale só no preview (`code: false`) e o código segue `invoicesQuery`.
const responses = ["success", "pending", "empty", "error", "forbidden"];

function queryOf(response: string): DataStateInput<Invoice[]> {
  if (response === "pending") return { status: "pending" };
  if (response === "empty") return { status: "success", data: [] };
  if (response === "error") {
    return { status: "error", error: { status: 503, detail: "O servidor não respondeu." } };
  }
  if (response === "forbidden") return { status: "error", error: { status: 403 } };
  return { status: "success", data: invoices };
}

type UsageProps = Pick<QueryStateProps<Invoice[]>, "skeleton" | "errorMessage"> & {
  response?: string;
};

function FaturasEmAberto({ response = "success", ...props }: UsageProps) {
  return (
    <div className="w-full max-w-md">
      <QueryState {...props} query={queryOf(response)} empty={emptyInvoices}>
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
  thumbnailScale: 0.45,
  usage: {
    component: FaturasEmAberto,
    children: "{(invoices) => <InvoiceList invoices={invoices} />}",
    codeProps: { query: "invoicesQuery", empty: "emptyInvoices" },
    controls: [
      {
        prop: "response",
        kind: "segment",
        label: "query",
        options: responses,
        initial: "success",
        code: false,
      },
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
  api: ["QueryState", "EmptyState"],
  anatomy: {
    parts: queryStateParts,
    labels: {
      state: "Quadro",
      content: "Conteúdo",
      icon: "Ícone",
      title: "Título",
      description: "Descrição",
      action: "Ação",
      refreshing: "Atualizando",
    },
    // O vazio mostra o ícone, o título, a descrição e a ação; o conteúdo em nova
    // busca mostra a marca "Atualizando" (`refreshing`).
    render: (classNames) => (
      <div className="flex w-96 flex-col gap-4">
        <QueryState
          query={{ status: "success", data: [] }}
          empty={emptyInvoices}
          classNames={classNames}
        >
          {() => null}
        </QueryState>
        <QueryState
          query={{ status: "success", data: ["FAT-1093"], isFetching: true }}
          classNames={classNames}
        >
          {(ids) => <p className="text-ui">Fatura {ids[0]}</p>}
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
        title: "Busca sem resultado",
        text: "Vazio porque a busca ou o filtro não achou nada é outro caso: a saída é limpar, não criar. Com `filtered`, o vazio passa a ser o `emptyFiltered` (sem ele, o texto do idioma), e o `onClearFilters` põe o Limpar filtros. Apague a busca para ver o vazio da coleção.",
        example: exampleRef("query-state-busca-sem-resultado", {
          "busca-sem-resultado.tsx": buscaSemResultado,
          "faturas.ts": faturas,
          "lista-de-faturas.tsx": listaDeFaturas,
        }),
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
        text: "O erro com status 403 (em `error.status` ou `error.problem.status`) vira o sem acesso, sem Tentar de novo: buscar de novo não muda a resposta. Dentro de um **Card**, o quadro fica sem moldura; fora, com fio (`frame`).",
        example: exampleRef("query-state-sem-acesso", {
          "sem-acesso.tsx": semAcesso,
          "faturas.ts": faturas,
          "lista-de-faturas.tsx": listaDeFaturas,
        }),
      },
      {
        title: "Erro por tipo",
        text: "O erro é dito pelo tipo da falha (`errorKind`, de `helpers`): sem conexão, rede, servidor, sessão expirada (401), sem acesso (403), não encontrado (404) ou desconhecido, cada um com título, dica e ícone do kit. Tentar de novo só aparece onde buscar de novo pode mudar a resposta. `error` troca o padrão: em objeto, para todo erro; em função, por tipo, devolvendo `undefined` para ficar no padrão. Aqui, o 401 ganha “Entrar”.",
        example: exampleRef("query-state-erro-por-tipo", {
          "erro-por-tipo.tsx": erroPorTipo,
          "faturas.ts": faturas,
          "lista-de-faturas.tsx": listaDeFaturas,
        }),
      },
      {
        title: "Vazio sem busca",
        text: "O quadro do vazio é o **EmptyState**, que serve também sem `query`: a página 404 do app, uma seleção vazia. `headingLevel` põe o título na navegação por títulos (`1` numa página); o mesmo vale no `QueryState`.",
        example: exampleRef("query-state-vazio-sem-busca", {
          "vazio-sem-busca.tsx": vazioSemBusca,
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
      {
        title: "Atualizando com o conteúdo esmaecido",
        text: '`refreshing="fade"` troca a marca pelo conteúdo esmaecido até a resposta chegar: serve ao filtro e à busca, que trocam a lista inteira (com o `placeholderData` do TanStack Query, a lista de antes fica no lugar). `"none"` não mostra nada. Troque o vencimento.',
        example: exampleRef("query-state-atualizando-esmaecido", {
          "atualizando-esmaecido.tsx": atualizandoEsmaecido,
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
      'A marca “Atualizando” é anunciada por uma região que já existe antes da nova busca, e por isso o leitor de tela a lê. O anúncio sai também com `refreshing="fade"` e `"none"`, e o conteúdo fica com `aria-busy` durante a busca.',
    ],
  },
  related: ["Skeleton", "Alert"],
  whenToUse:
    "Use em toda lista ou página que lê dados do servidor: a tela não repete a mesma árvore de `if` para carregando, vazio e erro.\n\n- Numa ação que a pessoa dispara (salvar, excluir), use o `loading` do **Button** e o `toast()`.\n- A `List` e a `DataTable` já leem a busca pela `query` delas; a `DataTable` já troca o vazio pelo de filtro sozinha.",
});
