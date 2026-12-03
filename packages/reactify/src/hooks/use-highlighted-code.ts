import * as React from "react";

import { defaultCodeTheme, loadHighlighter, type CodeTheme } from "../lib/highlighter";

// Os loaders do tema precisam ter identidade estável (ver `CodeTheme`): o
// highlighter se chaveia por linguagem e tema, e trocar qualquer um recolore
// do zero, sem reaproveitar as linhas do anterior.
export function useHighlightedCode(
  value: string,
  language: string,
  theme: CodeTheme = defaultCodeTheme,
) {
  // A trailing newline would render as an extra empty line.
  const code = value.endsWith("\n") ? value.slice(0, -1) : value;
  const [loaded, setLoaded] = React.useState<{
    language: string;
    theme: CodeTheme;
    highlighter: Awaited<ReturnType<typeof loadHighlighter>>;
  } | null>(null);
  // Compara os loaders, não o objeto: `{ light, dark }` escrito no uso é um
  // objeto novo a cada render, com os mesmos loaders.
  const { light, dark } = theme;
  const highlighter =
    loaded?.language === language && loaded.theme.light === light && loaded.theme.dark === dark
      ? loaded.highlighter
      : null;

  React.useEffect(() => {
    let cancelled = false;
    const current = { light, dark };

    loadHighlighter(language, current)
      .then((next) => {
        if (!cancelled) {
          setLoaded({ language, theme: current, highlighter: next });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [language, light, dark]);

  // The complete lines, highlighted. While the code streams, only the new
  // lines are tokenized, starting from the grammar state of the last one.
  const [done, setDone] = React.useState<{
    highlighter: typeof highlighter;
    text: string;
    lines: React.ReactNode[];
    state?: Parameters<NonNullable<typeof highlighter>["highlight"]>[1];
  }>({ highlighter: null, text: "", lines: [] });

  let next = done;

  if (next.highlighter !== highlighter || !code.startsWith(next.text)) {
    next = { highlighter, text: "", lines: [] };
  }

  const end = code.lastIndexOf("\n") + 1;

  if (highlighter && end > next.text.length) {
    const result = highlighter.highlight(code.slice(next.text.length, end - 1), next.state);

    next = {
      highlighter,
      text: code.slice(0, end),
      lines: [...next.lines, ...result.lines],
      state: result.state,
    };
  }

  if (next !== done) {
    setDone(next);
  }

  // The last line is still being written, so it is tokenized on every render.
  const tail = code.slice(end);

  return React.useMemo(() => {
    if (!highlighter) {
      return code.split("\n");
    }

    return [...next.lines, highlighter.highlight(tail, next.state).lines[0]];
  }, [code, highlighter, next, tail]);
}
