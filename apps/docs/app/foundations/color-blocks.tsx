import { ButtonToggle } from "@geminexus/reactify/components/actions/button-toggle/button-toggle";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { CodeBlock } from "@geminexus/reactify/components/content/code-block/code-block";
import type { KitTone } from "@geminexus/reactify/foundations/vocabulary";
import {
  CONTRAST_AREAS,
  CONTRAST_PAIRS,
  compositeOver,
  contrastRatio,
  type ContrastPair,
} from "@geminexus/reactify/foundations/contrast";
import { useFormat } from "@geminexus/reactify/helpers";
import { ThemeScope, useTheme } from "@geminexus/reactify/lib/theme";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@geminexus/reactify/primitives/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { useSiteLocale } from "../i18n";

// Os blocos vivos da página de Cor (`content/<idioma>/estilos/cor.mdx`): os
// textos e os dados vêm do MDX (traduzíveis com a página); os rótulos fixos,
// do dicionário do site.

/**
 * O valor de cada token de cor no tema em vigor, em hex, e relido quando o
 * tema muda (a classe do `<html>`). Os tokens derivados da marca
 * (`oklch(from var(--brand) …)`) só o navegador resolve: cada um pinta um
 * pixel de um `canvas`, que devolve o sRGB final. Antes de montar (no HTML
 * pré-renderizado), vazio.
 */
function useThemeTokens(names: readonly string[]): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    const probe = document.createElement("span");
    probe.hidden = true;
    document.body.append(probe);
    const context = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    });
    const hex = (name: string) => {
      if (!context) return "";
      probe.style.color = `var(--${name})`;
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = getComputedStyle(probe).color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
      return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    };
    const read = () => setValues(Object.fromEntries(names.map((name) => [name, hex(name)])));
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      observer.disconnect();
      probe.remove();
    };
  }, [names]);
  return values;
}

/**
 * Preto ou branco sobre a cor, o que contrastar mais: a mesma conta do
 * `--primary-foreground` do kit (pela luminância Y, corte em 0,179). Serve ao
 * papel sem um token de texto que valha nos dois temas (o teal da marca).
 */
const autoInk = (color: string) =>
  `color(from ${color} xyz-d65 calc(0.9505 * clamp(0, (0.179 - y) * 999, 1)) clamp(0, (0.179 - y) * 999, 1) calc(1.089 * clamp(0, (0.179 - y) * 999, 1)))`;

/**
 * Um papel de cor: o nome, o token, onde se usa e o token do texto da
 * amostra (sem ele, preto ou branco conforme o fundo).
 */
export interface ColorRole {
  name: string;
  token: string;
  use: string;
  /** O token da cor do "Aa" sobre a amostra. */
  ink?: string;
}

