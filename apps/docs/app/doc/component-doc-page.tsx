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
import { Fragment, use } from "react";
import { Link } from "react-router";

import { apiDefaults, type ApiDoc } from "../api/api-doc";
import { useSiteLocale } from "../i18n";
import { pathFor } from "../lib/locale";
import { Anatomy } from "../page/anatomy";
import { Example } from "../page/example";
import { InlineMarkdown, MarkdownBlocks } from "../page/markdown-text";
import { UsagePlayground } from "../page/usage-playground";
import { docSectionIds, type ComponentDoc, type DocSection, type DocSectionKey } from "./define";
import { loadExampleRef } from "./docs";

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
function ImportLine({ name, from }: { name: string; from: string }) {
  const { messages } = useSiteLocale();
  const code = `import { ${name} } from "${from}";`;
  return (
    <div className="flex h-11 max-w-xl min-w-0 items-center gap-2 rounded-lg border border-border bg-card ps-3.5 pe-1">
      <code className="min-w-0 flex-1 overflow-x-auto font-mono text-meta whitespace-nowrap text-foreground">
        <span className="text-primary-outline">import</span> {`{ ${name} }`}{" "}
        <span className="text-primary-outline">from</span>{" "}
        <span className="text-muted-foreground">{`"${from}"`}</span>
      </code>
      <CodeBlockCopyButton
        value={code}
        aria-label={messages.componentDoc.copyImport}
        className="size-11 shrink-0 text-muted-foreground sm:size-9"
      />
    </div>
  );
}

// O exemplo do doc, carregado pelo `ExampleRef` (já pronto quando o loader o esperou).
function LoadedExample({ example }: { example: DocSection["example"] }) {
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
      >
        <LoadedExample example={section.example} />
      </Example>
    </section>
  );
}

// A primeira frase da descrição da peça (o TSDoc), para a linha da API.
function firstSentence(text: string): string {
  const paragraph = text.split(/\n\s*\n/)[0].replace(/\s*\n\s*/g, " ");
  return paragraph.split(/(?<=[.!?])\s/)[0] ?? paragraph;
}

function ApiLinks({ names, apis }: { names: string[]; apis: readonly ApiDoc[] }) {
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
                <InlineMarkdown
                  text={
                    description ? firstSentence(description) : messages.componentDoc.apiFallback
                  }
                />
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
          <TableHeader>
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
   * As APIs do `doc.api` já carregadas (o loader da rota): a linha de cada
   * uma e os padrões do playground. Sem elas, o playground carrega o JSON.
   */
  apis?: readonly ApiDoc[];
}

/**
 * A página de um componente, sempre na mesma ordem: Uso (o componente ao
 * vivo, as opções e o código) → API (link para a página de cada peça) →
 * Anatomia (quando o doc a tem) → Guia (Props, Eventos, Slots e Exemplos,
 * cada seção com uma frase e o exemplo em moldura) → Acessibilidade. O
 * "quando usar" fica recolhido no fim. O sumário da casca sai de `docToc`.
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
      <ImportLine name={doc.name} from={main?.import ?? "@geminexus/reactify"} />

      <Heading section="usage" level={2} />
      <UsagePlayground
        component={doc.usage.component}
        name={doc.name}
        controls={doc.usage.controls}
        defaults={main ? apiDefaults(main) : undefined}
      >
        {doc.usage.children}
      </UsagePlayground>

      <Heading section="api" level={2} />
      <ApiLinks names={doc.api} apis={apis ?? []} />

      {doc.anatomy && (
        <>
          <Heading section="anatomy" level={2} />
          <Anatomy name={doc.name} parts={doc.anatomy.parts} render={doc.anatomy.render} />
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
    </div>
  );
}
