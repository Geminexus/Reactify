import { Button } from "@geminexus/reactify";
import { EyeIcon } from "lucide-react";
import { useEffect, useState, type ReactElement } from "react";

import { useSiteLocale } from "../i18n";

// O bloco vivo da página de Composição (`content/<idioma>/conceitos/composicao.mdx`):
// o mesmo Button desenhado em três elementos, com a etiqueta que cada um põe
// no DOM. Os rótulos fixos vêm do dicionário do site.

/**
 * A etiqueta de abertura do primeiro elemento de `host`, sem `class` nem
 * `style` (longas e sem interesse aqui). Lida depois de desenhar: o HTML
 * pré-renderizado mostra o marcador de espera.
 */
function useOpeningTag(host: HTMLElement | null): string | undefined {
  const [tag, setTag] = useState<string>();
  useEffect(() => {
    const element = host?.firstElementChild;
    if (!element) return;
    const attributes = [...element.attributes]
      .filter((attribute) => attribute.name !== "class" && attribute.name !== "style")
      .map((attribute) =>
        attribute.value === "" ? attribute.name : `${attribute.name}="${attribute.value}"`,
      );
    setTag(`<${[element.tagName.toLowerCase(), ...attributes].join(" ")}>`);
  }, [host]);
  return tag;
}

function Row({ code, element }: { code: string; element: ReactElement }) {
  const { messages } = useSiteLocale();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const tag = useOpeningTag(host);
  return (
    <tr className="border-t border-border align-middle">
      <td className="px-3 py-3">
        <code className="font-mono text-meta [overflow-wrap:anywhere]">{code}</code>
      </td>
      <td className="px-3 py-3">
        <div ref={setHost} className="flex">
          {element}
        </div>
      </td>
      <td className="px-3 py-3">
        <code className="font-mono text-meta [overflow-wrap:anywhere] text-muted-foreground">
          {tag ?? messages.foundations.composition.pending}
        </code>
      </td>
    </tr>
  );
}

/**
 * O Button padrão (`<button>`), com `href` (o link do app) e com `render`
 * num `<span>`: o visual é o mesmo, e o Base UI dá ao `<span>` o papel e o
 * foco de botão. O link aponta para o título da própria seção
 * (`#o-que-vai-para-o-dom`, a âncora do `h2` em `composicao.mdx`).
 */
export function RenderInspector() {
  const { messages } = useSiteLocale();
  const text = messages.foundations.composition;
  const icon = <EyeIcon aria-hidden />;
  return (
    <div
      role="region"
      aria-label={text.caption}
      tabIndex={0}
      className="my-4 overflow-x-auto rounded-lg border border-border focus-visible:focus-outline"
    >
      <table className="w-full min-w-[40rem] table-fixed border-collapse text-ui">
        <caption className="sr-only">{text.caption}</caption>
        <colgroup>
          <col className="w-[38%]" />
          <col className="w-52" />
          <col />
        </colgroup>
        <thead className="bg-muted text-meta text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2 text-start font-medium">
              {text.columns.written}
            </th>
            <th scope="col" className="px-3 py-2 text-start font-medium">
              {text.columns.element}
            </th>
            <th scope="col" className="px-3 py-2 text-start font-medium">
              {text.columns.dom}
            </th>
          </tr>
        </thead>
        <tbody>
          <Row code="<Button>" element={<Button prependIcon={icon}>{text.sample}</Button>} />
          <Row
            code={'<Button href="#o-que-vai-para-o-dom">'}
            element={
              <Button href="#o-que-vai-para-o-dom" prependIcon={icon}>
                {text.sample}
              </Button>
            }
          />
          <Row
            code={"<Button nativeButton={false} render={<span />}>"}
            element={
              <Button nativeButton={false} render={<span />} prependIcon={icon}>
                {text.sample}
              </Button>
            }
          />
        </tbody>
      </table>
    </div>
  );
}
