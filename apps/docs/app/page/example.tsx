import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Tooltip } from "@geminexus/reactify/components/overlay/tooltip/tooltip";
import { AppShellContext } from "@geminexus/reactify/components/shell/app-shell/app-shell-context";
import { cn, useElementSize } from "@geminexus/reactify/helpers";
import { useTheme } from "@geminexus/reactify/lib/theme";
import { CodeBlockCopyButton } from "@geminexus/reactify/primitives/code-block";
import {
  CodeIcon,
  ContrastIcon,
  ExternalLinkIcon,
  MonitorIcon,
  RotateCcwIcon,
  SmartphoneIcon,
  TabletIcon,
} from "lucide-react";
import { Suspense, useEffect, useId, useRef, useState, type ReactNode } from "react";

import type { ExampleRef } from "../doc/define";
import { useSiteLocale } from "../i18n";
import { useRovingToolbar } from "../lib/roving";
import { CodeView, type CodeFile } from "./code-view";
import {
  exampleFrameHeight,
  exampleTarget,
  type AppHeight,
  type ExampleWidth,
} from "./example-target";

type Theme = "light" | "dark";
type Layout = NonNullable<ExampleRef["layout"]>;

/** A largura do `iframe` em cada opção; `desktop` ocupa a largura da moldura. */
const frameWidths: Record<ExampleWidth, number | "100%"> = {
  mobile: 390,
  tablet: 820,
  desktop: "100%",
};

const widthIcons: Record<ExampleWidth, ReactNode> = {
  mobile: <SmartphoneIcon aria-hidden />,
  tablet: <TabletIcon aria-hidden />,
  desktop: <MonitorIcon aria-hidden />,
};

/**
 * O quadro do exemplo em cada layout: centrado, na largura do conteúdo ou em
 * altura de app. No `app`, o quadro faz o papel da tela: `contain-layout`
 * prende nele o que é `fixed` (a `BottomNav`, o link de pular) e o `AppShell`
 * de dentro ocupa a altura do quadro, não a `h-dvh` da janela. A altura do
 * quadro de app vem de `appHeightClass`.
 */
export const exampleLayoutClass: Record<Layout, string> = {
  inline: "flex min-h-32 flex-wrap items-center justify-center gap-3 p-6 md:px-6 md:py-9",
  wide: "p-4 md:p-6",
  app: "overflow-y-auto contain-layout [&_[data-slot=app-shell]]:h-full focus-visible:focus-outline-inset",
};

/**
 * A altura do quadro de app (`ExampleRef.height`): a tela cheia, 640 px, para
 * a casca e a raiz `h-full`; ou a do conteúdo, com teto de 640 px, rolando o
 * que passar.
 */
export const appHeightClass: Record<AppHeight, string> = {
  fill: "h-[640px]",
  content: "max-h-[640px]",
};

/** As classes do quadro: as do layout e, no `app`, as da altura. */
export function exampleBoxClass(layout: Layout, appHeight: AppHeight = "fill"): string {
  return layout === "app"
    ? cn(exampleLayoutClass.app, appHeightClass[appHeight])
    : exampleLayoutClass[layout];
}

/** Mensagem que a rota `/_exemplo/<id>` manda ao site com a altura do conteúdo. */
export interface ExampleHeightMessage {
  type: "reactify-example-height";
  id: string;
  height: number;
}

/**
 * O endereço do exemplo sozinho, no tema, no layout (e na altura do app) e no
 * idioma da página. Com a barra no fim: é a pasta que o build grava
 * (`_exemplo/<id>/index.html`); sem ela, o servidor estático redireciona
 * (Pages) ou serve outra página.
 */
export function exampleHref(
  id: string,
  theme: Theme,
  layout: Layout,
  lang: string,
  appHeight: AppHeight = "fill",
): string {
  const query = new URLSearchParams({ tema: theme, layout, lang });
  if (layout === "app") query.set("altura", appHeight);
  return `${import.meta.env.BASE_URL}_exemplo/${id}/?${query}`;
}

// Um botão só de ícone da barra: dica no foco e no mouse, item do tabindex móvel.
function ToolbarIconButton({
  label,
  onClick,
  children,
  pressed,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
}) {
  return (
    <Tooltip content={label}>
      <Button
        variant={pressed ? "tonal" : "text"}
        color={pressed ? "primary" : undefined}
        size="icon"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        data-toolbar-item=""
      >
        {children}
      </Button>
    </Tooltip>
  );
}

