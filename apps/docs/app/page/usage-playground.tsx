import { ButtonToggle } from "@geminexus/reactify/components/actions/button-toggle/button-toggle";
import { CodeBlock } from "@geminexus/reactify/components/content/code-block/code-block";
import { AppShellContext } from "@geminexus/reactify/components/shell/app-shell/app-shell-context";
import { SwitchField } from "@geminexus/reactify/components/form/fields/switch-field";
import { kitTones } from "@geminexus/reactify/foundations/vocabulary";
import { cn } from "@geminexus/reactify/helpers";
import { ChevronDownIcon } from "lucide-react";
import { useTheme } from "@geminexus/reactify/lib/theme";
import { use, useEffect, useId, useRef, useState, type ComponentType } from "react";

import { apiDefaults, loadApiDoc } from "../api/api-doc";
import type { PlaygroundControl } from "../doc/define";
import { useSiteLocale } from "../i18n";
import { flush } from "./code-view";
import { APP_HEIGHT } from "./example-target";
import type { UsageReadyMessage, UsageValues, UsageValuesMessage } from "./frame-query";
import { initialValues, propsOf, usageJsx } from "./usage-values";

/** O endereço do Uso de casca no iframe, no tema e no idioma da página (barra no fim, como o `/_exemplo`). */
export function usageHref(slug: string, theme: "light" | "dark", lang: string): string {
  const query = new URLSearchParams({ tema: theme, lang });
  return `${import.meta.env.BASE_URL}_uso/${slug}/?${query}`;
}

// O preview do Uso de casca no iframe de `/_uso/<slug>`, na altura de app:
// lá o `main` e o link de pular da casca não se somam aos do site, e os
// breakpoints seguem a largura do quadro. Os valores dos controles vão por
// `postMessage`: o iframe avisa quando está pronto (de novo a cada carga,
// como na troca de tema) e recebe os valores a cada mudança.
function UsageFrame({ slug, title, values }: { slug: string; title: string; values: UsageValues }) {
  const { locale } = useSiteLocale();
  const theme = useTheme().resolvedTheme;
  const frame = useRef<HTMLIFrameElement>(null);
  // Quantas vezes o iframe disse que está pronto; 0 é ainda não.
  const [ready, setReady] = useState(0);
  useEffect(() => {
    const onMessage = (event: MessageEvent<UsageReadyMessage>) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "reactify-usage-ready" && event.data.slug === slug) {
        setReady((count) => count + 1);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);
  useEffect(() => {
    if (ready === 0) return;
    const message: UsageValuesMessage = { type: "reactify-usage-values", slug, values };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }, [ready, slug, values]);
  // O `src` só depois de montar, como na moldura de exemplo: o HTML
  // pré-renderizado não sabe o tema do visitante. A altura já vale no
  // servidor, então nada pula.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <iframe
      ref={frame}
      src={mounted ? usageHref(slug, theme, locale) : undefined}
      title={title}
      height={APP_HEIGHT}
      className="block w-full bg-background"
    />
  );
}

// A amostra de uma cor: o tom do kit pelo token, ou a cor CSS dada.
function Swatch({ color }: { color: string }) {
  const background = !(kitTones as readonly string[]).includes(color)
    ? color
    : color === "neutral"
      ? "var(--foreground)"
      : color === "primary" || color === "destructive"
        ? `var(--${color})`
        : `var(--state-${color}-solid)`;
  return (
    <span
      aria-hidden
      className="size-3 shrink-0 rounded-full border border-border"
      style={{ background }}
    />
  );
}

