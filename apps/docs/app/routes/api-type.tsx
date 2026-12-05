import type { BreadcrumbConfig } from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@geminexus/reactify/primitives/code-block";
import { FileJsonIcon } from "lucide-react";
import { useId } from "react";
import { data, Link, useLoaderData, type LoaderFunctionArgs } from "react-router";

import { loadTypeDoc, typeJsonHref, type TypeDoc } from "../api/api-doc";
import { primitiveFamilySlugs } from "../doc/docs";
import { CodeLineTokens, typeHref } from "../api/type-expression";
import { useSiteLocale, type SiteMessages } from "../i18n";
import { pathFor } from "../lib/locale";
import type { NavSection } from "../lib/nav";
import { DocText } from "../page/api-table";
import type { RouteHeader, RouteHeaderHandle } from "../site/doc-layout";

// Tipos à mão, sem o `./+types/api-type`: a rota só existe quando há tipos em
// `generated/api` (`routes.ts`), que não vem no clone; sem ela, o typegen não
// gera o tipo de rota e o typecheck quebraria.
type LoaderData = Awaited<ReturnType<typeof loader>>;

// O tipo sai do JSON gerado no build (`scripts/build-api.mjs`, o dicionário em
// `generated/api/types/`); a rota é pré-renderizada para cada um
// (`react-router.config.ts`).
export async function loader({ params }: LoaderFunctionArgs) {
  const doc = await loadTypeDoc(params.name ?? "");
  if (!doc) throw data(null, { status: 404 });
  // A família de cada primitivo que usa o tipo: o link de "Usado em".
  const all = await primitiveFamilySlugs();
  const families = Object.fromEntries(
    doc.usedIn
      .map((use) => use.path.split("/")[1])
      .filter((name): name is string => name !== undefined && name in all)
      .map((name) => [name, all[name]]),
  );
  return { doc, families };
}

// Componentes → Tipos (o nome do tipo é o título).
function breadcrumbs(messages: SiteMessages, nav: NavSection[]): BreadcrumbConfig[] {
  const section = nav.find((item) => item.id === "componentes");
  const first = section?.groups.flatMap((group) => group.links)[0];
  return [
    { label: messages.sections.componentes, href: first?.href },
    { label: messages.api.types.crumb },
  ];
}

function header(
  loaderData: unknown,
  messages: SiteMessages,
  nav: NavSection[],
): RouteHeader | undefined {
  const doc = (loaderData as { doc?: TypeDoc } | undefined)?.doc;
  if (!doc) return undefined;
  return {
    title: doc.name,
    tabTitle: messages.api.types.pageTitle(doc.name),
    description: messages.api.types.pageDescription(doc.name),
    breadcrumbs: breadcrumbs(messages, nav),
    // O tipo interno tem página (o público aponta para ela), mas não entra na busca.
    searchable: !doc.internal,
    meta: (
      <>
        {doc.import ? (
          <code className="font-mono text-meta [overflow-wrap:anywhere] text-muted-foreground">
            {`import type { ${doc.name} } from "${doc.import}"`}
          </code>
        ) : (
          <span className="text-meta text-muted-foreground">{messages.api.types.internal}</span>
        )}
        <a
          href={typeJsonHref(doc.id)}
          data-pagefind-ignore="all"
          className="inline-flex items-center gap-1 rounded-sm font-semibold text-foreground underline decoration-primary underline-offset-4 hover:text-primary focus-visible:focus-outline"
        >
          <FileJsonIcon aria-hidden className="size-4" />
          {`${doc.id}.json`}
        </a>
      </>
    ),
  };
}

export const handle: RouteHeaderHandle = { header };

const linkClass =
  "rounded-xs font-mono text-foreground underline decoration-primary underline-offset-4 hover:text-primary focus-visible:focus-outline";

// Onde o tipo aparece: as peças (com as props) e os tipos que o citam. O
// primitivo liga à página da família dele (`families`), quando ela existe.
function UsedIn({ doc, families }: { doc: TypeDoc; families: Readonly<Record<string, string>> }) {
  const { locale, messages } = useSiteLocale();
  const text = messages.api.types;
  return (
    <>
      {doc.usedIn.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="m-0 text-heading text-foreground">{text.usedIn}</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-ui">
            {doc.usedIn.map((use) => {
              const [scope, name] = use.path.includes("/")
                ? use.path.split("/")
                : [undefined, use.path];
              return (
                <li key={use.path} className="flex flex-wrap items-baseline gap-x-2">
                  {scope && families[name] ? (
                    <Link
                      to={pathFor(`primitivos/${families[name]}`, locale)}
                      className={linkClass}
                    >
                      {text.primitive(name)}
                    </Link>
                  ) : scope ? (
                    <span className="font-mono text-foreground">{text.primitive(name)}</span>
                  ) : (
                    <Link to={pathFor(`api/${name}`, locale)} className={linkClass}>
                      {name}
                    </Link>
                  )}
                  <span className="font-mono text-meta text-muted-foreground">
                    {use.members.join(", ")}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {doc.usedByTypes.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="m-0 text-heading text-foreground">{text.usedByTypes}</h2>
          <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-ui">
            {doc.usedByTypes.map((name) => (
              <li key={name}>
                <Link to={typeHref(name, locale)} className={linkClass}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** A página de um tipo do kit: a definição realçada, o TSDoc e onde é usado. */
export default function ApiTypePage() {
  const loaderData = useLoaderData<LoaderData>();
  const { doc } = loaderData;
  const { messages } = useSiteLocale();
  const titleId = useId();
  return (
    <div className="flex flex-col gap-8">
      {/* O que o tipo é vem antes de como ele se escreve. */}
      {doc.description && (
        <div className="flex max-w-prose flex-col text-body text-muted-foreground">
          <DocText text={doc.description} />
        </div>
      )}
      <CodeBlock className="text-meta">
        <CodeBlockHeader>
          <CodeBlockTitle id={titleId} className="text-meta">
            {messages.api.types.definition}
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={doc.definition} className="pointer-coarse:size-11" />
          </CodeBlockActions>
        </CodeBlockHeader>
        {/* `wrap`: o tipo longo quebra na largura do celular, sem rolar escondido. */}
        <CodeBlockContent wrap aria-labelledby={titleId}>
          {doc.lines.map((line, index) => (
            <CodeBlockLine key={index}>
              <CodeLineTokens tokens={line} />
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
      <UsedIn doc={doc} families={loaderData.families} />
    </div>
  );
}
