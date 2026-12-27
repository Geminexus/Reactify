/**
 * Atalhos de teclado num formato de texto só: `"mod+k"`, `"shift+?"`,
 * `"g i"` não (sequência fica fora). `mod` é ⌘ no Mac e Ctrl no resto.
 */

/** As teclas modificadoras que o formato aceita. */
const modifierNames = ["mod", "ctrl", "meta", "alt", "shift"] as const;
type Modifier = (typeof modifierNames)[number];

/** Um atalho lido: os modificadores e a tecla principal, em minúsculas. */
export interface ParsedShortcut {
  modifiers: readonly Modifier[];
  key: string;
}

const aliases: Record<string, string> = {
  esc: "escape",
  return: "enter",
  space: " ",
  spacebar: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  del: "delete",
  cmd: "meta",
  command: "meta",
  control: "ctrl",
  option: "alt",
  opt: "alt",
};

/**
 * Lê um atalho escrito como `"mod+shift+k"`: partes separadas por `+`, sem
 * diferenciar caixa. A última parte é a tecla; as outras, modificadores
 * (`mod`, `ctrl`, `meta`, `alt`, `shift`). Para a tecla `+`, escreva `plus`.
 */
export function parseShortcut(shortcut: string): ParsedShortcut {
  const parts = shortcut
    .toLowerCase()
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => (part === "plus" ? "+" : (aliases[part] ?? part)));
  const key = parts[parts.length - 1] ?? "";
  const modifiers = parts
    .slice(0, -1)
    .filter((part): part is Modifier => (modifierNames as readonly string[]).includes(part));
  return { modifiers, key };
}

/**
 * Se o aparelho é da Apple (⌘ no lugar de Ctrl). No servidor, `false`: o
 * primeiro desenho mostra Ctrl, e o navegador troca depois de assumir.
 */
export function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  const data = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData;
  return /mac|iphone|ipad|ipod/i.test(data?.platform ?? navigator.platform ?? navigator.userAgent);
}

/** Se o evento de teclado é o atalho. `mod` casa ⌘ no Mac e Ctrl no resto. */
export function matchShortcut(
  event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">,
  shortcut: string | ParsedShortcut,
  apple = isApplePlatform(),
): boolean {
  const { modifiers, key } = typeof shortcut === "string" ? parseShortcut(shortcut) : shortcut;
  if (key === "" || event.key.toLowerCase() !== key) return false;
  const wants = (name: Modifier) => modifiers.includes(name);
  const ctrl = wants("ctrl") || (wants("mod") && !apple);
  const meta = wants("meta") || (wants("mod") && apple);
  // Tecla que já é um símbolo com Shift ("?", "+") não exige o Shift escrito.
  const symbol = key.length === 1 && !/[a-z0-9 ]/.test(key);
  return (
    event.ctrlKey === ctrl &&
    event.metaKey === meta &&
    event.altKey === wants("alt") &&
    (symbol || event.shiftKey === wants("shift"))
  );
}

const appleSymbols: Record<string, string> = {
  mod: "⌘",
  meta: "⌘",
  ctrl: "⌃",
  alt: "⌥",
  shift: "⇧",
};

const otherLabels: Record<string, string> = {
  mod: "Ctrl",
  meta: "Win",
  ctrl: "Ctrl",
  alt: "Alt",
  shift: "Shift",
};

const keySymbols: Record<string, string> = {
  enter: "↵",
  escape: "Esc",
  backspace: "⌫",
  delete: "Del",
  tab: "Tab",
  " ": "Espaço",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
};

/** O nome por extenso de cada tecla que aparece como símbolo, para o leitor de tela. */
const spokenNames: Record<string, string> = {
  "⌘": "Command",
  "⌃": "Control",
  "⌥": "Option",
  "⇧": "Shift",
  "↵": "Enter",
  "⌫": "Backspace",
  "↑": "Seta para cima",
  "↓": "Seta para baixo",
  "←": "Seta para a esquerda",
  "→": "Seta para a direita",
};

/** Uma tecla do atalho, pronta para desenhar: o que aparece e o que se lê. */
export interface ShortcutKey {
  /** O texto da tecla ("⌘", "Ctrl", "K"). */
  label: string;
  /** O nome por extenso, quando o texto é um símbolo ("Command"). */
  spoken?: string;
}

/**
 * As teclas de um atalho como a pessoa as vê no teclado dela: `"mod+k"` vira
 * ⌘ e K no Mac, Ctrl e K no resto.
 *
 * @example
 * shortcutKeys("mod+shift+p", true).map((key) => key.label); // ["⌘", "⇧", "P"]
 */
export function shortcutKeys(shortcut: string, apple = isApplePlatform()): ShortcutKey[] {
  const { modifiers, key } = parseShortcut(shortcut);
  const labels = [
    ...modifiers.map((name) => (apple ? appleSymbols[name] : otherLabels[name])),
    keySymbols[key] ??
      (key.length === 1 ? key.toUpperCase() : key.charAt(0).toUpperCase() + key.slice(1)),
  ].filter((label): label is string => !!label);
  return labels.map((label) => ({
    label,
    ...(spokenNames[label] !== undefined && { spoken: spokenNames[label] }),
  }));
}
