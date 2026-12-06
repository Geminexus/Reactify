import { ButtonToggle } from "@geminexus/reactify/components/actions/button-toggle/button-toggle";
import { CodeBlock } from "@geminexus/reactify/components/content/code-block/code-block";
import { AppShellContext } from "@geminexus/reactify/components/shell/app-shell/app-shell-context";
import { SwitchField } from "@geminexus/reactify/components/form/fields/switch-field";
import { kitTones } from "@geminexus/reactify/foundations/vocabulary";
import { cn } from "@geminexus/reactify/helpers";
import { ChevronDownIcon } from "lucide-react";
import { use, useId, useState, type ComponentType } from "react";

import { apiDefaults, loadApiDoc } from "../api/api-doc";
import type { PlaygroundControl } from "../doc/define";
import { useSiteLocale } from "../i18n";
import { jsxCode, toJsx } from "../lib/to-jsx";
import { flush } from "./code-view";
import { exampleLayoutClass } from "./example";

type Values = Record<string, string | boolean>;

function initialValues(
  controls: readonly PlaygroundControl[],
  defaults: Record<string, unknown>,
): Values {
  const values: Values = {};
  for (const control of controls) {
    const fallback = defaults[control.prop];
    if (control.kind === "switch") {
      values[control.prop] = control.initial ?? fallback === true;
    } else {
      values[control.prop] =
        control.initial ??
        (typeof fallback === "string" && control.options.includes(fallback)
          ? fallback
          : control.options[0]);
    }
  }
  return values;
}

// As props do componente ao vivo e as do código, a partir dos controles.
function propsOf(
  controls: readonly PlaygroundControl[],
  values: Values,
  defaults: Record<string, unknown>,
) {
  const live: Record<string, unknown> = {};
  const code: Record<string, unknown> = {};
  for (const control of controls) {
    const value = values[control.prop];
    if (control.kind !== "switch") {
      live[control.prop] = value;
      code[control.prop] = value;
      continue;
    }
    if (!value) {
      // Desligada: o padrão `true` precisa do `false` explícito.
      const off = defaults[control.prop] === true ? false : undefined;
      live[control.prop] = off;
      code[control.prop] = off;
      continue;
    }
    const on = control.on ?? { value: true };
    live[control.prop] = on.value;
    code[control.prop] = on.code ? jsxCode(on.code) : on.value;
  }
  return { live, code };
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
        className="max-w-full flex-wrap"
        classNames={{ item: "font-mono text-meta" }}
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
   * largura toda, com todos os controles numa faixa embaixo. Sem ele, o
   * painel de opções fica ao lado.
   */
  layout?: "app";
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
  codeProps,
}: UsagePlaygroundProps) {
  const { messages } = useSiteLocale();
  const text = messages.componentDoc.playground;
  const loaded = given ? undefined : use(loadApiDoc(name));
  const defaults = given ?? (loaded ? apiDefaults(loaded) : {});
  const [values, setValues] = useState(() => initialValues(controls, defaults));
  const [more, setMore] = useState(false);
  const moreId = useId();
  const { live, code } = propsOf(controls, values, defaults);
  const Component = component as ComponentType<Record<string, unknown>>;
  const [first, ...rest] = controls;
  const set = (prop: string) => (value: string | boolean) =>
    setValues((current) => ({ ...current, [prop]: value }));
  const fixed = Object.fromEntries(
    Object.entries(codeProps ?? {}).map(([prop, value]) => [prop, jsxCode(value)]),
  );
  // Fora da casca do site: a AppBar e a BottomNav soltas não leem o estado
  // dela (o botão de menu, o Mais), como no app de quem copia o código.
  const preview = (
    <AppShellContext.Provider value={null}>
      <Component {...live}>{children}</Component>
    </AppShellContext.Provider>
  );
  const codeBlock = (
    <CodeBlock
      code={toJsx(name, { ...fixed, ...code }, defaults, children)}
      language="tsx"
      title={text.code}
      wrap
      className={cn(flush, "border-t border-border")}
    />
  );

  if (layout === "app") {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div
          role="group"
          aria-label={text.preview}
          // Altura fixa: o preview não muda de altura quando um controle muda.
          className={cn("bg-background text-foreground", exampleLayoutClass.app, "h-[640px]")}
        >
          {preview}
        </div>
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
          className="grid min-h-40 min-w-0 flex-1 place-items-center bg-muted p-8 @kit-sm:min-h-64"
        >
          {preview}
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
