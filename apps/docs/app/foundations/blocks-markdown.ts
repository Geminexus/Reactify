import { spaceScale } from "@geminexus/reactify";
import { kitIconNames } from "@geminexus/reactify/lib/icons";

import type { SiteMessages } from "../i18n/pt-BR";
import { iconCatalog } from "./icon-catalog";

// O Markdown dos blocos vivos de Estilos e Recursos, para o `.md` da página e o
// `llms-full.txt`: o leitor de texto recebe os mesmos nomes e valores que a
// tela mede. Os valores saem do `tokens.css` do kit (o primeiro de cada
// variável, o do tema; o bloco do movimento reduzido vem depois e zera tudo).

/** O valor de `--nome` no CSS dado (a primeira declaração); `undefined` sem ela. */
export function cssVar(css: string, name: string): string | undefined {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`--${escaped}:\\s*([^;]+);`).exec(css)?.[1].trim();
}

const table = (head: readonly string[], rows: readonly (readonly string[])[]) =>
  [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ].join("\n");

const code = (text: string) => `\`${text}\``;

const TYPE_ROLES = ["display", "heading", "title", "body", "meta", "ui", "caption"] as const;
const RADII = ["xs", "sm", "md", "lg", "xl"] as const;
const SHADOWS = ["xs", "sm", "md", "lg"] as const;
const MOTION = [
  "duration-press",
  "duration-fast",
  "duration-base",
  "duration-slow",
  "duration-loop",
  "duration-spin",
  "ease-enter",
  "ease-exit",
  "ease-shake",
  "ease-loop",
] as const;

/**
 * O Markdown de cada bloco vivo, pelo nome do elemento no MDX. `tokensCss` é
 * o texto do `foundations/tokens.css` do kit.
 */
export function foundationBlocksMarkdown(
  tokensCss: string,
  messages: SiteMessages,
): Record<string, string> {
  const value = (name: string) => code(cssVar(tokensCss, name) ?? "—");
  const icons = messages.foundations.icons;
  return {
    FontFamilies: table(
      ["Token", "Valor"],
      ["font-sans", "font-mono"].map((name) => [code(`--${name}`), value(name)]),
    ),
    TypeScale: table(
      ["Classe", "Tamanho", "Linha", "Peso"],
      TYPE_ROLES.map((role) => [
        code(`text-${role}`),
        value(`text-${role}`),
        value(`text-${role}--line-height`),
        cssVar(tokensCss, `text-${role}--font-weight`) ? value(`text-${role}--font-weight`) : "—",
      ]),
    ),
    SpaceScale: table(
      ["SpaceToken", "--spacing", "px"],
      Object.entries(spaceScale).map(([token, times]) => [
        code(token),
        `× ${times}`,
        `${times * 4}`,
      ]),
    ),
    RadiusScale: table(
      ["Classe", "Valor"],
      RADII.map((size) => [code(`rounded-${size}`), value(`radius-${size}`)]),
    ),
    ShadowScale: SHADOWS.map((size) => code(`shadow-${size}`)).join(", "),
    MotionTokens: table(
      [messages.foundations.motion.token, messages.foundations.motion.value],
      MOTION.map((name) => [code(`--${name}`), value(name)]),
    ),
    IconRoles: table(
      [icons.columns.key, icons.columns.where],
      kitIconNames.map((key) => [code(key), icons.roles[key]]),
    ),
    IconCatalog: iconCatalog.map(({ name, use }) => `- ${code(name)}: ${use}`).join("\n"),
  };
}
