import {
  Fragment,
  isValidElement,
  useState,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from "react";

import { splitAtSpaces, type NumberFormat, type PluralForms } from "../../../lib/format";
import { warnOnce } from "../../../lib/dev-warning";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  renderSlot,
  type ClassNames,
  type Slot,
  type Slots,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { textOf } from "../../../lib/item-text";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import { useCountUp } from "../../../lib/use-count-up";
import { useInView } from "../../../lib/use-in-view";
import { useFormat } from "../../../lib/use-format";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { LoadingRegion } from "../../feedback/skeleton/loading-region";
import { Sparkline } from "../sparkline/sparkline";
import { Skeleton as SkeletonBlock } from "../../../primitives/skeleton";

export interface MetricDelta {
  /** Diferença em relação ao período de comparação, no `format` da variação. */
  value: number;
  /** Período de comparação ("vs. semana anterior"). */
  label?: string;
  /**
   * Qual direção é boa. Tempo de atendimento e devoluções melhoram para baixo
   * (`down`); pedidos e receita, para cima (`up`). Sem ela, a variação fica
   * neutra.
   */
  goodWhen?: "up" | "down";
  /**
   * Formato da variação; padrão, o da métrica. Receita em `currency` com a
   * variação em `percent` (`value: 0.12` vira "+12%").
   */
  format?: NumberFormat;
  /**
   * Casas fixas da variação (`decimal` e `percent`). Padrão: as da métrica,
   * quando a variação usa o formato dela; com `format` próprio, as do formato.
   */
  fractionDigits?: number;
}

/** Variáveis do slot `value` da Metric. */
export interface MetricValueSlotVars {
  /** O valor recebido. */
  value: number | null | undefined;
  /** O valor formatado; `undefined` quando a métrica o mostra como "—". */
  text: string | undefined;
}

/** Variáveis do slot `trend` da Metric. */
export interface MetricTrendSlotVars {
  delta: MetricDelta;
  direction: "up" | "down" | "flat";
  tone: "good" | "bad" | "neutral";
  /** A diferença formatada, sem sinal. */
  text: string;
  /**
   * O texto que o leitor de tela ouve ("alta de 12%"). O padrão o põe num
   * `sr-only`; sem `renderDefault`, a leitura fica com o app: use este texto.
   */
  spoken: string;
}

export interface MetricOwnProps extends KitCommonProps {
  /**
   * O que o número mede ("Receita no mês", "Pedidos em aberto"). Aceita um nó
   * (com selo, ênfase); então passe `textValue`, que dá o nome do link e do
   * carregando. Aceita também as formas do plural (`PluralForms`), escolhidas
   * pelo `value`: `{ one: "pedido em aberto", other: "pedidos em aberto" }`.
   * Nas formas, sem `#` (o número já é o valor); sem valor ou carregando,
   * vale `other`. Em pt-BR, passe a chave `0` se o zero pode aparecer.
   */
  label: ReactNode | PluralForms;
  /** O texto do `label` quando ele não é texto; o nome acessível do link e do carregando. */
  textValue?: string;
  /**
   * Valor numérico; ausente ou inválido aparece como "—". Com `loading`, pode
   * faltar: o esqueleto ocupa o lugar.
   */
  value?: number | null;
  /**
   * Mesmos formatos da coluna `number` da `DataTable` (`integer`, `decimal`,
   * `percent`, `currency`, `duration`, `compact`), no `locale` e na
   * `currency` do `KitProvider`. Padrão: `integer`.
   */
  format?: NumberFormat;
  /** Casas fixas do valor em `decimal` e `percent` (de 0 a 20). */
  fractionDigits?: number;
  /**
   * A moeda deste valor (código ISO: `"USD"`, `"EUR"`), quando difere da
   * `currency` do `KitProvider`: a métrica em dólar num painel em real. Vale
   * no `format="currency"` e na variação que usa o mesmo formato.
   *
   * @example
   * <Metric label="Receita no exterior" value={12800} format="currency" currency="USD" />
   */
  currency?: string;
  /**
   * Variação contra um período anterior: `value`, `label` ("vs. mês
   * anterior"), `goodWhen` (`up` ou `down`), que pinta a seta de bom ou ruim,
   * e `format`/`fractionDigits` próprios (padrão: os da métrica).
   */
  delta?: MetricDelta;
  /**
   * Carregando: o número e a variação viram esqueleto, numa região que
   * anuncia "Carregando"; o rótulo continua visível.
   */
  loading?: boolean;
  /** Ícone antes do rótulo (`<WalletIcon aria-hidden />`), de qualquer biblioteca. */
  prependIcon?: ReactNode;
  /**
   * Destino ao clicar: a métrica inteira vira link (pelo `linkRenderer` do
   * `KitProvider`), com uma seta ao lado do rótulo. O nome do link é o rótulo.
   */
  href?: string | undefined;
  /**
   * Ação na mesma tela (trocar de aba, abrir um painel): a métrica inteira
   * vira um botão, como o link do `href`, com o rótulo como nome. Com `href`
   * junto, vale o `href` (aviso em dev).
   */
  onClick?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined;
  /**
   * A seta depois do rótulo, na métrica com `href` ou `onClick`. `false` a
   * tira (a métrica estreita, em que ela quebraria o rótulo). Padrão: `true`.
   */
  chevron?: boolean | undefined;
  /**
   * A ordem visual: `label-first` (o rótulo em cima, o padrão) ou
   * `value-first` (o número grande em cima e o rótulo embaixo, os números de
   * um perfil). O leitor de tela lê o rótulo primeiro nas duas.
   */
  layout?: MetricLayout | undefined;
  /**
   * O tamanho do número: `md` (o título de seção, para a métrica dentro de
   * um texto ou de uma lista) ou `lg` (o destaque de um painel). Padrão: `"md"`.
   */
  size?: "md" | "lg" | undefined;
  /**
   * A série por trás do número, do mais antigo ao mais novo: desenha um
   * `Sparkline` de área sob o valor, na cor da variação (verde na direção
   * boa, vermelho na ruim, a primária sem `delta.goodWhen`). Decorativo: o
   * número e a variação já dizem o essencial ao leitor de tela.
   */
  sparkline?: readonly number[] | undefined;
  /**
   * O número conta até o valor quando ele muda (o total de um painel que se
   * atualiza). `true` usa 400 ms; o objeto ajusta: `from` faz a contagem já
   * na entrada, a partir dele (`{ from: 0 }`), quando a métrica aparece na
   * tela, e `duration` troca o tempo. O
   * leitor de tela lê sempre o valor final. Padrão: `false`.
   */
  animate?: boolean | { from?: number; duration?: number } | undefined;
  /** Classes extras na raiz da métrica (o `dl`); num cartão, a borda e o espaço. */
  className?: string;
  /**
   * Classes por parte (`metricParts`): `label` (o nome), `value` (o número),
   * `trend` (o selo da variação, com a seta) e `icon` (o `prependIcon`). Sem
   * `delta`, `trend` não aparece.
   */
  classNames?: ClassNames<MetricPart>;
  /**
   * Conteúdo por parte, em nó ou em função com `renderDefault`. `value`: o
   * que vai dentro do número (soma uma unidade, troca o texto); recebe o
   * `value` e o `text` já formatado e não roda com `loading`. `trend`: o que
   * vai dentro do selo da variação (a seta, o texto lido e o número); recebe
   * `delta`, `direction`, `tone` e o `text` da diferença formatada, e o selo
   * mantém `data-direction`, `data-tone` e a cor. Sem
   * `renderDefault`, a leitura da variação fica com o app (`spoken`).
   *
   * @example
   * slots={{ value: (_, renderDefault) => <>{renderDefault()} <small>un.</small></> }}
   */
  slots?: Slots<{ value: MetricValueSlotVars; trend: MetricTrendSlotVars }>;
  /**
   * Props da subpeça: `link`, o link do `href` (`className`, `target`, `rel`,
   * `onClick`…), somadas às do kit e ao padrão do `KitDefaults`.
   */
  slotProps?: SlotProps<{ link: LinkRenderProps }>;
}

/**
 * As props da Metric: as próprias mais as nativas do `dl` (`id`, `aria-*`,
 * `data-*`, eventos, `ref`), que chegam à raiz.
 */
export interface MetricProps
  extends Omit<ComponentPropsWithRef<"dl">, keyof MetricOwnProps | "children">, MetricOwnProps {}

/** As partes da Metric que aceitam classe em `classNames`. */
export const metricParts = ["label", "value", "trend", "icon", "chevron", "sparkline"] as const;

/** A ordem visual da `Metric`: o rótulo ou o número em cima. */
export type MetricLayout = "label-first" | "value-first";
export type MetricPart = (typeof metricParts)[number];

/**
 * Os atributos `data-*` estáveis da Metric (`StateAttribute`). São do kit: a
 * Metric os escreve por cima dos que vierem nas props.
 */
export const metricStates = [
  { part: "root", attr: "data-loading", when: "Carregando (`loading`)." },
  {
    part: "root",
    attr: "data-layout",
    values: ["label-first", "value-first"],
    when: "A ordem visual (`layout`).",
  },
  {
    part: "trend",
    attr: "data-direction",
    values: ["up", "down", "flat"],
    when: "A direção da variação (`delta`).",
  },
  {
    part: "trend",
    attr: "data-tone",
    values: ["good", "bad", "neutral"],
    when: "Se a direção é boa, ruim ou neutra (`delta.goodWhen`).",
  },
] as const satisfies readonly StateAttribute<MetricPart>[];

// O `after` do link cobre a métrica inteira (a raiz é `relative`): o clique
// vale no cartão todo, e o único elemento focável é o link.
const stretchedLink =
  "outline-none after:absolute after:inset-0 after:content-[''] group-hover/metric:underline";

/**
 * Um número com nome: receita do mês, pedidos, tempo médio de atendimento.
 * Algarismos tabulares para alinhar em fileira; a variação diz a direção em
 * texto, não só na cor, e pode ter formato próprio (receita em moeda,
 * variação em porcentagem). Valor longo quebra linha em vez de vazar.
 *
 * Para um painel, ponha as métricas numa grade que segue o contêiner (uma
 * coluna, duas a partir de 640px e quatro a partir de 1024px): um invólucro
 * `@container` com `grid @kit-sm:grid-cols-2 @kit-lg:grid-cols-4`.
 *
 * Partes (`metricParts`): `label`, `value`, `trend` e `icon`; a raiz segue no
 * `className`. `className` e `classNames` aceitam padrão pelo `KitProvider`
 * e pelo `KitDefaults` (chave `Metric`) e somam às da instância.
 *
 * @example
 * <Metric label="Receita no mês" value={48200} format="currency" href="/faturas" />
 */
export function Metric(allProps: MetricProps) {
  const {
    label: labelProp,
    textValue,
    value,
    format = "integer",
    fractionDigits,
    currency,
    delta,
    loading,
    prependIcon,
    href,
    onClick,
    chevron = true,
    layout = "label-first",
    size = "md",
    sparkline,
    animate = false,
    className,
    classNames,
    slots,
    slotProps,
    ...rest
  } = useKitDefaults("Metric", allProps);
  if (href !== undefined && onClick !== undefined) {
    warnOnce(
      "Metric: `href` e `onClick` juntos; vale o `href`. Use `href` para ir a outra página e `onClick` para agir na mesma tela.",
    );
  }
  const action = onClick !== undefined && href === undefined ? onClick : undefined;
  const interactive = href !== undefined || action !== undefined;
  const { formatNumber, formatPlural } = useFormat();
  const { messages, linkRenderer: renderLink } = useKit();
  // Com as formas do plural, o rótulo é o texto da forma escolhida pelo valor.
  const label: ReactNode = isPluralForms(labelProp)
    ? pluralLabel(labelProp, loading ? undefined : value, formatPlural)
    : labelProp;
  const name = textOf(label, textValue, "Metric");
  // Sem moeda própria, a chave fica de fora: `undefined` apagaria a do provider.
  const numberOptions = currency ? { fractionDigits, currency } : { fractionDigits };
  const text = formatNumber(format, value, numberOptions);
  const counting = animate !== false && typeof value === "number" && Number.isFinite(value);
  // O valor que chega depois do esqueleto entra com o fade da troca no lugar
  // (4px de subida, duração base); o da primeira renderização não anima.
  const [wasLoading, setWasLoading] = useState(false);
  if (loading && !wasLoading) setWasLoading(true);
  const arrival = wasLoading ? "motion-fade-in" : undefined;
  // Com `from`, a contagem de entrada espera a métrica aparecer na tela.
  const [valueElement, setValueElement] = useState<HTMLSpanElement | null>(null);
  const fromStart = typeof animate === "object" && animate.from !== undefined;
  const seen = useInView(valueElement, { once: true, enabled: counting && fromStart });
  const counted = useCountUp(typeof value === "number" && Number.isFinite(value) ? value : 0, {
    enabled: counting,
    paused: fromStart && !seen,
    ...(typeof animate === "object" && animate),
  });
  // O texto no meio da contagem; parado no valor, é o próprio `text`.
  const shownText = counting ? formatNumber(format, counted, numberOptions) : text;
  const deltaFormat = delta?.format ?? format;
  // As casas da métrica valem na variação só quando ela usa o formato da métrica.
  const deltaDigits = delta?.fractionDigits ?? (delta?.format ? undefined : fractionDigits);

  return (
    <dl
      {...rest}
      data-slot="metric"
      data-loading={loading ? "" : undefined}
      data-layout={layout}
      className={cn(
        "flex min-w-0 gap-1",
        // O número em cima só no desenho: no DOM o rótulo (`dt`) vem antes.
        layout === "value-first" ? "flex-col-reverse" : "flex-col",
        interactive &&
          "group/metric relative has-[a:focus-visible]:focus-outline has-[button:focus-visible]:focus-outline",
        className,
      )}
    >
      <dt className="flex min-w-0 items-start gap-1.5 text-meta text-muted-foreground">
        {prependIcon && (
          <span
            aria-hidden
            data-slot="metric-icon"
            className={cn("flex h-lh shrink-0 items-center [&_svg]:size-4", classNames?.icon)}
          >
            {prependIcon}
          </span>
        )}
        <span
          data-slot="metric-label"
          className={cn("min-w-0 flex-1 break-words", classNames?.label)}
        >
          {href !== undefined ? (
            renderLink(
              href,
              label,
              mergeSlotProps<LinkRenderProps>(
                {
                  className: stretchedLink,
                  ...(textValue !== undefined && typeof label !== "string"
                    ? { "aria-label": name }
                    : {}),
                },
                slotProps?.link,
              ),
            )
          ) : action !== undefined ? (
            <button
              type="button"
              onClick={action}
              aria-label={textValue !== undefined && typeof label !== "string" ? name : undefined}
              className={cn("cursor-pointer text-start", stretchedLink)}
            >
              {label}
            </button>
          ) : (
            label
          )}
        </span>
        {interactive && chevron && (
          <span
            aria-hidden
            data-slot="metric-chevron"
            className={cn("flex h-lh shrink-0 items-center", classNames?.chevron)}
          >
            <KitIcon name="next" className="text-muted-foreground rtl:rotate-180 [&_svg]:size-4" />
          </span>
        )}
      </dt>
      <dd className="flex min-w-0 flex-col gap-1">
        {loading ? (
          <LoadingRegion
            aria-label={name !== undefined ? messages.metricLoading(name) : messages.loading}
          >
            <SkeletonBlock className="h-lh w-28 max-w-full text-heading" />
            {delta && <SkeletonBlock className="mt-1 h-lh w-16 rounded-full text-meta" />}
          </LoadingRegion>
        ) : (
          <>
            <span
              ref={setValueElement}
              data-slot="metric-value"
              className={cn(
                "min-w-0 tabular-nums text-foreground",
                size === "lg" ? "text-display" : "text-heading",
                arrival,
                classNames?.value,
              )}
            >
              {renderSlot(slots?.value, { value, text }, () =>
                text !== undefined ? (
                  counting && shownText !== undefined && shownText !== text ? (
                    <>
                      {/* No meio da contagem, o leitor de tela lê só o valor final. */}
                      <span aria-hidden>
                        <ValueText text={shownText} />
                      </span>
                      <span className="sr-only">{text}</span>
                    </>
                  ) : (
                    <ValueText text={text} />
                  )
                ) : (
                  <>
                    <span aria-hidden>—</span>
                    <span className="sr-only">{messages.noValue}</span>
                  </>
                ),
              )}
            </span>
            {delta && (
              <Delta
                delta={delta}
                format={deltaFormat}
                fractionDigits={deltaDigits}
                currency={currency}
                className={cn(arrival, classNames?.trend)}
                slot={slots?.trend}
              />
            )}
            {sparkline !== undefined && sparkline.length > 1 && (
              <Sparkline
                data={sparkline}
                type="area"
                height={size === "lg" ? 44 : 32}
                color={sparklineTone(delta)}
                className={cn("mt-1", arrival, classNames?.sparkline)}
              />
            )}
          </>
        )}
      </dd>
    </dl>
  );
}

/** A cor da série: a da variação quando ela tem lado bom; senão, a primária. */
function sparklineTone(delta: MetricDelta | undefined): "primary" | "success" | "danger" {
  if (!delta || delta.goodWhen === undefined || delta.value === 0) return "primary";
  return (delta.value > 0 ? "up" : "down") === delta.goodWhen ? "success" : "danger";
}

// Objeto simples com `other`: nem elemento, nem lista, nem iterável.
function isPluralForms(label: unknown): label is PluralForms {
  return (
    typeof label === "object" &&
    label !== null &&
    !Array.isArray(label) &&
    !isValidElement(label) &&
    !(Symbol.iterator in label) &&
    typeof (label as { other?: unknown }).other === "string"
  );
}

function pluralLabel(
  forms: PluralForms,
  value: number | null | undefined,
  formatPlural: (count: number, forms: PluralForms) => string,
): string {
  if (
    process.env.NODE_ENV !== "production" &&
    Object.values(forms).some((form) => typeof form === "string" && form.includes("#"))
  ) {
    warnOnce(
      "Metric: forma do plural com `#` repete o número, que já aparece como valor; tire o `#`.",
    );
  }
  return typeof value === "number" && Number.isFinite(value)
    ? formatPlural(value, forms)
    : forms.other;
}

/**
 * O valor formatado, com ponto de quebra só nos espaços: a moeda ou a unidade
 * desce de linha e o número fica inteiro ("182.430," e "00" não se lê). O
 * pedaço mais longo (o número) vai num `TruncatedText` em bloco na linha: se
 * nem ele cabe na largura, corta com reticências e abre inteiro na dica, no
 * mouse e no foco, em vez de virar outro número sem aviso.
 */
function ValueText({ text }: { text: string }) {
  const pieces = splitAtSpaces(text);
  const longest = pieces.reduce(
    (best, piece, i) => (piece.length > pieces[best]!.length ? i : best),
    0,
  );
  return pieces.map((piece, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {i === longest ? (
        <TruncatedText
          text={piece}
          className="inline-block max-w-full align-bottom ms-0 ps-0 pe-px"
        />
      ) : (
        piece
      )}
    </Fragment>
  ));
}

function Delta({
  delta,
  format,
  fractionDigits,
  currency,
  className,
  slot,
}: {
  delta: MetricDelta;
  format: NumberFormat;
  fractionDigits: number | undefined;
  currency: string | undefined;
  className?: string;
  slot?: Slot<MetricTrendSlotVars>;
}) {
  const { messages } = useKit();
  const { formatNumber } = useFormat();
  const direction = delta.value > 0 ? "up" : delta.value < 0 ? "down" : "flat";
  const magnitude = formatNumber(
    format,
    Math.abs(delta.value),
    currency ? { fractionDigits, currency } : { fractionDigits },
  );
  if (magnitude === undefined) return null;

  const trendIcon =
    direction === "up" ? "trendUp" : direction === "down" ? "trendDown" : "trendFlat";
  const good = direction !== "flat" && delta.goodWhen !== undefined && direction === delta.goodWhen;
  const bad = direction !== "flat" && delta.goodWhen !== undefined && direction !== delta.goodWhen;
  const sign = direction === "up" ? "+" : direction === "down" ? "−" : "";
  const spoken =
    direction === "up"
      ? messages.metricIncrease(magnitude)
      : direction === "down"
        ? messages.metricDecrease(magnitude)
        : messages.metricNoChange;

  return (
    // O período fica fora do selo e quebra linha: nunca é cortado.
    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-meta">
      <span
        data-slot="metric-trend"
        data-direction={direction}
        data-tone={good ? "good" : bad ? "bad" : "neutral"}
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-px",
          good && "bg-state-success text-state-success-foreground",
          bad && "bg-state-danger text-state-danger-foreground",
          !good && !bad && "bg-muted text-muted-foreground",
          className,
        )}
      >
        {renderSlot(
          slot,
          {
            delta,
            direction,
            tone: good ? "good" : bad ? "bad" : "neutral",
            text: magnitude,
            spoken,
          },
          () => (
            <>
              <KitIcon name={trendIcon} className="[&_svg]:size-3.5!" />
              <span className="sr-only">{spoken}</span>
              <span aria-hidden className="tabular-nums">
                {`${sign}${magnitude}`}
              </span>
            </>
          ),
        )}
      </span>
      {delta.label && <span className="text-muted-foreground">{delta.label}</span>}
    </span>
  );
}
