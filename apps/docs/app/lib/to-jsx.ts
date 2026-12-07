/** Um trecho de JSX já escrito (um ícone), que o `toJsx` põe entre chaves. */
export class JsxCode {
  constructor(readonly code: string) {}
}

/** Marca o código de um valor JSX: `prependIcon={<CheckIcon aria-hidden />}`. */
export function jsxCode(code: string): JsxCode {
  return new JsxCode(code);
}

// Abertura numa linha só até esta largura; acima, uma prop por linha.
const MAX_LINE = 80;

function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  return JSON.stringify(a) === JSON.stringify(b);
}

// O atributo de uma prop, ou `undefined` quando ela não aparece no código.
function attribute(prop: string, value: unknown, fallback: unknown): string | undefined {
  if (value === undefined || value === null || typeof value === "function") return undefined;
  if (same(value, fallback)) return undefined;
  // `false` sem padrão é o mesmo que não passar a prop.
  if (value === false && fallback === undefined) return undefined;
  if (value === true) return prop;
  // Texto fixo de `codeProps` (`"Pedidos"`) sai como atributo com aspas; com `&`
  // vai entre chaves, pois como atributo o JSX decodifica a entidade.
  if (value instanceof JsxCode && /^"[^"\\\n&]*"$/.test(value.code)) return `${prop}=${value.code}`;
  if (value instanceof JsxCode) return `${prop}={${value.code}}`;
  if (typeof value === "string") {
    return /["\n\\&]/.test(value) ? `${prop}={${JSON.stringify(value)}}` : `${prop}="${value}"`;
  }
  return `${prop}={${JSON.stringify(value)}}`;
}

/**
 * JSX do estado atual do playground, sem as props no padrão. `true` sai só
 * com o nome (`loading`), texto entre aspas, número, objeto e `JsxCode`
 * entre chaves; o `children` fica entre as tags, numa linha própria. Uma
 * abertura acima de 80 colunas quebra uma prop por linha.
 *
 * @example
 * toJsx("Button", { variant: "flat", loading: true }, { variant: "outlined" }, "Salvar")
 * // <Button variant="flat" loading>
 * //   Salvar
 * // </Button>
 */
export function toJsx(
  name: string,
  props: Record<string, unknown>,
  defaults: Record<string, unknown>,
  children?: string,
): string {
  const attributes = Object.entries(props)
    .map(([prop, value]) => attribute(prop, value, defaults[prop]))
    .filter((item): item is string => item !== undefined);
  const close = children ? ">" : " />";
  const inline = `<${name}${attributes.map((item) => ` ${item}`).join("")}`;
  const opening =
    inline.length + close.length <= MAX_LINE
      ? `${inline}${close}`
      : [`<${name}`, ...attributes.map((item) => `  ${item}`), close.trim()].join("\n");
  if (!children) return opening;
  return `${opening}\n  ${children}\n</${name}>`;
}
