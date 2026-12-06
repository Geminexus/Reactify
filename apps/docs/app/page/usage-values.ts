import type { PlaygroundControl } from "../doc/define";
import { jsxCode, toJsx } from "../lib/to-jsx";
import type { UsageValues } from "./frame-query";

// Os valores e as props do Uso, à parte do playground: o iframe do Uso de
// casca (`/_uso/<slug>`) os calcula também, sem carregar o bloco inteiro.

/** Os valores com que o Uso abre: o `initial` de cada controle, o padrão da API ou a 1ª opção. */
export function initialValues(
  controls: readonly PlaygroundControl[],
  defaults: Record<string, unknown>,
): UsageValues {
  const values: UsageValues = {};
  for (const control of controls) {
    const fallback = defaults[control.prop];
    if (control.kind === "switch") {
      values[control.prop] = control.initial ?? fallback === true;
    } else {
      values[control.prop] =
        control.initial ??
        (typeof fallback === "string" && control.options.includes(fallback)
          ? fallback
          : control.options[0]);
    }
  }
  return values;
}

/** As props do componente ao vivo e as do código, a partir dos valores dos controles. */
export function propsOf(
  controls: readonly PlaygroundControl[],
  values: UsageValues,
  defaults: Record<string, unknown>,
) {
  const live: Record<string, unknown> = {};
  const code: Record<string, unknown> = {};
  for (const control of controls) {
    const value = values[control.prop];
    if (control.kind !== "switch") {
      live[control.prop] = value;
      // O controle só do preview não entra no código.
      if (control.kind === "color" || control.code !== false) code[control.prop] = value;
      continue;
    }
    if (!value) {
      // Desligada: o padrão `true` precisa do `false` explícito.
      const off = defaults[control.prop] === true ? false : undefined;
      live[control.prop] = off;
      code[control.prop] = off;
      continue;
    }
    const on = control.on ?? { value: true };
    live[control.prop] = on.value;
    code[control.prop] = on.code ? jsxCode(on.code) : on.value;
  }
  return { live, code };
}

/**
 * O código do Uso para os valores dados: as props fixas (`codeProps`), as dos
 * controles e o `children`, sem as props no padrão. O playground o mostra no
 * estado atual; o guia do agente, no inicial (`initialValues`).
 */
export function usageJsx(
  name: string,
  usage: {
    controls: readonly PlaygroundControl[];
    children?: string;
    codeProps?: Record<string, string>;
  },
  values: UsageValues,
  defaults: Record<string, unknown>,
): string {
  const fixed = Object.fromEntries(
    Object.entries(usage.codeProps ?? {}).map(([prop, value]) => [prop, jsxCode(value)]),
  );
  const { code } = propsOf(usage.controls, values, defaults);
  return toJsx(name, { ...fixed, ...code }, defaults, usage.children);
}
