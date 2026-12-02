import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { DocsContainer } from "@storybook/addon-docs/blocks";
import { addons } from "storybook/preview-api";
import { create } from "storybook/theming";
import "./docs.css";
import { FONT_BASE, FONT_CODE, THEME_HEX } from "./theme-colors";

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

// Páginas MDX sem story não passam pelo decorator do `KitProvider`, então a
// classe `dark` nunca chegava ao <html>. Aqui o contêiner de docs lê o global
// `theme`, aplica a mesma classe e troca o tema do próprio Storybook.
export function ThemedDocsContainer({ context, children, ...rest }: Props) {
  const [theme, setTheme] = useState<ThemeName>(() => {
    const globals = (
      context as unknown as { store?: { userGlobals?: { get?: () => Record<string, unknown> } } }
    ).store?.userGlobals?.get?.();
    return parseTheme(globals?.theme) ?? systemTheme();
  });

  useEffect(() => {
    const channel = addons.getChannel();
    const onUpdate = (payload: {
      userGlobals?: Record<string, unknown>;
      globals?: Record<string, unknown>;
    }) => {
      const next = parseTheme((payload.userGlobals ?? payload.globals)?.theme);
      if (next) setTheme(next);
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
    </DocsContainer>
  );
}
