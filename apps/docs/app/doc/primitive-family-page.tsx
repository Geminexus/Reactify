import { Fragment } from "react";

import { useApiDoc } from "../api/api-doc";
import { useSiteLocale } from "../i18n";
import { ApiTable } from "../page/api-table";
import { Example } from "../page/example";
import { InlineMarkdown } from "../page/markdown-text";
import { LoadedExample } from "./component-doc-page";
import { primitiveAnchor, type PrimitiveFamilyDoc } from "./primitive-family";

// A API de uma exportação. Sem nada próprio (só repassa as props do elemento
// ou do Base UI, como o `Input`), uma linha diz isso no lugar da tabela vazia.
function PrimitiveApi({ name, title }: { name: string; title: string }) {
  const { messages } = useSiteLocale();
  const doc = useApiDoc(`primitives/${name}`);
  const empty =
    doc &&
    doc.props.length === 0 &&
    doc.events.length === 0 &&
    doc.slots.length === 0 &&
    doc.parts.length === 0;
  return (
    <Fragment>
      <h3 className="mt-8 mb-3 text-title text-foreground">{title}</h3>
      {empty ? (
        <p className="m-0 text-ui text-muted-foreground">
          {messages.api.empty.props}
          {doc.inherits.length > 0 && ` ${messages.api.inherits(doc.inherits)}`}
        </p>
      ) : (
        <ApiTable name={`primitives/${name}`} doc={doc} />
      )}
    </Fragment>
  );
}

/**
 * A página de uma família de primitivos (V13b): por primitivo, o título, uma
 * frase, o exemplo em moldura e a tabela de API de cada exportação listada
 * (`/api/primitives/<Nome>.json`). O sumário da casca sai de `primitiveFamilyToc`.
 *
 * @example <PrimitiveFamilyPage doc={entradas} />
 */
export function PrimitiveFamilyPage({ doc }: { doc: PrimitiveFamilyDoc }) {
  const { messages } = useSiteLocale();
  return (
    <div className="flex flex-col">
      {doc.sections.map((section) => (
        <section key={section.title} className="mt-14 first:mt-0">
          <h2
            id={primitiveAnchor(section.title)}
            className="mb-1 scroll-mt-24 font-mono text-heading text-foreground"
          >
            {section.title}
          </h2>
          <p className="mt-0 mb-4 max-w-[68ch] text-ui text-muted-foreground">
            <InlineMarkdown text={section.text} />
          </p>
          <Example
            id={section.example.id}
            title={section.title}
            files={section.example.files}
            layout={section.example.layout}
          >
            <LoadedExample example={section.example} />
          </Example>
          {section.api.map((name) => (
            <PrimitiveApi key={name} name={name} title={messages.api.pageTitle(name)} />
          ))}
        </section>
      ))}
    </div>
  );
}
