import type { ClassNameValue } from "./customization";
import { mergePartClass } from "./part-class";
import { warnOnce } from "./dev-warning";
import { cn } from "./utils";
import type { KitComponentName, KitDefaults } from "./kit-defaults";

/*
 * A soma das classes dos padrões (`className` e `classNames`) do
 * `useKitDefaults`. Interno: mora fora do `kit-defaults.tsx` só pelo tamanho.
 */

/**
 * Os componentes cujas `classNames` declaram estado (`ClassNames<P, S>`) e
 * aceitam função por parte. Componente novo com estado entra aqui; nos outros,
 * a função que chega por cast ou JS é ignorada com aviso em dev.
 *
 * @internal
 */
export const classStateComponents = new Set<KitComponentName>([
  "Avatar",
  "Button",
  "Carousel",
  "Chip",
  // Só as partes da lista de navegação (repassadas à `NavList`) têm estado.
  "Drawer",
  "Fab",
  "Image",
  "ImageCompare",
  "ListItem",
  "LoadingOverlay",
  "NavList",
  "ScrollRow",
  "Tabs",
]);

type PartClasses = Record<string, ClassNameValue<unknown>>;

// O valor da chave `key` do componente em cada nível, de fora para dentro.
export function ownValues(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  key: string,
): unknown[] {
  return levels.map((level) => (level[component] as Record<string, unknown> | undefined)?.[key]);
}

// O `className` dos níveis somado ao da instância. Sem classe em nenhum
// nível, devolve o da instância como veio.
export function resolveClassName(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  given: unknown,
): string | undefined {
  const fromLevels = ownValues(levels, component, "className").filter(
    (value): value is string => typeof value === "string",
  );
  if (fromLevels.length === 0) return typeof given === "string" ? given : undefined;
  return cn(...fromLevels, typeof given === "string" ? given : undefined);
}

// O aviso da função numa peça sem estado (fora de `classStateComponents`).
function warnStatelessFunction(component: KitComponentName, part: string) {
  warnOnce(
    `${component}.classNames.${part}: função só vale em peça com estado; usando só as strings.`,
  );
}

/**
 * As `classNames` da instância prontas para a peça: na peça sem estado, a
 * parte com função sai, com aviso em dev. Sem função (ou na peça com estado),
 * devolve o mesmo objeto, para quem compara a referência.
 */
export function instanceClassNames(component: KitComponentName, given: unknown): unknown {
  if (typeof given !== "object" || given === null || classStateComponents.has(component)) {
    return given;
  }
  const entries = Object.entries(given as PartClasses);
  if (!entries.some(([, value]) => typeof value === "function")) return given;
  for (const [part, value] of entries) {
    if (typeof value === "function") warnStatelessFunction(component, part);
  }
  return Object.fromEntries(entries.filter(([, value]) => typeof value !== "function"));
}

// As `classNames` dos níveis somadas às da instância, parte a parte. Sem
// `classNames` em nenhum nível, devolve as da instância como vieram (já
// filtradas pelo `instanceClassNames`). Parte só com strings sai string; parte
// com função (na peça que declara estado) sai função, que avalia cada nível
// com o estado e soma na mesma ordem (de fora para dentro, a instância por
// último). A peça a lê pelo `resolvePartClass`. Na peça sem estado, a função
// que chegou por cast ou JS sai com aviso em dev, e a parte junta só as strings.
export function resolveClassNames(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  given: unknown,
): PartClasses | undefined {
  const maps = [...ownValues(levels, component, "classNames"), given].filter(
    (value): value is Partial<PartClasses> => typeof value === "object" && value !== null,
  );
  if (maps.length === 0) return undefined;
  if (maps.length === 1 && maps[0] === given) return given as PartClasses;
  const parts = new Set(maps.flatMap((map) => Object.keys(map)));
  const merged: PartClasses = {};
  for (const part of parts) {
    const values = maps.map((map) => map[part]);
    const hasFunction = values.some((value) => typeof value === "function");
    if (!hasFunction || classStateComponents.has(component)) {
      merged[part] = mergePartClass(values);
    } else {
      warnStatelessFunction(component, part);
      merged[part] = mergePartClass(values.filter((value) => typeof value !== "function"));
    }
  }
  return merged;
}
