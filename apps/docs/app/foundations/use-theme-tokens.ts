import { useEffect, useState } from "react";

/**
 * Lê variáveis CSS do `<html>` e relê quando o tema muda (a classe do
 * `<html>`). Os blocos de Estilos mostram o valor real dos tokens, nunca um
 * valor copiado à mão. No servidor e antes do efeito, o mapa vem vazio: o
 * build desenha a página sem `getComputedStyle`.
 */
export function useThemeTokens(names: ReadonlyArray<string>): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>({});
  const key = names.join(",");

  useEffect(() => {
    const read = () => {
      const style = getComputedStyle(document.documentElement);
      setValues(
        Object.fromEntries(
          key.split(",").map((name) => [name, style.getPropertyValue(`--${name}`).trim()]),
        ),
      );
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [key]);

  return values;
}
