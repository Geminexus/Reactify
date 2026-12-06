import { Fragment } from "react";

import { useSiteLocale } from "../i18n";
import { ApiTable } from "../page/api-table";
import { Example } from "../page/example";
import { InlineMarkdown } from "../page/markdown-text";
import { LoadedExample } from "./component-doc-page";
import { primitiveAnchor, type PrimitiveFamilyDoc } from "./primitive-family";

// A API de uma exportação. A `ApiTable` com pouca coisa (como o `Input`, que
// só repassa as props do elemento) sai sem abas nem filtro.
function PrimitiveApi({ name }: { name: string }) {
  const { messages } = useSiteLocale();
  return (
    <Fragment>
      <h3 className="mt-8 mb-3 text-title text-foreground">{messages.api.heading(name)}</h3>
      <ApiTable name={`primitives/${name}`} />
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
            width={section.example.width}
          >
            <LoadedExample example={section.example} />
          </Example>
          {section.api.map((name) => (
            <PrimitiveApi key={name} name={name} />
          ))}
        </section>
      ))}
    </div>
  );
}
