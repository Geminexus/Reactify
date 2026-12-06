import { useElementSize } from "@geminexus/reactify/helpers";
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import { Suspense, use, useEffect, useState } from "react";
import { data, useLoaderData, useSearchParams, type LoaderFunctionArgs } from "react-router";

import type { ExampleRef } from "../doc/define";
import { assertExampleRenders } from "../doc/example-render-check.server";
import { hasExample, loadExample } from "../doc/examples";
import { useSiteLocale } from "../i18n";
import { exampleBoxClass, type ExampleHeightMessage } from "../page/example";
import type { AppHeight } from "../page/example-target";
// Tipos à mão, sem o `./+types/example`: a rota só existe quando há um
// exemplo em `examples/` (`routes.ts`), e o typegen não gera o de rota ausente.
type LoaderData = Awaited<ReturnType<typeof loader>>;

// O exemplo sozinho, para o `iframe` da moldura (Celular, Tablet, outro tema
// e toda casca): as media queries do exemplo valem na largura do quadro. Uma rota
// pré-renderizada por exemplo (`react-router.config.ts`). A página desenha
// só no navegador; o loader, que roda na pré-renderização, desenha o exemplo
// uma vez no servidor: o que quebra ao desenhar reprova o build.
export async function loader({ params }: LoaderFunctionArgs) {
  const id = params.id ?? "";
  if (!hasExample(id)) throw data(null, { status: 404 });
  const { default: Demo } = await loadExample(id);
  await assertExampleRenders(id, Demo, (node) => <KitProvider toaster={false}>{node}</KitProvider>);
  return { id };
}

type Layout = NonNullable<ExampleRef["layout"]>;

function layoutOf(value: string | null): Layout {
  return value === "wide" || value === "app" ? value : "inline";
}

// Antes da pintura: o `<html>` no tema pedido (`?tema=dark`), não no gravado
// do site; o `KitProvider` (em `root.tsx`) mantém o mesmo depois de montar.
const themeFromQuery = `(function(){var t=new URLSearchParams(location.search).get("tema");if(t==="light"||t==="dark"){var c=document.documentElement.classList;c.remove("light","dark");c.add(t);}})();`;

function appHeightOf(value: string | null): AppHeight {
  return value === "content" ? value : "fill";
}

function ExampleBody({
  id,
  layout,
  appHeight,
}: {
  id: string;
  layout: Layout;
  appHeight: AppHeight;
}) {
  const { default: Demo } = use(loadExample(id));
  const { messages } = useSiteLocale();
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const size = useElementSize(root);
  // O quadro de app rola acima de 640 px; o conteúdo cresce sem mudar o
  // quadro, então mede-se a raiz do exemplo, não o quadro.
  const contentSize = useElementSize((box?.firstElementChild as HTMLElement | null) ?? null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    setScrolls(layout === "app" && !!box && box.scrollHeight > box.clientHeight);
  }, [layout, box, size, contentSize]);
  // A altura do conteúdo vai para a moldura, que ajusta o `iframe`.
  useEffect(() => {
    if (!size || window.parent === window) return;
    const message: ExampleHeightMessage = {
      type: "reactify-example-height",
      id,
      height: size.height,
    };
    window.parent.postMessage(message, window.location.origin);
  }, [id, size]);
  return (
    <div ref={setRoot}>
      {/* Quando rola, o quadro vira parada de Tab com nome: sem nada focável
          no conteúdo, a rolagem fica alcançável pelo teclado. */}
      <div
        ref={setBox}
        className={exampleBoxClass(layout, appHeight)}
        {...(scrolls && {
          tabIndex: 0,
          role: "region",
          "aria-label": messages.componentDoc.example.scrollRegion,
        })}
      >
        <Demo />
      </div>
    </div>
  );
}

/**
 * `/_exemplo/<id>?tema=dark&layout=app&altura=content`. Desenha só no navegador: o tema e
 * o layout vêm do endereço, que a página pré-renderizada não conhece.
 */
export default function ExampleRoute() {
  const loaderData = useLoaderData<LoaderData>();
  const [search] = useSearchParams();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <>
      <title>{loaderData.id}</title>
      <meta name="robots" content="noindex" />
      <script dangerouslySetInnerHTML={{ __html: themeFromQuery }} />
      {mounted && (
        <Suspense>
          <ExampleBody
            id={loaderData.id}
            layout={layoutOf(search.get("layout"))}
            appHeight={appHeightOf(search.get("altura"))}
          />
        </Suspense>
      )}
    </>
  );
}
