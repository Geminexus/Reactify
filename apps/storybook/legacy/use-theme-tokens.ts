import { useEffect, useState } from "react";

/**
 * Lê variáveis CSS do `<html>` e relê quando o tema muda (a classe `dark` é
 * trocada pela barra do Storybook). Os guias de Fundamentos usam isto para
 * mostrar o valor real dos tokens, nunca um valor copiado à mão.
 */
export function useThemeTokens(names: ReadonlyArray<string>): Record<string, string> {
  const read = () => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(
      names.map((name) => [name, style.getPropertyValue(`--${name}`).trim()]),
    );
  };
  const [values, setValues] = useState(read);

  useEffect(() => {
    const observer = new MutationObserver(() => setValues(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    setValues(read());
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `names` é constante por bloco.
  }, []);

  return values;
}