// O exemplo no `iframe` da rota `/_exemplo/<id>`, que pede a própria altura.
// Na largura do quadro valem as media queries do exemplo; com o tema do
// `iframe`, valem também os portais (menu, dica, diálogo, confirmação), que o
// kit põe no `<body>` do documento.
function ExampleFrame({
  id,
  title,
  width,
  theme,
  layout,
  appHeight,
  height,
}: {
  id: string;
  title: string;
  width: ExampleWidth;
  theme: Theme;
  layout: Layout;
  appHeight?: AppHeight;
  height?: number;
}) {
  const { locale, messages } = useSiteLocale();
  const frame = useRef<HTMLIFrameElement>(null);
  const [measured, setMeasured] = useState<number>();
  useEffect(() => {
    const onMessage = (event: MessageEvent<ExampleHeightMessage>) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "reactify-example-height" && event.data.id === id) {
        setMeasured(Math.ceil(event.data.height));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [id]);
  // O `src` só depois de montar: o HTML pré-renderizado não sabe o tema do
  // visitante, e um `src` no claro carregaria duas vezes quem está no escuro.
  // A altura já vale no servidor, então nada pula.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const frameHeight = exampleFrameHeight({ layout, appHeight, measured, height });
  const full = width === "desktop";
  const frameTitle = messages.componentDoc.example.frame(
    title,
    messages.componentDoc.example.widthNames[width],
  );
  // Em Celular ou Tablet o quadro pode passar da coluna e rolar de lado: só
  // então a faixa vira região com nome próprio e entra no Tab, para rolar pelo
  // teclado. A medida segue a largura da faixa e a do quadro escolhido.
  const [strip, setStrip] = useState<HTMLDivElement | null>(null);
  const stripSize = useElementSize(strip);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    setScrolls(strip !== null && strip.scrollWidth > strip.clientWidth);
  }, [strip, stripSize, width]);
  // Abaixo de `md` a barra não tem as larguras e a página já é estreita: o
  // quadro ocupa a coluna, mesmo quando o exemplo abre em Celular ou Tablet.
  return (
    <div
      ref={setStrip}
      {...(scrolls
        ? {
            role: "region",
            "aria-label": messages.componentDoc.example.frameStrip(
              messages.componentDoc.example.widthNames[width],
            ),
            tabIndex: 0,
          }
        : {})}
      className={cn(
        "flex overflow-x-auto",
        !full && "bg-muted p-4 focus-visible:focus-outline-inset max-md:bg-transparent max-md:p-0",
      )}
    >
      <iframe
        ref={frame}
        src={mounted ? exampleHref(id, theme, layout, locale, appHeight) : undefined}
        // Cada quadro sobe um app inteiro: só os perto da vista carregam.
        loading="lazy"
        title={frameTitle}
        width={frameWidths[width]}
        height={frameHeight}
        // `box-content`: a largura do quadro é a da tela simulada, sem a borda.
        className={cn(
          "mx-auto block shrink-0 bg-background",
          full
            ? "w-full"
            : "box-content rounded-lg border border-border max-md:w-full max-md:rounded-none max-md:border-0",
        )}
      />
    </div>
  );
}

export interface ExampleProps {
  /** O id do exemplo (`button-acoes-do-pedido`): a rota `/_exemplo/<id>` das larguras. */
  id: string;
  /** Nome do exemplo, na barra e no `iframe`. */
  title: string;
  /** Os arquivos do código (o primeiro é o exemplo). */
  files: readonly CodeFile[];
  /** O tema com que o exemplo abre; sem ele, o do site no momento. */
  theme?: Theme;
  /**
   * Altura fixa do `iframe` (Celular, Tablet, e Desktop num tema diferente do
   * site); sem ela, a do conteúdo, com piso de `FRAME_MIN_HEIGHT` (`example-target.ts`) para caber
   * menu e diálogo abertos. Não vale para `layout: "app"` (a medida, até 640) nem para o
   * exemplo desenhado na própria página.
   */
  height?: number;
  layout?: Layout;
  /** A altura do quadro de app (`ExampleRef.height`); padrão `fill`. */
  appHeight?: AppHeight;
  /** A largura com que a moldura abre; padrão `desktop`. A barra continua trocando. */
  width?: ExampleWidth;
  /** O exemplo, desenhado na própria página (largura Desktop, no tema do site). */
  children: ReactNode;
}

/**
 * A moldura de um exemplo: o exemplo ao vivo e a barra com o tema só dele, a
 * largura (Celular 390, Tablet 820, Desktop), ver o código, copiar,
 * restaurar (remonta o exemplo do zero) e abrir o exemplo sozinho numa aba
 * (`/_exemplo/<id>/`, no tema, no layout e no idioma atuais). A barra é uma parada de Tab, com
 * setas, Home e End entre os botões.
 *
 * No tema do site e na largura Desktop, o exemplo desenha na própria página.
 * Noutra largura, num tema diferente do site ou na casca (`layout: "app"`,
 * sempre), desenha no `iframe` de `/_exemplo/<id>` (`exampleTarget`): lá o
 * tema vale também para o que abre em portal, que o kit põe no `<body>` (o
 * `ThemeScope` não alcança), e a casca não soma `h1` e `main` aos do site.
 *
 * @example
 * <Example id="button-acoes-do-pedido" title="Ações do pedido" files={[source]}>
 *   <AcoesDoPedido />
 * </Example>
 */
