import { describe, expect, it } from "vitest";

import { matchShortcut, shortcutKeys } from "./shortcut";

const press = (
  key: string,
  modifiers: Partial<Record<"ctrlKey" | "metaKey" | "altKey" | "shiftKey", boolean>> = {},
) => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...modifiers,
});

describe("matchShortcut", () => {
  it("mod é ⌘ no Mac e Ctrl no resto, e não casa com o outro", () => {
    expect(matchShortcut(press("k", { metaKey: true }), "mod+k", true)).toBe(true);
    expect(matchShortcut(press("k", { ctrlKey: true }), "mod+k", true)).toBe(false);
    expect(matchShortcut(press("k", { ctrlKey: true }), "mod+k", false)).toBe(true);
    expect(matchShortcut(press("K", { ctrlKey: true }), "Mod+K", false)).toBe(true);
  });

  it("modificador a mais ou a menos não casa", () => {
    expect(matchShortcut(press("k"), "mod+k", false)).toBe(false);
    expect(matchShortcut(press("k", { ctrlKey: true, shiftKey: true }), "mod+k", false)).toBe(
      false,
    );
    expect(matchShortcut(press("p", { ctrlKey: true, shiftKey: true }), "mod+shift+p", false)).toBe(
      true,
    );
  });

  it("tecla que já é símbolo não exige o Shift escrito, e os apelidos valem", () => {
    expect(matchShortcut(press("?", { shiftKey: true }), "?", false)).toBe(true);
    expect(matchShortcut(press("/"), "/", false)).toBe(true);
    expect(matchShortcut(press("Escape"), "esc", false)).toBe(true);
    expect(matchShortcut(press("ArrowUp"), "up", false)).toBe(true);
  });
});

describe("shortcutKeys", () => {
  it("desenha as teclas do sistema da pessoa", () => {
    expect(shortcutKeys("mod+shift+p", true).map((key) => key.label)).toEqual(["⌘", "⇧", "P"]);
    expect(shortcutKeys("mod+shift+p", false).map((key) => key.label)).toEqual([
      "Ctrl",
      "Shift",
      "P",
    ]);
    expect(shortcutKeys("enter", false)).toEqual([{ label: "↵", spoken: "Enter" }]);
  });
});
