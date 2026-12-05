import { Button } from "@geminexus/reactify/components/actions/button/button";
import { ButtonToggle } from "@geminexus/reactify/components/actions/button-toggle/button-toggle";
import { Tooltip } from "@geminexus/reactify/components/overlay/tooltip/tooltip";
import { cn } from "@geminexus/reactify/helpers";
import { ThemeScope, useTheme } from "@geminexus/reactify/lib/theme";
import { CodeBlockCopyButton } from "@geminexus/reactify/primitives/code-block";
import {
  CodeIcon,
  ContrastIcon,
  MonitorIcon,
  RotateCcwIcon,
  SmartphoneIcon,
  TabletIcon,
} from "lucide-react";
import { Suspense, useEffect, useId, useRef, useState, type ReactNode } from "react";

import type { ExampleRef } from "../doc/define";
import { useSiteLocale } from "../i18n";
import type { ExampleWidth } from "../i18n/pt-BR";
import { CodeView, type CodeFile } from "./code-view";

type Theme = "light" | "dark";
type Layout = NonNullable<ExampleRef["layout"]>;

/** A largura do `iframe` em cada opção; `desktop` desenha na própria página. */
const frameWidths: Record<Exclude<ExampleWidth, "desktop">, number> = { mobile: 390, tablet: 820 };

/** Altura de app da moldura de casca (`layout: "app"`). */
export const APP_HEIGHT = 640;

/** O quadro do exemplo em cada layout: centrado, na largura do conteúdo ou em altura de app. */
export const exampleLayoutClass: Record<Layout, string> = {
  inline: "flex min-h-32 flex-wrap items-center justify-center gap-3 p-6 md:px-6 md:py-9",
  wide: "p-4 md:p-6",
  app: "h-[640px] overflow-hidden",
};

/** Mensagem que a rota `/_exemplo/<id>` manda ao site com a altura do conteúdo. */
export interface ExampleHeightMessage {
  type: "reactify-example-height";
  id: string;
  height: number;
}

/** O endereço do exemplo sozinho, no tema e no layout dados. */
export function exampleHref(id: string, theme: Theme, layout: Layout): string {
  return `${import.meta.env.BASE_URL}_exemplo/${id}?tema=${theme}&layout=${layout}`;
}

function ToolbarIconButton({
  label,
  onClick,
  children,
  ...props
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  "aria-pressed"?: boolean;
}) {
  return (
    <Tooltip content={label}>
      <Button variant="text" size="icon" aria-label={label} onClick={onClick} {...props}>
        {children}
      </Button>
    </Tooltip>
  );
}

// O exemplo noutra largura: o `iframe` da rota `/_exemplo/<id>`, que pede a
// própria altura; as media queries do exemplo valem na largura do quadro.
function ExampleFrame({
  id,
  title,
  width,
  theme,
  layout,
  height,
}: {
  id: string;
  title: string;
  width: Exclude<ExampleWidth, "desktop">;
  theme: Theme;
  layout: Layout;
  height?: number;
}) {
  const { messages } = useSiteLocale();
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
  const frameHeight = layout === "app" ? APP_HEIGHT : (height ?? measured ?? 160);
  return (
    <div className="flex overflow-x-auto bg-muted p-4">
      <iframe
        ref={frame}
        src={exampleHref(id, theme, layout)}
        title={messages.componentDoc.example.frame(
          title,
          messages.componentDoc.example.widths[width],
        )}
        width={frameWidths[width]}
        height={frameHeight}
        // `box-content`: a largura do quadro é a da tela simulada, sem a borda.
        className="mx-auto box-content shrink-0 rounded-lg border border-border bg-background"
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
  /** Altura fixa do quadro nas larguras de celular e tablet; sem ela, a do conteúdo. */
  height?: number;
  layout?: Layout;
  /** O exemplo, desenhado na própria página (largura Desktop). */
  children: ReactNode;
}

/**
 * A moldura de um exemplo: o exemplo ao vivo e a barra com o tema só dele
 * (subárvore `.light`/`.dark`), a largura (Celular 390 e Tablet 820 trocam
 * para o `iframe` de `/_exemplo/<id>`), ver o código, copiar e restaurar
 * (remonta o exemplo do zero).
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
  children,
}: ExampleProps) {
  const { messages } = useSiteLocale();
  const text = messages.componentDoc.example;
  const site = useTheme().resolvedTheme;
  const [chosen, setChosen] = useState<Theme | undefined>(initialTheme);
  const [width, setWidth] = useState<ExampleWidth>("desktop");
  const [codeOpen, setCodeOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const codeId = useId();
  // Sem escolha, o exemplo segue o site; escolhido, fica no tema dele.
  const theme = chosen ?? site;
  const nextTheme: Theme = theme === "dark" ? "light" : "dark";

  const live = (
    <div key={version} className={exampleLayoutClass[layout]}>
      <Suspense
        fallback={
          <p role="status" className="m-0 text-ui text-muted-foreground">
            {text.loading}
          </p>
        }
      >
        {children}
      </Suspense>
    </div>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {width === "desktop" ? (
        chosen ? (
          <ThemeScope theme={chosen}>{live}</ThemeScope>
        ) : (
          <div className="bg-background text-foreground">{live}</div>
        )
      ) : (
        <ExampleFrame
          key={version}
          id={id}
          title={title}
          width={width}
          theme={theme}
          layout={layout}
          height={height}
        />
      )}
      <div
        role="toolbar"
        aria-label={text.toolbar(title)}
        className="flex items-center gap-1 border-t border-border px-2 py-1 text-muted-foreground"
      >
        <ToolbarIconButton label={text.themeTo[nextTheme]} onClick={() => setChosen(nextTheme)}>
          <ContrastIcon aria-hidden />
        </ToolbarIconButton>
        <span aria-hidden className="mx-1 h-5 w-px bg-border max-md:hidden" />
        <ButtonToggle
          label={text.width}
          variant="text"
          iconOnly
          mandatory
          value={[width]}
          onValueChange={([next]) => next && setWidth(next as ExampleWidth)}
          className="max-md:hidden"
          items={[
            { value: "mobile", label: text.widths.mobile, icon: <SmartphoneIcon aria-hidden /> },
            { value: "tablet", label: text.widths.tablet, icon: <TabletIcon aria-hidden /> },
            { value: "desktop", label: text.widths.desktop, icon: <MonitorIcon aria-hidden /> },
          ]}
        />
        <Button
          variant="text"
          size="sm"
          className="ms-auto"
          prependIcon={<CodeIcon aria-hidden />}
          aria-expanded={codeOpen}
          aria-controls={codeId}
          onClick={() => setCodeOpen((open) => !open)}
        >
          {codeOpen ? text.hideCode : text.showCode}
        </Button>
        <CodeBlockCopyButton
          value={files[0]?.source ?? ""}
          className="size-11 text-muted-foreground sm:size-9"
        />
        <ToolbarIconButton label={text.restore} onClick={() => setVersion((at) => at + 1)}>
          <RotateCcwIcon aria-hidden />
        </ToolbarIconButton>
      </div>
      <div id={codeId} hidden={!codeOpen} className={cn(codeOpen && "border-t border-border")}>
        {codeOpen && <CodeView files={files} />}
      </div>
    </div>
  );
}
