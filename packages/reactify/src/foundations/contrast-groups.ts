import type { ContrastPair } from "./contrast";
import { progressToneTokens } from "./progress-colors";
import { kitTones } from "./vocabulary";

/*
 * Grupos de pares de contraste gerados por componente, separados da lista
 * principal de `contrast.ts`. Cada grupo entra em `CONTRAST_PAIRS`.
 */

// Selo apagado do `Chip` (cor `var(--muted-foreground)`): o texto apagado sobre o
// próprio tom a 14% (o `tonal` de cor livre, `color-mix` com transparente),
// sobre o fundo e sobre o cartão (a tabela dentro de um `Card`).
export const mutedBadgePairs: ReadonlyArray<ContrastPair> = (
  [
    ["fundo", "background"],
    ["cartão", "card"],
  ] as const
).map(([surface, tintOver]) => ({
  area: "tones" as const,
  name: `selo apagado sobre o ${surface} (texto apagado tingido a 14%)`,
  fg: "muted-foreground" as const,
  bg: "muted-foreground" as const,
  min: 4.5 as const,
  bgTint: { light: 0.14, dark: 0.14 },
  tintOver,
}));

// Linha marcada da `DataTable` (seleção múltipla): o texto e o texto apagado
// sobre a primária tingida (`bg-primary/10`, `/20` no escuro; o par do `tonal`
// da primária do Chip), sobre o fundo e sobre o cartão (a tabela num `Card`).
export const selectedRowPairs: ReadonlyArray<ContrastPair> = (
  [
    ["texto", "foreground"],
    ["texto apagado", "muted-foreground"],
  ] as const
).flatMap(([text, fg]) =>
  (
    [
      ["fundo", "background"],
      ["cartão", "card"],
    ] as const
  ).map(([surface, tintOver]) => ({
    area: "surfaces" as const,
    name: `${text} da linha marcada da tabela sobre o ${surface} (primária tingida)`,
    fg,
    bg: "primary" as const,
    min: 4.5 as const,
    bgTint: { light: 0.1, dark: 0.2 },
    tintOver,
  })),
);

// Ícone do tom no toast (`toast.*`): a cor do tom sobre o popover, marca não
// textual que pede 3:1 (o texto do toast é o par "texto sobre popover"). O
// Alert não precisa de par novo: `tonal` é o par de estado, `flat` o do
// sólido e `outlined` o contorno sobre fundo e cartão, já declarados.
export const toastIconPairs: ReadonlyArray<ContrastPair> = (
  [
    ["sucesso", "state-success-foreground"],
    ["informação", "state-info-foreground"],
    ["aviso", "state-warning-foreground"],
    ["erro de estado", "state-danger-foreground"],
  ] as const
).map(([tone, fg]) => ({
  area: "tones" as const,
  name: `ícone de ${tone} do toast sobre popover`,
  fg,
  bg: "popover" as const,
  min: 3 as const,
}));

// Contorno (`outlined`) e texto de cada tom de estado sobre o fundo e sobre o
// cartão: texto na cor do tom, então AA (4,5:1).
const outlineTones = [
  ["aviso", "state-warning-foreground"],
  ["informação", "state-info-foreground"],
  ["andamento", "state-progress-foreground"],
  ["sucesso", "state-success-foreground"],
  ["erro de estado", "state-danger-foreground"],
] as const;

export const toneOutlinePairs: ReadonlyArray<ContrastPair> = outlineTones.flatMap(([tone, fg]) =>
  (
    [
      ["fundo", "background"],
      ["cartão", "card"],
    ] as const
  ).map(([surface, bg]) => ({
    area: "tones" as const,
    name: `contorno de ${tone} sobre ${surface}`,
    fg,
    bg,
    min: 4.5 as const,
  })),
);

// Traço do `Progress` em cada tom do kit (`progressToneTokens`): marca gráfica
// que pede 3:1 contra o trilho (`border`) e contra as superfícies em volta,
// para a parte feita se ler sem depender do trilho.
const progressSurfaces = [
  ["trilho", "border"],
  ["fundo", "background"],
  ["cartão", "card"],
] as const;

export const progressPairs: ReadonlyArray<ContrastPair> = kitTones.flatMap((tone) =>
  progressSurfaces.map(([surface, bg]) => ({
    area: "tones" as const,
    name: `traço do progresso (${tone}) sobre o ${surface}`,
    fg: progressToneTokens[tone],
    bg,
    min: 3 as const,
  })),
);

// O tonal neutro um degrau acima, dentro do `Card` tonal: o texto sobre a
// secundária elevada (chip e avatar tonais) e sobre o hover dela. Só o tonal
// neutro lê o `--accent-raised` (pelo `--tonal-hover`): o texto apagado e o
// erro sobre o `--accent` de lá seguem os pares do `--accent`.
export const raisedSurfacePairs: ReadonlyArray<ContrastPair> = [
  {
    area: "surfaces",
    name: "texto sobre secundária elevada (tonal dentro do cartão tonal)",
    fg: "secondary-foreground",
    bg: "secondary-raised",
    min: 4.5,
  },
  {
    area: "surfaces",
    name: "texto do tonal neutro no hover dentro do cartão tonal (accent elevado)",
    fg: "secondary-foreground",
    bg: "accent-raised",
    min: 4.5,
  },
];

// Campo `tonal`: o mesmo fundo `muted` do `filled`, com o fio em volta em
// `muted-foreground`, que passa os 3:1 de componente sobre o próprio fundo e
// sobre o fundo da página (o `border` não chega lá).
export const tonalFieldPairs: ReadonlyArray<ContrastPair> = [
  {
    area: "surfaces",
    name: "fio do campo tonal sobre muted",
    fg: "muted-foreground",
    bg: "muted",
    min: 3,
  },
  {
    area: "surfaces",
    name: "fio do campo tonal sobre o fundo",
    fg: "muted-foreground",
    bg: "background",
    min: 3,
  },
];

// Superfície `solo` (`surfaceProps`): o fundo neutro `muted`, sem borda, e o
// hover na `secondary`, com o texto de cada tom do kit (o `color` tinge só o
// texto). O texto neutro sobre `muted` é o par do campo `filled`.
const soloTones = [
  ["primária", "primary-outline"],
  ["neutro", "foreground"],
  ["informação", "state-info-foreground"],
  ["andamento", "state-progress-foreground"],
  ["sucesso", "state-success-foreground"],
  ["aviso", "state-warning-foreground"],
  ["erro de estado", "state-danger-foreground"],
  ["destrutivo", "destructive"],
] as const;

export const soloPairs: ReadonlyArray<ContrastPair> = soloTones.flatMap(([tone, fg]) =>
  (
    [
      ["muted", "muted"],
      ["secondary (hover)", "secondary"],
    ] as const
  ).map(([surface, bg]) => ({
    area: "tones" as const,
    name: `texto do solo (${tone}) sobre ${surface}`,
    fg,
    bg,
    min: 4.5 as const,
  })),
);
