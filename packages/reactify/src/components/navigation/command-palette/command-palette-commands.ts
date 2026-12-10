// As leituras da paleta sem componente: o atalho, a ordem e o filtro dos
// comandos e os nomes de tecla do `aria-keyshortcuts`. Interno.
import { useEffect, useRef } from "react";

import { searchItems } from "../../../lib/collection";
import { warnOnce } from "../../../lib/dev-warning";
import type { CommandGroupConfig, CommandItemConfig, CommandPaletteProps } from "./command-palette";

/**
 * Ctrl+K / ⌘K no documento chama `toggle`. Só a tecla pura conta: com Shift
 * ou Alt é outro atalho, de outro dono; tecla repetida e evento já tratado
 * (`defaultPrevented`) ficam de fora.
 */
export function useToggleShortcut(enabled: boolean, toggle: () => void) {
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.defaultPrevented) return;
      if (event.shiftKey || event.altKey) return;
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}

/**
 * Os recentes e os grupos que aparecem: sem as ações ocultas, com os recentes
 * fora do grupo de origem (id que não existe é ignorado) e cada lista passada
 * pelo `select` (o filtro da busca).
 */
export function arrangeCommands(
  groups: ReadonlyArray<CommandGroupConfig>,
  recent: ReadonlyArray<string>,
  select: (items: ReadonlyArray<CommandItemConfig>) => ReadonlyArray<CommandItemConfig>,
) {
  const visibleGroups = groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.show !== false),
  }));
  const byId = new Map(
    visibleGroups.flatMap((group) => group.items.map((item) => [item.id, item])),
  );
  const recentItems = [...new Set(recent)].flatMap((id) => byId.get(id) ?? []);
  const recentIds = new Set(recentItems.map((item) => item.id));
  return {
    shownRecent: destructiveLast(select(recentItems)),
    shownGroups: visibleGroups.map((group) => ({
      ...group,
      items: destructiveLast(select(group.items.filter((item) => !recentIds.has(item.id)))),
    })),
  };
}

/** Os comandos destrutivos vão para o fim da lista, como no menu; a ordem dada se mantém. */
function destructiveLast(
  items: ReadonlyArray<CommandItemConfig>,
): ReadonlyArray<CommandItemConfig> {
  return [
    ...items.filter((item) => !item.destructive),
    ...items.filter((item) => item.destructive),
  ];
}

// O `textValue` é o texto do rótulo em nó (o `label` em texto já basta).
const commandSearchKeys = ["label", "textValue", "keywords", "description"];

/**
 * Os comandos que passam na busca. O padrão é a busca do motor de dados
 * (`searchItems`) no rótulo, nas `keywords` e na `description` em texto, sem
 * caixa nem acento: a busca inteira casa como trecho de um deles ou, com
 * várias palavras, cada palavra casa pelo começo de uma palavra de qualquer
 * um deles. Quem casa no rótulo vem antes
 * de quem casa só nos sinônimos ou na descrição, na ordem dada. Com `false` ou
 * com função, a ordem é a dada. Com a busca vazia (ou só espaços), tudo passa.
 */
export function filterCommands(
  items: ReadonlyArray<CommandItemConfig>,
  filter: NonNullable<CommandPaletteProps["filter"]>,
  search: string,
  locale: string,
): ReadonlyArray<CommandItemConfig> {
  if (filter === false || search.trim() === "") return items;
  if (typeof filter === "function") return items.filter((item) => filter(item, search));
  const found = searchItems(items, search, { locale, search: { keys: commandSearchKeys } });
  const byLabel = new Set(
    searchItems(found, search, { locale, search: { keys: ["label", "textValue"] } }),
  );
  return [
    ...found.filter((item) => byLabel.has(item)),
    ...found.filter((item) => !byLabel.has(item)),
  ];
}

/** Nomes de tecla do `aria-keyshortcuts`; as demais teclas seguem como vieram. */
const ariaKeyNames: Record<string, string> = {
  ctrl: "Control",
  control: "Control",
  "⌃": "Control",
  "⌘": "Meta",
  cmd: "Meta",
  command: "Meta",
  meta: "Meta",
  shift: "Shift",
  "⇧": "Shift",
  alt: "Alt",
  option: "Alt",
  "⌥": "Alt",
};

/** Teclas como o leitor de tela espera (`Control+Shift+N`); o texto à vista não muda. */
export function ariaKeyShortcuts(keys: ReadonlyArray<string>) {
  return keys.map((key) => ariaKeyNames[key.toLowerCase()] ?? key).join("+");
}

/** Avisa em dev quando a paleta não tem por onde abrir (sem estado, ativador nem atalho). */
export function warnIfNeverOpens(neverOpens: boolean) {
  if (!neverOpens) return;
  warnOnce(
    "CommandPalette: sem `open`, `defaultOpen`, `trigger` e com `shortcut={false}`, a paleta nunca abre. Ligue o atalho, passe `trigger={<Button>...</Button>}` ou `open` com `onOpenChange`.",
  );
}
