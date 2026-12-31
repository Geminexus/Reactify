import { useMemo, type CSSProperties, type ComponentPropsWithRef, type ReactNode } from "react";

import { colorContrast } from "../../../lib/color";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { qrCodeMatrix, qrPath, type QrErrorLevel, type QrMatrix } from "../../../lib/qr-encode";
import { cn } from "../../../lib/utils";

/**
 * As partes do `QrCode` que aceitam classe em `classNames`: `code` (o desenho
 * do código), `icon` (a marca no centro) e `message` (o aviso de quando não
 * há código). A raiz é o `className`.
 */
export const qrCodeParts = ["code", "icon", "message"] as const;
export type QrCodePart = (typeof qrCodeParts)[number];

/** Os atributos `data-*` estáveis do `QrCode`. */
export const qrCodeStates = [
  {
    part: "root",
    attr: "data-level",
    values: ["L", "M", "Q", "H"],
    when: "O nível de correção de erro em uso (com `icon`, no mínimo `Q`).",
  },
  {
    part: "root",
    attr: "data-invalid",
    when: "O valor é vazio ou não cabe num código: sai o aviso no lugar do código.",
  },
] as const satisfies readonly StateAttribute<QrCodePart | "root">[];

export interface QrCodeProps
  extends Omit<ComponentPropsWithRef<"div">, "className" | "children" | "color">, KitCommonProps {
  /**
   * O que o código guarda: um endereço, um id, um texto. Vai em UTF-8, então
   * acento lê certo. Quanto mais curto, menos denso o código e mais fácil a
   * leitura; o limite é de 2331 bytes no nível `M`.
   */
  value: string;
  /**
   * O lado do código, em pixels, com a margem. `"full"` ocupa a largura do
   * contêiner (e fica quadrado). Padrão: `160`.
   */
  size?: number | "full" | undefined;
  /**
   * A correção de erro: `L` recupera cerca de 7% do código, `M` 15%, `Q` 25% e
   * `H` 30%. Suba para o código impresso, que suja e amassa; mais correção dá
   * um código mais denso. Padrão: `"M"`.
   */
  level?: QrErrorLevel | undefined;
  /**
   * A zona de silêncio: a faixa clara em volta, em módulos. A norma pede 4.
   * Com menos, garanta você a área clara em volta do código (um cartão
   * branco, por exemplo), ou o leitor não acha os cantos. Padrão: `4`.
   */
  margin?: number | undefined;
  /**
   * A cor dos módulos (uma cor CSS). Padrão: preto, nos dois temas: o leitor
   * precisa de módulo escuro sobre fundo claro.
   */
  color?: string | undefined;
  /** A cor do fundo (uma cor CSS). Padrão: branco, nos dois temas. */
  background?: string | undefined;
  /**
   * O nome do código para o leitor de tela ("Código QR do pedido 1042"). Sem
   * ele, vale o "Código QR" do idioma.
   */
  label?: string | undefined;
  /**
   * Uma marca no centro do código (um logo, um ícone). Ela cobre módulos, que
   * a correção de erro recupera: com `icon`, o nível sobe para `Q` quando o
   * pedido é menor.
   */
  icon?: ReactNode;
  /** Classes da raiz; vencem as do kit no merge. */
  className?: string | undefined;
  /** Classes por parte (`qrCodeParts`). */
  classNames?: ClassNames<QrCodePart> | undefined;
}

const levelRank: Record<QrErrorLevel, number> = { L: 0, M: 1, Q: 2, H: 3 };

type Encoded = { matrix: QrMatrix; path: string } | { error: "empty" | "tooLong" };

// O código do valor, ou o motivo de não haver um (com o aviso de dev).
function encode(value: string, level: QrErrorLevel, margin: number): Encoded {
  if (typeof value !== "string" || value === "") {
    warnOnce(
      'QrCode: `value` está vazio, não há o que codificar. Passe o texto ou o endereço (`value="https://…"`).',
    );
    return { error: "empty" };
  }
  try {
    const matrix = qrCodeMatrix(value, { level });
    return { matrix, path: qrPath(matrix, margin) };
  } catch (error) {
    warnOnce(`QrCode: ${error instanceof Error ? error.message : String(error)}`);
    return { error: "tooLong" };
  }
}

// O leitor pede módulo escuro sobre fundo claro, com folga. Só dá para medir
// cor escrita por extenso (`#102040`, `rgb(…)`); variável CSS passa sem conta.
function warnLowContrast(color: string | undefined, background: string | undefined) {
  if (process.env.NODE_ENV === "production") return;
  if (color === undefined && background === undefined) return;
  const ink = color ?? "#000000";
  const paper = background ?? "#ffffff";
  const contrast = colorContrast(ink, paper);
  if (contrast === undefined) return;
  const inverted = (colorContrast(ink, "#000000") ?? 1) > (colorContrast(paper, "#000000") ?? 1);
  if (inverted) {
    warnOnce(
      `QrCode: \`color\` (${ink}) é mais claro que \`background\` (${paper}). Muitos leitores não leem código invertido: use módulo escuro sobre fundo claro.`,
    );
  } else if (contrast < 4) {
    warnOnce(
      `QrCode: o contraste entre \`color\` (${ink}) e \`background\` (${paper}) é ${contrast.toFixed(1)}:1. Abaixo de 4:1 a leitura falha com pouca luz: escureça os módulos ou clareie o fundo.`,
    );
  }
}

