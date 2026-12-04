import * as React from "react";
import type { GrammarState, HighlighterCore, ThemeRegistration } from "shiki/core";

// Acrescente as linguagens de que precisar. Cada uma carrega no primeiro uso.
const languages = {
  bash: () => import("shiki/langs/shellscript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
};

const aliases: Record<string, keyof typeof languages> = {
  js: "javascript",
  md: "markdown",
  py: "python",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  ts: "typescript",
  yml: "yaml",
  zsh: "bash",
};

/** Carrega um tema do shiki: `() => import("shiki/themes/<nome>.mjs")`. */
export type CodeThemeLoader = () => Promise<{ default: ThemeRegistration }>;

/**
 * Tema do realce: um para o modo claro e outro para o escuro. O shiki colore
 * por token de gramática, e só o tema sabe essas cores; por isso o tema é uma
 * prop configurável, não um token do kit. O AA das cores de um tema próprio
 * sobre a superfície do bloco é de quem o escolhe.
 *
 * Os loaders precisam ter identidade estável (constante de módulo): cada
 * loader novo carrega o tema de novo e recolore o bloco.
 *
 * O tema precisa ter `name`, e um `name` só dele: o shiki registra o tema por
 * esse nome, num registro único para o app. Dois temas diferentes com o mesmo
 * `name` colidem (vale o último carregado), e um tema sem `name` não carrega
 * (o bloco fica sem cor).
 */
export interface CodeTheme {
  light: CodeThemeLoader;
  dark: CodeThemeLoader;
}

/**
 * Tema padrão: `github-light-high-contrast` no claro e `github-dark-default`
 * no escuro, com contraste AA sobre as superfícies do kit. O `github-light` e
 * o `github-dark` comuns não passam: neles a palavra-chave (#d73a49) e o
 * comentário (#6a737d) ficam abaixo de 4.5:1.
 */
export const defaultCodeTheme: CodeTheme = {
  light: () => import("shiki/themes/github-light-high-contrast.mjs"),
  dark: () => import("shiki/themes/github-dark-default.mjs"),
};

let highlighter: Promise<HighlighterCore> | undefined;

// O núcleo do shiki e o motor de regex entram por `import()` no primeiro
// realce: quem importa o kit pela raiz não leva o shiki sem mostrar código.
async function createHighlighter() {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
  ]);

  return createHighlighterCore({
    themes: [],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
}

function getHighlighter() {
  if (!highlighter) {
    highlighter = createHighlighter();
    // Falhou (rede, chunk ausente): o próximo uso tenta de novo.
    highlighter.catch(() => {
      highlighter = undefined;
    });
  }

  return highlighter;
}

// O nome de cada tema já carregado, por loader: o tema carrega uma vez só.
const themeNames = new WeakMap<CodeThemeLoader, Promise<string>>();

function loadTheme(shiki: HighlighterCore, loader: CodeThemeLoader) {
  let name = themeNames.get(loader);

  if (!name) {
    name = loader().then(async ({ default: theme }) => {
      // O shiki registra o tema pelo nome; sem nome não há como pedi-lo.
      if (!theme.name) {
        throw new Error("Tema do realce sem `name`.");
      }

      await shiki.loadTheme(theme);
      return theme.name;
    });
    // Falhou: o próximo uso tenta de novo.
    name.catch(() => themeNames.delete(loader));
    themeNames.set(loader, name);
  }

  return name;
}

function getLanguage(language: string) {
  const name = language.toLowerCase();

  if (name === "ansi") {
    return name;
  }

  if (name in languages) {
    return name as keyof typeof languages;
  }

  return aliases[name] ?? null;
}

// Carrega a linguagem e o tema e devolve um realce para eles, ou null para
// linguagem fora da lista.
export async function loadHighlighter(language: string, theme: CodeTheme = defaultCodeTheme) {
  const lang = getLanguage(language);

  if (!lang) {
    return null;
  }

  const shiki = await getHighlighter();
  const [light, dark] = await Promise.all([
    loadTheme(shiki, theme.light),
    loadTheme(shiki, theme.dark),
  ]);

  if (lang !== "ansi" && !shiki.getLoadedLanguages().includes(lang)) {
    await shiki.loadLanguage(languages[lang]);
  }

  return {
    // Devolve um nó React por linha e o estado da gramática depois da última.
    // Passe esse estado de volta para continuar de onde o código parou.
    highlight(code: string, state?: GrammarState) {
      const tokenize = (text: string) =>
        shiki.codeToTokens(text, {
          lang,
          themes: { light, dark },
          defaultColor: false,
          grammarState: state,
        }).tokens;

      // ANSI não tem estado de gramática: cada linha é tokenizada sozinha e
      // ganha as mesmas cores, chegue o texto inteiro ou em stream.
      const tokens =
        lang === "ansi" ? code.split("\n").flatMap((line) => tokenize(line)) : tokenize(code);

      return {
        lines: tokens.map((line) =>
          line.map((token, index) => (
            <span
              key={index}
              style={token.htmlStyle as React.CSSProperties}
              className="text-(--shiki-light) dark:text-(--shiki-dark)"
            >
              {token.content}
            </span>
          )),
        ),
        state: shiki.getLastGrammarState(tokens),
      };
    },
  };
}

// Devolve um nó React por linha, ou null para linguagem fora da lista.
export async function highlightCode(code: string, language: string, theme?: CodeTheme) {
  const highlighter = await loadHighlighter(language, theme);

  return highlighter ? highlighter.highlight(code).lines : null;
}