function Control({
  control,
  value,
  onChange,
}: {
  control: PlaygroundControl;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
}) {
  const label = control.label ?? control.prop;
  if (control.kind === "switch") {
    return (
      <SwitchField
        label={label}
        value={value === true}
        onChange={(next) => onChange(next === true)}
        classNames={{ label: "font-mono text-meta font-semibold" }}
      />
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span aria-hidden className="font-mono text-meta font-semibold text-foreground">
        {label}
      </span>
      <ButtonToggle
        label={label}
        variant="tonal"
        density="compact"
        mandatory
        value={[String(value)]}
        onValueChange={([next]) => next && onChange(next)}
        className="max-w-full"
        classNames={{ track: "flex-wrap", item: "font-mono text-meta" }}
        items={control.options.map((option) => ({
          value: option,
          label: option,
          icon: control.kind === "color" ? <Swatch color={option} /> : undefined,
        }))}
      />
    </div>
  );
}

export interface UsagePlaygroundProps {
  /** O componente desenhado ao vivo. */
  component: ComponentType<never>;
  /** O nome no código (`Button`) e na API (`/api/<Nome>`). */
  name: string;
  controls: readonly PlaygroundControl[];
  /** Texto entre as tags (`Aprovar pedido`). */
  children?: string;
  /**
   * Os padrões das props, que o código omite. Sem eles, saem do `ApiDoc` do
   * `name` (a peça suspende até o JSON chegar).
   */
  defaults?: Record<string, unknown>;
  /**
   * `app`: a peça na moldura de app (a do exemplo `layout: "app"`), na
   * largura toda, com todos os controles numa faixa embaixo, desenhada no
   * iframe de `/_uso/<slug>` (a casca não soma `main` e link de pular aos do
   * site). Sem ele, o painel de opções fica ao lado.
   */
  layout?: "app";
  /** O slug da página (`app-shell`): o iframe do Uso de casca. */
  slug: string;
  /** As props fixas do preview, em código, antes das dos controles. */
  codeProps?: Record<string, string>;
}

/**
 * O bloco Uso: o componente ao vivo, o painel de opções ao lado (embaixo no
 * contêiner estreito, com o primeiro controle à vista e o resto em "Mais
 * opções") e o código do estado atual, sem as props no padrão.
 *
 * @example
 * <UsagePlayground component={Button} name="Button" children="Salvar"
 *   controls={[{ prop: "variant", kind: "segment", options: ["flat", "outlined"] }]} />
 */
export function UsagePlayground({
  component,
  name,
  controls,
  children,
  defaults: given,
  layout,
  slug,
  codeProps,
}: UsagePlaygroundProps) {
  const { messages } = useSiteLocale();
  const text = messages.componentDoc.playground;
  const loaded = given ? undefined : use(loadApiDoc(name));
  const defaults = given ?? (loaded ? apiDefaults(loaded) : {});
  const [values, setValues] = useState(() => initialValues(controls, defaults));
  const [more, setMore] = useState(false);
  const moreId = useId();
  const { live } = propsOf(controls, values, defaults);
  const Component = component as ComponentType<Record<string, unknown>>;
  const [first, ...rest] = controls;
  const set = (prop: string) => (value: string | boolean) =>
    setValues((current) => ({ ...current, [prop]: value }));
  const codeBlock = (
    <CodeBlock
      code={usageJsx(name, { controls, children, codeProps }, values, defaults)}
      language="tsx"
      title={text.code}
      wrap
      className={cn(flush, "border-t border-border")}
    />
  );

  if (layout === "app") {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <UsageFrame slug={slug} title={text.preview} values={values} />
        {controls.length > 0 && (
          <div
            role="group"
            aria-label={text.options}
            data-pagefind-ignore="all"
            className="flex flex-wrap gap-x-8 gap-y-4 border-t border-border p-4"
          >
            {controls.map((control) => (
              <Control
                key={control.prop}
                control={control}
                value={values[control.prop]}
                onChange={set(control.prop)}
              />
            ))}
          </div>
        )}
        {codeBlock}
      </div>
    );
  }

  return (
    <div className="@container overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-col @kit-sm:flex-row">
        <div
          role="group"
          aria-label={text.preview}
          // `grid-cols-1`: a coluna não passa da largura do palco, e a peça com
          // largura própria (`w-80 max-w-full`) encolhe em vez de vazar em 390.
          className="grid min-h-40 min-w-0 flex-1 grid-cols-1 place-items-center bg-muted p-8 @kit-sm:min-h-64"
        >
          {/* Fora da casca do site: a AppBar e a BottomNav soltas não leem o
              estado dela (o botão de menu, o Mais), como no app de quem copia
              o código. */}
          <AppShellContext.Provider value={null}>
            <Component {...live}>{children}</Component>
          </AppShellContext.Provider>
        </div>
        {first && (
          <div
            role="group"
            aria-label={text.options}
            // Os controles não são conteúdo: fora do índice da busca.
            data-pagefind-ignore="all"
            className="flex flex-col gap-4 border-t border-border p-4 @kit-sm:w-72 @kit-sm:shrink-0 @kit-sm:border-s @kit-sm:border-t-0"
          >
            <Control control={first} value={values[first.prop]} onChange={set(first.prop)} />
            {rest.length > 0 && (
              <>
                <button
                  type="button"
                  aria-expanded={more}
                  aria-controls={moreId}
                  onClick={() => setMore((open) => !open)}
                  className="group -my-1 flex min-h-11 items-center justify-between gap-2 rounded-sm text-start text-ui font-semibold text-foreground focus-visible:focus-outline @kit-sm:hidden"
                >
                  {text.moreOptions(rest.map((control) => control.prop))}
                  <ChevronDownIcon
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-fast) group-aria-expanded:rotate-180"
                  />
                </button>
                <div
                  id={moreId}
                  className={cn("flex flex-col gap-4", !more && "@max-kit-sm:hidden")}
                >
                  {rest.map((control) => (
                    <Control
                      key={control.prop}
                      control={control}
                      value={values[control.prop]}
                      onChange={set(control.prop)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
      {codeBlock}
    </div>
  );
}