/**
 * O código QR de um texto ou endereço, em SVG nítido em qualquer tamanho.
 * Sai preto sobre branco nos dois temas, com a zona de silêncio que o leitor
 * pede. O valor vazio ou longo demais não vira um quadro em branco: aparece o
 * aviso, e o motivo vai ao console em dev.
 *
 * O código não se lê com os olhos nem com o leitor de tela: ponha ao lado o
 * mesmo destino como link ou texto. Para baixar a imagem ou desenhar em outro
 * lugar, os helpers `qrCodeSvg` e `qrCodeMatrix` geram o mesmo código.
 *
 * @example
 * <QrCode value="https://loja.example.com/pedidos/1042" />
 */
export function QrCode(props: QrCodeProps) {
  const {
    value,
    size = 160,
    level: levelProp = "M",
    margin: marginProp = 4,
    color,
    background,
    label,
    icon,
    className,
    classNames,
    style,
    ...rest
  } = useKitDefaults("QrCode", props);
  const { messages } = useKit();
  const hasIcon = icon !== undefined && icon !== null && icon !== false;
  // A marca cobre o centro: a correção de erro precisa dar conta dela.
  const level = hasIcon && levelRank[levelProp] < levelRank.Q ? "Q" : levelProp;
  const validMargin = Number.isInteger(marginProp) && marginProp >= 0;
  if (!validMargin) {
    warnOnce(
      `QrCode: \`margin\` é a zona de silêncio em módulos, um inteiro de 0 para cima; recebeu ${String(marginProp)}. Vale o padrão, 4.`,
    );
  }
  const margin = validMargin ? marginProp : 4;
  if (size !== "full" && !(typeof size === "number" && size > 0)) {
    warnOnce(
      `QrCode: \`size\` é o lado em pixels (um número maior que zero) ou "full"; recebeu ${String(size)}.`,
    );
  }
  warnLowContrast(color, background);
  const encoded = useMemo(() => encode(value, level, margin), [value, level, margin]);
  const invalid = "error" in encoded;
  const message = invalid
    ? encoded.error === "empty"
      ? messages.qrCodeEmpty
      : messages.qrCodeTooLong
    : undefined;
  const side = invalid ? 0 : encoded.matrix.size + margin * 2;
  const box: CSSProperties = size === "full" ? {} : { width: size, height: size };
  return (
    <div
      {...rest}
      data-slot="qr-code"
      data-level={level}
      data-invalid={invalid || undefined}
      role="img"
      // Sem código, o nome diz o porquê: é o que há para ouvir.
      aria-label={message ?? label ?? messages.qrCode}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xs align-middle",
        size === "full" && "aspect-square w-full",
        invalid
          ? "border border-dashed border-input bg-muted text-muted-foreground"
          : // Preto sobre branco nos dois temas: o tema escuro não inverte o código.
            "bg-white text-black",
        className,
      )}
      style={{
        ...box,
        ...(!invalid && color !== undefined ? { color } : null),
        ...(!invalid && background !== undefined ? { backgroundColor: background } : null),
        ...style,
      }}
    >
      {invalid ? (
        <span
          data-slot="qr-code-message"
          aria-hidden
          className={cn(
            "flex flex-col items-center gap-1 p-2 text-center text-meta text-pretty",
            classNames?.message,
          )}
        >
          <KitIcon name="warning" className="[&_svg]:size-4" />
          {message}
        </span>
      ) : (
        <>
          <svg
            data-slot="qr-code-code"
            aria-hidden
            viewBox={`0 0 ${side} ${side}`}
            // Módulo de borda dura: o antisserrilhado borraria a leitura.
            shapeRendering="crispEdges"
            className={cn("block size-full", classNames?.code)}
          >
            <path d={encoded.path} fill="currentColor" />
          </svg>
          {hasIcon && (
            <span
              data-slot="qr-code-icon"
              aria-hidden
              className={cn(
                // Um quinto do lado, com a folga clara em volta da marca.
                "absolute top-1/2 left-1/2 flex size-[22%] -translate-1/2 items-center justify-center rounded-[14%] bg-inherit p-[2.5%]",
                "[&_img]:size-full [&_img]:object-contain [&_svg]:size-full",
                classNames?.icon,
              )}
            >
              {icon}
            </span>
          )}
        </>
      )}
    </div>
  );
}