export function Example({
  id,
  title,
  files,
  theme: initialTheme,
  height,
  layout = "inline",
  appHeight,
  width: initialWidth = "desktop",
  children,
}: ExampleProps) {
  const { locale, messages } = useSiteLocale();
  const text = messages.componentDoc.example;
  const site = useTheme().resolvedTheme;
  const [chosen, setChosen] = useState<Theme | undefined>(initialTheme);
  const [width, setWidth] = useState<ExampleWidth>(initialWidth);
  const [codeOpen, setCodeOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const codeId = useId();
  const toolbar = useRovingToolbar();
  // Sem escolha, o exemplo segue o site; escolhido, fica no tema dele.
  const theme = chosen ?? site;
  const nextTheme: Theme = theme === "dark" ? "light" : "dark";
  const inPage = exampleTarget({ layout, width, theme, site }) === "page";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {inPage ? (
        <div
          key={version}
          className={cn("bg-background text-foreground", exampleBoxClass(layout, appHeight))}
        >
          <Suspense
            fallback={
              <p role="status" className="m-0 text-ui text-muted-foreground">
                {text.loading}
              </p>
            }
          >
            {/* Na página, o exemplo fica fora da casca do site: a AppBar e a
                BottomNav soltas não leem o estado dela (o menu, o Mais). */}
            <AppShellContext.Provider value={null}>{children}</AppShellContext.Provider>
          </Suspense>
        </div>
      ) : (
        <ExampleFrame
          key={version}
          id={id}
          title={title}
          width={width}
          theme={theme}
          layout={layout}
          appHeight={appHeight}
          height={height}
        />
      )}
      <div
        role="toolbar"
        aria-label={text.toolbar(title)}
        aria-orientation="horizontal"
        // Os rótulos dos botões não são conteúdo: fora do índice da busca.
        data-pagefind-ignore="all"
        {...toolbar}
        className="flex flex-wrap items-center gap-1 border-t border-border px-2 py-1 text-muted-foreground"
      >
        <ToolbarIconButton label={text.themeTo[nextTheme]} onClick={() => setChosen(nextTheme)}>
          <ContrastIcon aria-hidden />
        </ToolbarIconButton>
        {/* As larguras: no celular, a página já é a largura estreita. */}
        <div
          role="group"
          aria-label={text.width}
          className="flex items-center gap-1 border-s border-border ps-2 max-md:hidden"
        >
          {(["mobile", "tablet", "desktop"] as const).map((option) => (
            <ToolbarIconButton
              key={option}
              label={text.widths[option]}
              pressed={width === option}
              onClick={() => setWidth(option)}
            >
              {widthIcons[option]}
            </ToolbarIconButton>
          ))}
        </div>
        <Button
          variant="text"
          size="sm"
          className="ms-auto"
          prependIcon={<CodeIcon aria-hidden />}
          aria-expanded={codeOpen}
          aria-controls={codeId}
          onClick={() => setCodeOpen((open) => !open)}
          data-toolbar-item=""
        >
          {codeOpen ? text.hideCode : text.showCode}
        </Button>
        <CodeBlockCopyButton
          value={files[0]?.source ?? ""}
          className="size-11 text-muted-foreground sm:size-9"
          data-toolbar-item=""
        />
        <ToolbarIconButton label={text.restore} onClick={() => setVersion((at) => at + 1)}>
          <RotateCcwIcon aria-hidden />
        </ToolbarIconButton>
        {/* O exemplo sozinho, na largura da janela: o quadro fica preso à
            coluna, e o layout largo (`xl`) só aparece assim. */}
        <Tooltip content={text.openInNewTab}>
          <Button
            variant="text"
            size="icon"
            aria-label={text.openInNewTab}
            nativeButton={false}
            // Um link de verdade (sem o `role="button"` do Base UI): abre em
            // nova aba também pelo menu do navegador.
            render={(props) => (
              <a
                {...props}
                role={undefined}
                // Como o `src` do quadro, só depois de montar: o HTML
                // pré-renderizado não sabe o tema do visitante.
                href={mounted ? exampleHref(id, theme, layout, locale, appHeight) : undefined}
                target="_blank"
                rel="noopener noreferrer"
              />
            )}
            data-toolbar-item=""
          >
            <ExternalLinkIcon aria-hidden />
          </Button>
        </Tooltip>
      </div>
      <div id={codeId} hidden={!codeOpen} className={cn(codeOpen && "border-t border-border")}>
        {codeOpen && <CodeView files={files} />}
      </div>
    </div>
  );
}
