import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@geminexus/reactify/primitives/table";
import { CodeBlockCopyButton } from "@geminexus/reactify/primitives/code-block";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@geminexus/reactify/primitives/collapsible";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import { Fragment, use, useMemo } from "react";
import { Link } from "react-router";

import type { ApiSummary } from "../api/api-doc";
import { pageHrefOf } from "../catalog/site-catalog";
import { useSiteLocale } from "../i18n";
import { docImports, importLines, type ImportItem } from "../lib/import-lines";
import { pathFor } from "../lib/locale";
import { Anatomy } from "../page/anatomy";
import { Example } from "../page/example";
import { InlineMarkdown, MarkdownBlocks } from "../page/markdown-text";
import { UsagePlayground } from "../page/usage-playground";
import {
  docSectionIds,
  type ComponentDoc,
  type DocSection,
  type DocSectionKey,
  type MemberDoc,
} from "./define";
import { loadExampleRef } from "./docs";
import { primitiveAnchor } from "./primitive-family";

const h2 = "scroll-mt-24 mt-14 mb-4 text-heading text-foreground first:mt-0";
// Logo abaixo do `h2` (Guia → Props), o `h3` não soma outro espaço grande.
const h3 = "scroll-mt-24 mt-10 mb-1 text-title text-foreground [h2+&]:mt-0";

function Heading({ section, level }: { section: DocSectionKey; level: 2 | 3 }) {
  const { messages } = useSiteLocale();
  const title = messages.componentDoc.sections[section];
  return level === 2 ? (
    <h2 id={docSectionIds[section]} className={h2}>
      {title}
    </h2>
  ) : (
    <h3 id={docSectionIds[section]} className={h3}>
      {title}
    </h3>
  );
}

// O import da peça, com o botão de copiar, logo abaixo da frase.
// O import de todas as peças da página (`KitProvider` e `KitDefaults`), uma
// linha por módulo, como no `.md`.
function ImportLine({ items }: { items: readonly ImportItem[] }) {
  const { messages } = useSiteLocale();
  const lines = importLines(items);
  const code = lines
    .map(({ from, names }) => `import { ${names.join(", ")} } from "${from}";`)
    .join("\n");
  return (
    // No estreito, o import quebra em vez de rolar: uma faixa que rola sem
    // foco o teclado não alcança.
    <div className="flex min-h-11 max-w-xl min-w-0 items-center gap-2 rounded-lg border border-border bg-card py-1 ps-3.5 pe-1">
      <code className="flex min-w-0 flex-1 flex-col font-mono text-meta [overflow-wrap:anywhere] text-foreground">
        {lines.map(({ from, names }) => (
          <span key={from}>
            <span className="text-primary-outline">import</span> {`{ ${names.join(", ")} }`}{" "}
            <span className="text-primary-outline">from</span>{" "}
            <span className="text-muted-foreground">{`"${from}"`}</span>
          </span>
        ))}
      </code>
      <CodeBlockCopyButton
        value={code}
        aria-label={messages.componentDoc.copyImport}
        className="size-11 shrink-0 text-muted-foreground sm:size-9"
      />
    </div>
  );
}

/** O exemplo do doc, carregado pelo `ExampleRef` (já pronto quando o loader o esperou). */
export function LoadedExample({ example }: { example: DocSection["example"] }) {
  const { default: Demo } = use(loadExampleRef(example));
  return <Demo />;
}

function Section({ section }: { section: DocSection }) {
  return (
    <section className="mt-10 [h3+&]:mt-3">
      <h4 className="m-0 text-body font-semibold text-foreground">{section.title}</h4>
      {section.text && (
        <p className="mt-1 mb-3 max-w-[68ch] text-ui text-muted-foreground">
          <InlineMarkdown text={section.text} />
        </p>
      )}
      <Example
        id={section.example.id}
        title={section.title}
        files={section.example.files}
        layout={section.example.layout}
        width={section.example.width}
      >
        <LoadedExample example={section.example} />
      </Example>
    </section>
  );
}

