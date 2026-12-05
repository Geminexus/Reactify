import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import {
  CONTRAST_AREAS,
  CONTRAST_PAIRS,
  compositeOver,
  contrastRatio,
  type ContrastArea,
  type ContrastPair,
} from "@geminexus/reactify/foundations/contrast";
import { useThemeTokens } from "./use-theme-tokens";

/**
 * Todos os tokens de cor de `tokens.css`, agrupados pelo papel. Um token
 * aparece no primeiro papel em que entra; os que têm o mesmo valor no tema
 * ativo viram "também usada por" do primeiro.
 */
const COLOR_ROLES = [
  {
    title: "Superfícies",
    tokens: [
      "background",
      "card",
      "popover",
      "secondary",
      "muted",
      "accent",
      "sidebar",
      "sidebar-accent",
    ],
  },
  {
    title: "Texto",
    tokens: [
      "foreground",
      "card-foreground",
      "popover-foreground",
      "secondary-foreground",
      "accent-foreground",
      "sidebar-foreground",
      "sidebar-accent-foreground",
      "muted-foreground",
    ],
  },
  {
    title: "Marca e ação",
    tokens: [
      "brand",
      "ring",
      "sidebar-ring",
      "primary",
      "sidebar-primary",
      "primary-foreground",
      "sidebar-primary-foreground",
      "primary-outline",
      "destructive",
      "destructive-foreground",
    ],
  },
  {
    title: "Estados",
    tokens: (["warning", "info", "progress", "success", "danger"] as const).flatMap((tone) => [
      `state-${tone}`,
      `state-${tone}-foreground`,
      `state-${tone}-solid`,
      `state-${tone}-solid-foreground`,
    ]),
  },
  { title: "Bordas", tokens: ["border", "sidebar-border", "input"] },
  { title: "Gráficos", tokens: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] },
] as const;

const ALL_COLOR_TOKENS = COLOR_ROLES.flatMap((role) => role.tokens);

interface Swatch {
  token: string;
  value: string;
  alsoUsedBy: string[];
}

/** Um bloco por valor: o primeiro token que o usa, e os demais como "também usada por". */
function groupByValue(tokens: Record<string, string>) {
  const byValue = new Map<string, Swatch>();
  return COLOR_ROLES.map((role) => {
    const swatches: Swatch[] = [];
    for (const token of role.tokens) {
      const value = tokens[token];
      const owner = byValue.get(value);
      if (owner) {
        owner.alsoUsedBy.push(token);
        continue;
      }
      const swatch = { token, value, alsoUsedBy: [] };
      byValue.set(value, swatch);
      swatches.push(swatch);
    }
    return { title: role.title, swatches };
  });
}

/** Os tokens de cor agrupados por papel, cada valor uma vez, lidos do CSS no tema ativo. */
export function ColorRoles() {
  const tokens = useThemeTokens(ALL_COLOR_TOKENS);
  return (
    <div className="flex flex-col gap-6">
      {groupByValue(tokens).map(({ title, swatches }) => (
        <section key={title}>
          <h3>{title}</h3>
          <div className="sb-unstyled grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
            {swatches.map(({ token, value, alsoUsedBy }) => (
              <div key={token} className="overflow-hidden rounded-md border border-border bg-card">
                <div
                  className="h-12 border-b border-border"
                  style={{ background: `var(--${token})` }}
                />
                <div className="flex flex-col gap-1 p-2">
                  <code className="font-mono text-meta text-foreground">--{token}</code>
                  {/* Quebra só nos espaços: um número partido ao meio se lê como outro valor. */}
                  <code className="break-normal font-mono text-meta text-muted-foreground">
                    {value}
                  </code>
                  {alsoUsedBy.length > 0 && (
                    // `div`, não `p`: a prosa do Storybook pinta `p code` com
                    // fundo branco fixo, ilegível no escuro.
                    <div className="text-meta text-muted-foreground">
                      Também usada por
                      {alsoUsedBy.map((name) => (
                        <code
                          key={name}
                          className="block font-mono text-meta text-foreground [overflow-wrap:anywhere]"
                        >
                          --{name}
                        </code>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

const AREA_TITLES: Record<ContrastArea, string> = {
  surfaces: "Texto e superfícies",
  action: "Primária e erro",
  focus: "Marca, foco e bordas de campo",
  sidebar: "Barra lateral",
  states: "Estados",
  tones: "Tons sólidos e contornos",
};

const PAIR_TOKENS = [
  ...new Set(CONTRAST_PAIRS.flatMap((pair) => [pair.fg, pair.bg, "background"])),
];

const ratioFormat = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function pairBackground(pair: ContrastPair, tokens: Record<string, string>, isDark: boolean) {
  const tint = pair.bgTint?.[isDark ? "dark" : "light"];
  return tint === undefined
    ? tokens[pair.bg]
    : compositeOver(tokens[pair.bg], tint, tokens.background);
}

/** A amostra pintada com as cores do par: texto, ou um fio de 2px para marca não textual. */
function PairSample({ pair, fg, bg }: { pair: ContrastPair; fg: string; bg: string }) {
  return (
    <span
      className="inline-flex min-w-28 items-center justify-center rounded-sm border border-border px-3 py-2"
      style={{ background: bg }}
    >
      {pair.min === 4.5 ? (
        <span className="text-ui" style={{ color: fg }}>
          Texto de exemplo
        </span>
      ) : (
        <span className="size-5 rounded-xs border-2" style={{ borderColor: fg }} />
      )}
    </span>
  );
}

/**
 * Os pares de `CONTRAST_PAIRS`, a mesma lista que `contrast.test.ts` cobre,
 * agrupados por área: amostra real, razão calculada agora e o selo AA.
 */
export function ContrastRows() {
  const tokens = useThemeTokens(PAIR_TOKENS);
  const isDark = document.documentElement.classList.contains("dark");
  return (
    <div className="flex flex-col gap-6">
      {CONTRAST_AREAS.map((area) => (
        <section key={area}>
          <h3>{AREA_TITLES[area]}</h3>
          {/* Colunas fixas: as tabelas de cada área alinham umas com as outras. */}
          <table className="table-fixed">
            <colgroup>
              <col className="w-48" />
              <col />
              <col className="w-24" />
              <col className="w-44" />
            </colgroup>
            <thead>
              <tr>
                <th>Amostra</th>
                <th>Par</th>
                <th>Razão</th>
                <th>AA</th>
              </tr>
            </thead>
            <tbody>
              {CONTRAST_PAIRS.filter((pair) => pair.area === area).map((pair) => {
                const fg = tokens[pair.fg];
                const bg = pairBackground(pair, tokens, isDark);
                const ratio = contrastRatio(fg, bg);
                const passes = ratio >= pair.min;
                return (
                  <tr key={pair.name}>
                    <td>
                      <PairSample pair={pair} fg={fg} bg={bg} />
                    </td>
                    <td>
                      {pair.name}
                      <br />
                      <code>--{pair.fg}</code> sobre <code>--{pair.bg}</code>
                    </td>
                    <td className="tabular-nums">{ratioFormat.format(ratio)}:1</td>
                    <td>
                      <Chip variant="tonal" color={passes ? "success" : "danger"} density="compact">
                        {passes ? "AA" : "Abaixo do AA"} · mín. {pair.min.toLocaleString("pt-BR")}:1
                      </Chip>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
