import { TextField } from "@geminexus/reactify/components/form/fields/text-field";
import { Tabs, type TabConfig } from "@geminexus/reactify/components/navigation/tabs/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@geminexus/reactify/primitives/table";
import { SearchIcon } from "lucide-react";
import { Fragment, use, useState, type ReactNode } from "react";

import { loadApiDoc, partRows, type ApiDoc, type ApiState, type CodeLines } from "../api/api-doc";
import { docBlocks } from "../api/doc-blocks";
import { TypeExpression } from "../api/type-expression";
import { breakUnion } from "../api/type-format";
import { useSiteLocale } from "../i18n";
import type { ApiSection } from "../i18n/pt-BR";

/** Uma linha de qualquer seção: as colunas que a seção não tem ficam vazias. */
interface ApiRow {
  name: string;
  type?: string;
  default?: string;
  description?: string;
  required?: boolean;
  /** A prop aceita valor por breakpoint. */
  responsive?: boolean;
  /** Como se usa a parte ou o slot (`classNames.header`). */
  usage?: string;
  /** Os `data-*` da parte (aba Partes). */
  states?: ApiState[];
}

const sections: readonly ApiSection[] = ["props", "events", "slots", "parts"];

/** Até quantas props a API só de props sai sem abas nem filtro. */
const COMPACT_ROWS = 5;

function rowsOf(doc: ApiDoc): Record<ApiSection, ApiRow[]> {
  return {
    props: doc.props,
    events: doc.events,
    slots: doc.slots.map((name) => ({
      name,
      usage: `slots.${name}`,
      type: doc.slotTypes?.[name],
    })),
    parts: partRows(doc),
  };
}

/** Os trechos realçados da peça (`ApiDoc.highlight`), pelo texto. */
type Highlight = Readonly<Record<string, CodeLines>>;

// Um trecho de código da tabela: realçado, com os tipos do kit clicáveis. Sem
// realce (JSON antigo), o texto puro; a união longa quebra em linhas.
function CodeCell({
  column,
  value,
  highlight,
}: {
  column: keyof ApiRow;
  value: string;
  highlight: Highlight;
}) {
  return (
    <TypeExpression code={column === "type" ? breakUnion(value) : value} lines={highlight[value]} />
  );
}

// Uma linha do TSDoc com o `código` em linha.
function Inline({ text }: { text: string }) {
  return text.split("`").map((piece, at) =>
    at % 2 === 1 ? (
      <code key={at} className="font-mono text-[0.9em] text-foreground">
        {piece}
      </code>
    ) : (
      <Fragment key={at}>{piece}</Fragment>
    ),
  );
}

/** O TSDoc em texto: parágrafos (linha em branco), listas (`- `) e `código` em linha. */
export function DocText({ text }: { text: string }) {
  return docBlocks(text).map((block, index) =>
    block.kind === "paragraph" ? (
      <p key={index} className="m-0 [&+*]:mt-2">
        <Inline text={block.text} />
      </p>
    ) : (
      <ul key={index} className="m-0 flex list-disc flex-col gap-1 ps-5 [&+*]:mt-2">
        {block.items.map((item, at) => (
          <li key={at}>
            <Inline text={item} />
          </li>
        ))}
      </ul>
    ),
  );
}

function NameCell({ row }: { row: ApiRow }) {
  const { messages } = useSiteLocale();
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <code className="font-mono font-semibold text-foreground">{row.name}</code>
      {row.required && (
        // Fora do índice da busca: colado ao nome, viraria "itemsobrigatória".
        <span data-pagefind-ignore="all" className="text-meta text-muted-foreground">
          {messages.api.required}
        </span>
      )}
      {row.responsive && (
        <span data-pagefind-ignore="all" className="text-meta text-muted-foreground">
          {messages.api.responsive}
        </span>
      )}
    </span>
  );
}