// Um membro da página (seção Peças): o `h3` com a âncora que o catálogo usa,
// a frase, o exemplo e o link para a API dele.
function MemberSection({ member }: { member: MemberDoc }) {
  const { locale, messages } = useSiteLocale();
  return (
    <section>
      {/* O primeiro membro, logo abaixo do `h2` Peças, não soma espaço grande. */}
      <h3 id={primitiveAnchor(member.name)} className={`${h3} [h2+section>&]:mt-0`}>
        <code className="font-mono">{member.name}</code>
      </h3>
      <p className="mt-1 mb-3 max-w-[68ch] text-ui text-muted-foreground">
        <InlineMarkdown text={member.text} />
      </p>
      <Example
        id={member.example.id}
        title={member.name}
        files={member.example.files}
        layout={member.example.layout}
        width={member.example.width}
      >
        <LoadedExample example={member.example} />
      </Example>
      <Link
        to={pathFor(`api/${member.name}`, locale)}
        className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-sm text-ui font-medium text-primary-outline focus-visible:focus-outline"
      >
        {messages.componentDoc.apiOf(member.name)}
        <ChevronRightIcon aria-hidden className="size-3.5" />
      </Link>
    </section>
  );
}

// "Veja também": cada peça leva à página dela (ou à âncora na página que a
// cobre); sem página, à API.
function Related({ names }: { names: string[] }) {
  const { locale } = useSiteLocale();
  const pages = useMemo(() => pageHrefOf(locale), [locale]);
  return (
    <>
      <Heading section="related" level={2} />
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {names.map((name) => (
          <li key={name}>
            <Link
              to={pages.get(name) ?? pathFor(`api/${name}`, locale)}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border px-3.5 font-mono text-ui font-semibold text-foreground hover:text-primary-outline focus-visible:focus-outline"
            >
              {name}
              <ChevronRightIcon aria-hidden className="size-3.5 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function ApiLinks({ names, apis }: { names: string[]; apis: readonly ApiSummary[] }) {
  const { locale, messages } = useSiteLocale();
  return (
    <ul className="m-0 flex list-none flex-col border-t border-border p-0">
      {names.map((name) => {
        const description = apis.find((api) => api.name === name)?.description;
        return (
          <li key={name} className="border-b border-border">
            <Link
              to={pathFor(`api/${name}`, locale)}
              className="group flex flex-col gap-1 rounded-sm px-1 py-3 focus-visible:focus-outline sm:flex-row sm:items-baseline sm:gap-4"
            >
              <code className="flex w-44 shrink-0 items-center gap-1 font-mono font-semibold text-foreground group-hover:text-primary-outline">
                {name}
                <ChevronRightIcon aria-hidden className="size-3.5 text-muted-foreground" />
              </code>
              <span className="text-ui text-muted-foreground">
                <InlineMarkdown text={description || messages.componentDoc.apiFallback} />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {keys.map((key) => (
        <kbd
          key={key}
          className="rounded-sm border border-border bg-muted px-1.5 py-px font-sans text-meta font-medium text-foreground"
        >
          {key}
        </kbd>
      ))}
    </span>
  );
}

function Accessibility({ a11y }: { a11y: ComponentDoc["a11y"] }) {
  const { messages } = useSiteLocale();
  const text = messages.componentDoc.a11y;
  return (
    <div className="flex flex-col gap-4">
      {a11y.keys && a11y.keys.length > 0 && (
        <Table className="text-ui">
          {/* O cabeçalho é rótulo, não conteúdo: fora do índice da busca. */}
          <TableHeader data-pagefind-ignore="all">
            <TableRow className="hover:bg-transparent">
              <TableHead scope="col" className="w-48 text-meta text-muted-foreground">
                {text.keys}
              </TableHead>
              <TableHead scope="col" className="text-meta text-muted-foreground">
                {text.action}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {a11y.keys.map((row) => (
              <TableRow key={row.keys.join("+")} className="hover:bg-transparent">
                <TableCell className="py-2.5 align-top">
                  <Keys keys={row.keys} />
                </TableCell>
                <TableCell className="py-2.5 align-top whitespace-normal">
                  <InlineMarkdown text={row.action} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {a11y.notes.length > 0 && (
        <ul className="m-0 flex list-disc flex-col gap-1.5 ps-5 text-ui text-foreground">
          {a11y.notes.map((note) => (
            <li key={note} className="max-w-[68ch]">
              <InlineMarkdown text={note} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function WhenToUse({ text }: { text: string }) {
  const { messages } = useSiteLocale();
  return (
    <Collapsible className="mt-8 rounded-lg border border-border">
      <CollapsibleTrigger className="group flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3.5 text-ui font-semibold focus-visible:focus-outline">
        {messages.componentDoc.whenToUse}
        <ChevronDownIcon
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-fast) group-data-[panel-open]:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <MarkdownBlocks text={text} className="px-3.5 pb-2 text-ui text-muted-foreground" />
      </CollapsibleContent>
    </Collapsible>
  );
}

export interface ComponentDocPageProps {
  doc: ComponentDoc;
  /**
   * O recorte das APIs do `doc.api` (`apiSummary`, do loader da rota): a
   * linha de cada uma e os padrões do playground. Sem ele, o playground
   * carrega o JSON.
   */
  apis?: readonly ApiSummary[];
}

/**
 * A página de um componente, sempre na mesma ordem: Uso (o componente ao
 * vivo, as opções e o código) → API (link para a página de cada peça) →
 * Anatomia (quando o doc a tem) → Peças (os `members`, cada um com título,
 * frase, exemplo e link da API) → Guia (Props, Eventos, Slots e Exemplos,
 * cada seção com uma frase e o exemplo em moldura) → Acessibilidade, com o
 * "quando usar" recolhido → Veja também (`related`). O sumário da casca sai
 * de `docToc`.
 *
 * @example <ComponentDocPage doc={chipDoc} />
 */
export function ComponentDocPage({ doc, apis }: ComponentDocPageProps) {
  const main = apis?.find((api) => api.name === doc.name);
  const groups = (["props", "events", "slots", "examples"] as const)
    .map((key) => [key, doc.guide[key] ?? []] as const)
    .filter(([, sections]) => sections.length > 0);

  return (
    <div className="flex flex-col">
      <ImportLine items={docImports(doc.name, doc.api, apis ?? [])} />

      <Heading section="usage" level={2} />
      <UsagePlayground
        component={doc.usage.component}
        name={doc.name}
        controls={doc.usage.controls}
        layout={doc.usage.layout}
        codeProps={doc.usage.codeProps}
        defaults={main?.defaults}
      >
        {doc.usage.children}
      </UsagePlayground>

      <Heading section="api" level={2} />
      <ApiLinks names={doc.api} apis={apis ?? []} />

      {doc.anatomy && (
        <>
          <Heading section="anatomy" level={2} />
          <Anatomy
            name={doc.name}
            parts={doc.anatomy.parts}
            labels={doc.anatomy.labels}
            states={main?.states}
            render={doc.anatomy.render}
          />
        </>
      )}

      {doc.members && doc.members.length > 0 && (
        <>
          <Heading section="members" level={2} />
          {doc.members.map((member) => (
            <MemberSection key={member.name} member={member} />
          ))}
        </>
      )}

      <Heading section="guide" level={2} />
      {groups.map(([key, sections]) => (
        <Fragment key={key}>
          <Heading section={key} level={3} />
          {sections.map((section) => (
            <Section key={section.example.id + section.title} section={section} />
          ))}
        </Fragment>
      ))}

      <Heading section="a11y" level={2} />
      <Accessibility a11y={doc.a11y} />
      {doc.whenToUse && <WhenToUse text={doc.whenToUse} />}

      {doc.related && doc.related.length > 0 && <Related names={doc.related} />}
    </div>
  );
}