/** Os papéis principais, cada um com a amostra pintada pelo próprio token. */
export function ColorRoles({ roles }: { roles: readonly ColorRole[] }) {
  return (
    <ul className="m-0 my-4 grid list-none grid-cols-2 gap-3 p-0 xl:grid-cols-3">
      {roles.map((role) => (
        <li key={role.token} className="overflow-hidden rounded-lg border border-border bg-card">
          <div
            aria-hidden
            className="flex h-14 items-end border-b border-border px-3 py-1.5 text-heading font-bold md:h-20 md:py-2"
            style={{
              background: `var(--${role.token})`,
              color: role.ink ? `var(--${role.ink})` : autoInk(`var(--${role.token})`),
            }}
          >
            Aa
          </div>
          <div className="flex flex-col gap-0.5 px-3 py-2.5">
            <span className="text-ui font-semibold text-foreground">{role.name}</span>
            <code className="font-mono text-meta [overflow-wrap:anywhere] text-muted-foreground">
              --{role.token}
            </code>
            <span className="text-meta text-muted-foreground">{role.use}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Um estado: o rótulo, o tom do kit e o ícone (a cor nunca fala sozinha). */
export interface StateSample {
  label: string;
  color: KitTone;
  icon: ReactNode;
}

/** Os estados como carimbos (`Chip` `stamp`), com ícone e rótulo. */
export function StateChips({ states }: { states: readonly StateSample[] }) {
  return (
    <div className="my-4 flex flex-wrap gap-2.5">
      {states.map((state) => (
        <Chip key={state.label} variant="stamp" color={state.color} prependIcon={state.icon}>
          {state.label}
        </Chip>
      ))}
    </div>
  );
}

/** Uma marca possível: o nome (o rótulo do botão) e o valor CSS. */
export interface BrandOption {
  label: string;
  value: string;
}

/**
 * Troca a marca de uma amostra: um `--brand` só muda o botão principal, o
 * link, o foco e as marcas pequenas (o kit deriva o resto em `.light` e
 * `.dark`). A amostra (`children`) é desenhada com a marca escolhida, e o
 * trecho de CSS mostra o valor. A primeira opção é a marca do kit.
 */
export function BrandSwap({
  brands,
  children,
}: {
  brands: readonly BrandOption[];
  children: ReactNode;
}) {
  const { messages } = useSiteLocale();
  const { resolvedTheme } = useTheme();
  const [picked, setPicked] = useState([brands[0]?.value ?? ""]);
  const brand = brands.find((item) => item.value === picked[0]) ?? brands[0];
  const custom = brand !== brands[0];
  const text = messages.foundations.color;
  const sample = (
    <div className="flex flex-wrap items-center gap-3">
      {children}
      <span className="inline-flex h-9 items-center rounded-md px-3 text-ui text-muted-foreground outline-2 outline-offset-2 outline-ring">
        {text.focusRing}
      </span>
    </div>
  );
  return (
    <div className="my-4 overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex flex-col gap-5 bg-background p-5 sm:flex-row sm:items-center sm:gap-6 md:p-6">
        <ButtonToggle
          label={text.brandPicker}
          items={brands.map((item) => ({
            value: item.value,
            label: item.label,
            icon: (
              <span
                aria-hidden
                className="block size-4 rounded-full"
                style={{ background: item.value }}
              />
            ),
          }))}
          value={picked}
          onValueChange={setPicked}
          mandatory
          iconOnly
          className="self-start sm:self-center"
        />
        {/* A marca do kit vale sem escopo; outra marca entra num escopo do
            tema em vigor, onde o kit deriva a ação e o foco da `--brand` dele.
            Só depois de escolher: o HTML pré-renderizado não sabe o tema. */}
        {custom ? (
          <ThemeScope
            theme={resolvedTheme}
            className="bg-transparent"
            style={{ "--brand": brand.value } as CSSProperties}
          >
            {sample}
          </ThemeScope>
        ) : (
          sample
        )}
      </div>
      <CodeBlock
        code={`:root {\n  --brand: ${brand.value};\n}`}
        language="css"
        title={text.brandFile}
        className="rounded-none border-0 border-t border-border bg-transparent dark:bg-transparent"
      />
    </div>
  );
}

/** A mesma amostra nos dois temas, lado a lado (um abaixo do outro no celular). */
export function ThemePair({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 grid grid-cols-1 overflow-hidden rounded-lg border border-border sm:grid-cols-2">
      <ThemeScope theme="light" className="p-5">
        {children}
      </ThemeScope>
      <ThemeScope theme="dark" className="p-5">
        {children}
      </ThemeScope>
    </div>
  );
}

const PAIR_TOKENS = [
  ...new Set(CONTRAST_PAIRS.flatMap((pair) => [pair.fg, pair.bg, "background"])),
];

function pairBackground(pair: ContrastPair, tokens: Record<string, string>, isDark: boolean) {
  const tint = pair.bgTint?.[isDark ? "dark" : "light"];
  return tint === undefined
    ? tokens[pair.bg]
    : compositeOver(tokens[pair.bg], tint, tokens.background);
}

/**
 * Os pares de `CONTRAST_PAIRS` (a lista que o `contrast.test.ts` do kit
 * cobre nos dois temas), por área: a amostra pintada, a razão calculada no
 * tema em vigor e o selo AA. A razão só aparece no navegador.
 */
export function ContrastTable() {
  const { messages } = useSiteLocale();
  const { formatNumber } = useFormat();
  const { resolvedTheme } = useTheme();
  const tokens = useThemeTokens(PAIR_TOKENS);
  const text = messages.foundations.color.contrast;
  const ready = Object.keys(tokens).length > 0;
  const decimal = (value: number) => formatNumber("decimal", value, { fractionDigits: 2 }) ?? "";
  // A lista é longa (todos os pares do kit): fica recolhida, como todo detalhe da página.
  return (
    <Collapsible className="my-4 rounded-lg border border-border">
      <CollapsibleTrigger className="group flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3.5 text-ui font-semibold focus-visible:focus-outline">
        {text.show(formatNumber("integer", CONTRAST_PAIRS.length) ?? "")}
        <ChevronDownIcon
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-fast) group-data-[panel-open]:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-8 px-3.5 pb-4">
          {CONTRAST_AREAS.map((area) => (
            <section key={area}>
              <h3 className="mb-2 text-title text-foreground">{text.areas[area]}</h3>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[36rem] table-fixed border-collapse text-ui">
                  <colgroup>
                    <col className="w-44" />
                    <col />
                    <col className="w-24" />
                    <col className="w-40" />
                  </colgroup>
                  <thead className="bg-muted text-start text-meta text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-3 py-2 text-start font-medium">
                        {text.columns.sample}
                      </th>
                      <th scope="col" className="px-3 py-2 text-start font-medium">
                        {text.columns.pair}
                      </th>
                      <th scope="col" className="px-3 py-2 text-end font-medium">
                        {text.columns.ratio}
                      </th>
                      <th scope="col" className="px-3 py-2 text-start font-medium">
                        {text.columns.level}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {CONTRAST_PAIRS.filter((pair) => pair.area === area).map((pair) => {
                      const fg = tokens[pair.fg];
                      const bg = ready
                        ? pairBackground(pair, tokens, resolvedTheme === "dark")
                        : undefined;
                      const ratio = ready && fg && bg ? contrastRatio(fg, bg) : undefined;
                      const passes = ratio !== undefined && ratio >= pair.min;
                      return (
                        <tr key={pair.name} className="border-t border-border align-middle">
                          <td className="px-3 py-2">
                            <span
                              className="inline-flex min-w-28 items-center justify-center rounded-sm border border-border px-3 py-2"
                              style={{ background: bg ?? `var(--${pair.bg})` }}
                            >
                              {pair.min === 4.5 ? (
                                <span style={{ color: `var(--${pair.fg})` }}>
                                  {text.sampleText}
                                </span>
                              ) : (
                                <span
                                  className="size-5 rounded-xs border-2"
                                  style={{ borderColor: `var(--${pair.fg})` }}
                                />
                              )}
                            </span>
                          </td>
                          <td className="px-3 py-2">
                            <span className="block text-foreground">{pair.name}</span>
                            <span className="block text-meta [overflow-wrap:anywhere] text-muted-foreground">
                              <code className="font-mono">--{pair.fg}</code> {text.over}{" "}
                              <code className="font-mono">--{pair.bg}</code>
                            </span>
                          </td>
                          <td className="px-3 py-2 text-end tabular-nums">
                            {ratio === undefined ? "—" : `${decimal(ratio)}:1`}
                          </td>
                          <td className="px-3 py-2">
                            {ratio !== undefined && (
                              <Chip
                                variant="tonal"
                                color={passes ? "success" : "danger"}
                                density="compact"
                              >
                                {passes ? text.passes : text.fails} ·{" "}
                                {text.minimum(formatNumber("decimal", pair.min) ?? "")}
                              </Chip>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