// Os `data-*` de uma parte: o atributo, os valores do enumerado e quando vale.
function StatesCell({ states }: { states: readonly ApiState[] }) {
  return (
    // `role="list"`: com `list-none`, o Safari tira a semântica de lista.
    <ul role="list" className="m-0 flex list-none flex-col gap-2 p-0">
      {states.map((state) => (
        <li key={state.attr} className="flex flex-col gap-0.5">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <code className="font-mono whitespace-nowrap text-foreground">{state.attr}</code>
            {state.values && (
              <code className="font-mono text-meta [overflow-wrap:anywhere] text-muted-foreground">
                {state.values.map((value) => `"${value}"`).join(" | ")}
              </code>
            )}
          </span>
          <span className="text-muted-foreground">
            <Inline text={state.when} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// Colunas de cada seção: props tem tipo e padrão; eventos, tipo; slots, o
// uso e o tipo; partes, o uso e, quando alguma parte tem, os estados.
function columnsOf(section: ApiSection, rows: readonly ApiRow[]): (keyof ApiRow)[] {
  if (section === "props") return ["name", "type", "default", "description"];
  if (section === "events") return ["name", "type", "description"];
  if (section === "slots") return ["name", "usage", "type"];
  return rows.some((row) => row.states && row.states.length > 0)
    ? ["name", "usage", "states"]
    : ["name", "usage"];
}

function Cell({
  row,
  column,
  highlight,
}: {
  row: ApiRow;
  column: keyof ApiRow;
  highlight: Highlight;
}): ReactNode {
  if (column === "name") return <NameCell row={row} />;
  if (column === "description") {
    return row.description ? <DocText text={row.description} /> : null;
  }
  if (column === "states") {
    return row.states && row.states.length > 0 ? (
      <StatesCell states={row.states} />
    ) : (
      <span aria-hidden>—</span>
    );
  }
  const value = row[column];
  if (typeof value !== "string") return <span aria-hidden>—</span>;
  return <CodeCell column={column} value={value} highlight={highlight} />;
}

/**
 * A seção como tabela no contêiner largo e como lista de blocos no estreito
 * (390): a descrição longa não espreme as colunas de tipo.
 */
function SectionView({
  section,
  rows,
  all = rows,
  highlight,
}: {
  section: ApiSection;
  rows: ApiRow[];
  /** As linhas da seção sem o filtro: a coluna de estados não some ao filtrar. */
  all?: readonly ApiRow[];
  highlight: Highlight;
}) {
  const { messages } = useSiteLocale();
  const columns = columnsOf(section, all);
  const heading = (column: keyof ApiRow) =>
    messages.api.columns[column as keyof typeof messages.api.columns];
  // Sem nenhuma obrigatória, a falta da marca não basta: diz em texto que a
  // peça funciona sem nenhuma prop.
  const allOptional = section === "props" && all.length > 0 && !all.some((row) => row.required);
  return (
    <>
      {allOptional && (
        <p className="m-0 mb-3 text-meta text-muted-foreground">{messages.api.allOptional}</p>
      )}
      <div className="hidden @kit-md:block">
        <Table className="table-fixed text-ui">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column}
                  scope="col"
                  className={
                    column === "name"
                      ? "w-44 text-meta text-muted-foreground"
                      : column === "type"
                        ? "w-64 text-meta text-muted-foreground"
                        : column === "default"
                          ? "w-28 text-meta text-muted-foreground"
                          : column === "usage" && columns.includes("states")
                            ? "w-56 text-meta text-muted-foreground"
                            : "text-meta text-muted-foreground"
                  }
                >
                  {heading(column)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.name} className="hover:bg-transparent">
                {columns.map((column) => (
                  <TableCell
                    key={column}
                    className={
                      column === "description" || column === "states"
                        ? "py-3 align-top whitespace-normal text-muted-foreground"
                        : "py-3 align-top whitespace-normal"
                    }
                  >
                    <Cell row={row} column={column} highlight={highlight} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="m-0 flex list-none flex-col divide-y divide-border p-0 @kit-md:hidden">
        {rows.map((row) => (
          <li key={row.name} className="flex flex-col gap-2 py-4">
            <NameCell row={row} />
            {columns
              .filter(
                (column) => column !== "name" && column !== "description" && column !== "states",
              )
              .map((column) =>
                typeof row[column] === "string" ? (
                  <div key={column} className="flex flex-wrap items-baseline gap-x-2">
                    <span className="shrink-0 text-meta text-muted-foreground">
                      {heading(column)}
                    </span>
                    <CodeCell column={column} value={row[column] as string} highlight={highlight} />
                  </div>
                ) : null,
              )}
            {row.description && (
              <div className="text-ui text-muted-foreground">
                <DocText text={row.description} />
              </div>
            )}
            {row.states && row.states.length > 0 && (
              <div className="flex flex-col gap-1 text-ui">
                <span className="text-meta text-muted-foreground">{heading("states")}</span>
                <StatesCell states={row.states} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export interface ApiTableProps {
  /** O caminho do JSON gerado: `Button`, ou `primitives/Button` para um primitivo. */
  name: string;
  /** A API já carregada (o loader da rota); sem ela, a tabela carrega o JSON. */
  doc?: ApiDoc;
}

/**
 * A API de uma peça em abas (Props, Eventos, Slots e Partes, com a contagem),
 * filtrada por nome. Sem `doc`, suspende até o JSON chegar.
 *
 * @example <ApiTable name="Button" />
 */
export function ApiTable({ name, doc: given }: ApiTableProps) {
  const { messages } = useSiteLocale();
  const doc = given ?? use(loadApiDoc(name));
  const [query, setQuery] = useState("");
  const [section, setSection] = useState<ApiSection>("props");
  if (!doc) {
    throw new Error(
      `ApiTable: sem API gerada para "${name}". Use o nome exportado (Button) ou primitives/<Nome>, e rode o dev ou o build do site, que geram os JSON.`,
    );
  }

  const needle = query.trim().toLowerCase();
  const all = rowsOf(doc);
  const highlight: Highlight = doc.highlight ?? {};
  const inheritsNote =
    doc.inherits.length > 0 ? (
      <p className="m-0 pt-3 text-ui text-muted-foreground">
        {messages.api.inherits(doc.inherits)}
      </p>
    ) : null;

  // Pouca coisa (só props, até `COMPACT_ROWS`): a tabela sozinha, sem abas
  // de zero nem filtro, que pesariam mais que o conteúdo.
  const compact =
    all.events.length === 0 &&
    all.slots.length === 0 &&
    all.parts.length === 0 &&
    all.props.length <= COMPACT_ROWS;
  if (compact) {
    return (
      <div data-api-table="" className="@container flex flex-col">
        {all.props.length > 0 ? (
          <SectionView section="props" rows={all.props} highlight={highlight} />
        ) : (
          <p className="m-0 text-ui text-muted-foreground">{messages.api.empty.props}</p>
        )}
        {inheritsNote}
      </div>
    );
  }
  const tabs: TabConfig[] = sections.map((id) => {
    const rows = all[id].filter((row) => row.name.toLowerCase().includes(needle));
    const body =
      rows.length > 0 ? (
        <SectionView section={id} rows={rows} all={all[id]} highlight={highlight} />
      ) : (
        <p className="m-0 py-8 text-ui text-muted-foreground">
          {all[id].length === 0 ? messages.api.empty[id] : messages.api.noMatch}
        </p>
      );
    // As props repassadas (do elemento, do Base UI) não entram na lista: a aba
    // diz de onde vêm, para "sem props" não ser lido ao pé da letra.
    const inherits = id === "props" ? inheritsNote : null;
    return {
      value: id,
      label: messages.api.tabs[id],
      count: rows.length,
      content: (
        <>
          {body}
          {inherits}
        </>
      ),
    };
  });

  return (
    // `data-api-table`: o `pagefind.yml` tira as abas e o cabeçalho do índice.
    <div data-api-table="" className="@container relative flex flex-col gap-3">
      {/* O nome da peça no rótulo: com duas tabelas na página, o leitor de
          tela distingue um filtro do outro. */}
      <TextField
        label={messages.api.filterOf(doc.name)}
        placeholder={messages.api.filter}
        value={query}
        onChange={(value) => setQuery(value ?? "")}
        prependIcon={<SearchIcon aria-hidden />}
        clearable
        className="@kit-md:absolute @kit-md:end-0 @kit-md:top-0 @kit-md:z-10 @kit-md:w-64"
        classNames={{ label: "sr-only" }}
      />
      <Tabs
        label={messages.api.sectionsOf(doc.name)}
        tabs={tabs}
        value={section}
        onValueChange={(value) => setSection(value as ApiSection)}
        classNames={{ list: "@kit-md:pe-68", tab: "@max-kit-md:px-2", panel: "pt-2" }}
      />
    </div>
  );
}
