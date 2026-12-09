import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { DocsContainer } from "@storybook/addon-docs/blocks";
import { addons } from "storybook/preview-api";
import { create } from "storybook/theming";
import { KitProvider } from "../lib/kit-provider";
import { allowConcurrentRootLayers } from "../lib/root-layers";
import "./docs.css";
import { toolbarLocale } from "./globals";
import { FONT_BASE, FONT_CODE, THEME_HEX } from "./theme-colors";

// O Storybook monta um root React por story (e o do container na página de
// docs), cada um com o seu `KitProvider` raiz, todos com a mesma config: ali
// várias raízes ao mesmo tempo não são engano, e o aviso se cala.
allowConcurrentRootLayers("KitProvider");

type Props = ComponentProps<typeof DocsContainer>;
type ThemeName = "claro" | "escuro";

// O fundo e o texto da prosa vêm dos próprios tokens em `docs.css`; o tema
// abaixo só cobre o que o Storybook pinta por conta própria (blocos de código,
// tabela de props). Os hex vêm de `theme-colors.ts`.
function docsTheme(base: "light" | "dark") {
  const hex = THEME_HEX[base];
  return create({
    base,
    fontBase: FONT_BASE,
    fontCode: FONT_CODE,
    colorPrimary: hex.brand,
    // No escuro a marca, mais clara que a primária, contrasta mais com o fundo.
    colorSecondary: base === "light" ? hex.primary : hex.brand,
    appBg: hex.sidebar,
    appContentBg: hex.background,
    appPreviewBg: hex.background,
    appBorderColor: hex.border,
    // Espelha `--radius-md` (12px) do kit; o tema do Storybook só aceita número.
    appBorderRadius: 12,
    textColor: hex.foreground,
    textMutedColor: hex.mutedForeground,
  });
}

const docsThemes = { claro: docsTheme("light"), escuro: docsTheme("dark") };

// Sem escolha na barra, segue o sistema, como o `KitProvider` das stories.
function systemTheme(): ThemeName {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

function parseTheme(value: unknown): ThemeName | undefined {
  return value === "claro" || value === "escuro" ? value : undefined;
}

/**
 * Contêiner de docs para o Storybook de quem consome o kit: a página segue o
 * tema da barra (claro ou escuro) e traz o `KitProvider` e o `docs.css`.
 *
 * Página MDX sem story não passa pelo decorator do `KitProvider`, e a classe
 * `dark` não chegaria ao `<html>`: o contêiner lê o global `theme`, aplica a
 * mesma classe e troca o tema do próprio Storybook.
 *
 * @example
 * // .storybook/preview.tsx do app
 * parameters: { docs: { container: ThemedDocsContainer } }
 */
export function ThemedDocsContainer({ context, children, ...rest }: Props) {
  const initialGlobals = (
    context as unknown as { store?: { userGlobals?: { get?: () => Record<string, unknown> } } }
  ).store?.userGlobals?.get?.();
  const [theme, setTheme] = useState<ThemeName>(
    () => parseTheme(initialGlobals?.theme) ?? systemTheme(),
  );
  // O idioma da barra também chega ao host dos toasts (textos do X e do carregando).
  const [locale, setLocale] = useState<unknown>(() => initialGlobals?.locale);
  const language = toolbarLocale(locale);

  useEffect(() => {
    const channel = addons.getChannel();
    const onUpdate = (payload: {
      userGlobals?: Record<string, unknown>;
      globals?: Record<string, unknown>;
    }) => {
      const globals = payload.userGlobals ?? payload.globals;
      const next = parseTheme(globals?.theme);
      if (next) setTheme(next);
      if (globals && "locale" in globals) setLocale(globals.locale);
    };
    channel.on("globalsUpdated", onUpdate);
    return () => channel.off("globalsUpdated", onUpdate);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "escuro");
  }, [theme]);

  const sbTheme = useMemo(() => docsThemes[theme], [theme]);

  return (
    <DocsContainer context={context} theme={sbTheme} {...rest}>
      {children}
      {/* Um host só para a página inteira, o do `KitProvider`; as stories não
          montam o seu no modo docs (`kitDecorators`). */}
      <KitProvider
        theme={theme === "escuro" ? "dark" : "light"}
        themeStorageKey={null}
        locale={language?.locale}
        messages={language?.messages}
      >
        {null}
      </KitProvider>
    </DocsContainer>
  );
}
