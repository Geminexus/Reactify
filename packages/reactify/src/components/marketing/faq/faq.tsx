import {
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import { searchItems } from "../../../lib/collection";
import { KitNonceContext } from "../../../lib/csp-context";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { faqStructuredData, jsonLdScriptText } from "../../../lib/faq-structured-data";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { Accordion, type AccordionVariant } from "../../content/accordion/accordion";
import { Highlight } from "../../content/highlight/highlight";
import { TextField } from "../../form/fields/text-field";

/**
 * As partes do `Faq` que aceitam classe em `classNames`: `header` (o bloco
 * do título), `eyebrow`, `title`, `description`, `actions`, `body` (a coluna
 * das perguntas), `search`, `list` (o acordeão), `item`, `question`, `answer`
 * e `empty` (a busca sem resultado). A raiz é o `className`.
 */
export const faqParts = [
  "header",
  "eyebrow",
  "title",
  "description",
  "actions",
  "body",
  "search",
  "list",
  "item",
  "question",
  "answer",
  "empty",
] as const;
export type FaqPart = (typeof faqParts)[number];

/** Os atributos `data-*` estáveis do `Faq`. */
export const faqStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["split", "stacked"],
    when: "A forma em vigor (`layout`).",
  },
  {
    part: "root",
    attr: "data-searching",
    when: "Há texto na busca e a lista está filtrada.",
  },
] as const satisfies readonly StateAttribute<FaqPart | "root">[];

/** Uma pergunta e a resposta dela. */
export interface FaqItem {
  /** Chave estável; é também o fim da âncora da pergunta (`#faq-<id>`). */
  id: string;
  /** A pergunta. */
  question: ReactNode;
  /** A resposta: texto, nó ou o `Markdown` do kit. */
  answer: ReactNode;
  /**
   * O texto da pergunta quando ela é um nó: o que a busca procura e o que vai
   * aos dados estruturados.
   */
  questionText?: string | undefined;
  /**
   * O texto da resposta quando ela é um nó: o que a busca procura e o que vai
   * aos dados estruturados.
   */
  answerText?: string | undefined;
}

export interface FaqProps
  extends
    Omit<ComponentPropsWithRef<"div">, "title" | "children" | "className" | "defaultValue">,
    KitCommonProps {
  /** As perguntas, na ordem em que aparecem. */
  items: readonly FaqItem[];
  /** O título da seção ("Perguntas frequentes"). Sem ele, o bloco é só a lista. */
  title?: ReactNode | undefined;
  /** Rótulo curto acima do título ("Dúvidas"). */
  eyebrow?: ReactNode | undefined;
  /** Uma ou duas frases abaixo do título. */
  description?: ReactNode | undefined;
  /** O que vem abaixo da descrição: o caminho de quem não achou a resposta ("Falar com o suporte"). */
  actions?: ReactNode | undefined;
  /**
   * `split`: o título fica ao lado das perguntas a partir de 768px de
   * contêiner e em cima delas abaixo disso. `stacked`: sempre em cima,
   * centrado. Padrão: `"split"`.
   */
  layout?: "split" | "stacked" | undefined;
  /** O estilo do acordeão das perguntas (`plain`, `outlined` ou `tonal`). Padrão: `"plain"`. */
  variant?: AccordionVariant | undefined;
  /** Um campo de busca acima das perguntas, para listas longas. Padrão: `false`. */
  searchable?: boolean | undefined;
  /** O rótulo do campo de busca. Padrão: o texto do idioma ("Buscar nas perguntas"). */
  searchLabel?: string | undefined;
  /** A pergunta aberta (controlado), pelo `id`. `null`: nenhuma. */
  value?: string | null | undefined;
  /** A pergunta aberta no início (não controlado). Padrão: nenhuma. */
  defaultValue?: string | null | undefined;
  /** Chamado com o `id` da pergunta aberta, ou `null` ao fechar. */
  onValueChange?: ((value: string | null) => void) | undefined;
  /**
   * Cada pergunta ganha uma âncora (`#faq-<id>`): o link direto abre a
   * pergunta e rola até ela, ao carregar a página e ao trocar o `#`.
   * Padrão: `true`.
   */
  anchors?: boolean | undefined;
  /** O começo da âncora de cada pergunta, para duas listas na mesma página. Padrão: `"faq-"`. */
  anchorPrefix?: string | undefined;
  /**
   * Escreve os dados estruturados `FAQPage` (JSON-LD) junto do bloco, só com
   * o texto das perguntas e das respostas. Pergunta ou resposta em nó entra
   * pelo `questionText` e pelo `answerText`; sem eles, fica de fora, com
   * aviso em dev. Use numa lista só por página. Padrão: `false`.
   */
  structuredData?: boolean | undefined;
  /** O nível do título da seção; as perguntas ficam um abaixo. Padrão: 2. */
  headingLevel?: 2 | 3 | 4 | 5 | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`faqParts`). */
  classNames?: ClassNames<FaqPart> | undefined;
  /** Conteúdo das partes: `empty`, o que aparece quando a busca não acha nada, recebe `{ query }`. */
  slots?: Slots<{ empty: { query: string } }> | undefined;
}

// O texto de um nó simples; o nó composto depende do `…Text` do item.
function plainText(node: ReactNode, text: string | undefined): string | undefined {
  if (text !== undefined) return text;
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  return undefined;
}

interface FaqRow {
  id: string;
  question: string;
  answer: string;
}

// A pergunta do `#` da página, se for uma desta lista.
function hashItemId(items: readonly FaqItem[], prefix: string): string | undefined {
  let hash = window.location.hash.slice(1);
  try {
    hash = decodeURIComponent(hash);
  } catch {
    // `%` solto no endereço: vale o texto como veio.
  }
  if (!hash.startsWith(prefix)) return undefined;
  const id = hash.slice(prefix.length);
  return items.some((item) => item.id === id) ? id : undefined;
}

interface AnchorOptions {
  enabled: boolean;
  items: readonly FaqItem[];
  prefix: string;
  open: (id: string) => void;
}

// O link direto (`#faq-<id>`): abre a pergunta e rola até ela, depois de
// montar (o servidor não conhece o `#`) e a cada troca do `#`.
function useAnchorOpen({ enabled, items, prefix, open }: AnchorOptions): void {
  useEffect(() => {
    if (!enabled) return;
    const sync = () => {
      const id = hashItemId(items, prefix);
      if (id === undefined) return;
      open(id);
      // Depois de a pergunta abrir (e de a busca soltar a lista): o alvo é o
      // título dela, que não muda de lugar ao abrir.
      requestAnimationFrame(() => {
        document.getElementById(`${prefix}${id}`)?.scrollIntoView({ block: "start" });
      });
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
    // Só a identidade da lista e do prefixo: `open` é novo a cada desenho.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, items, prefix]);
}

// Os dados estruturados da lista, como bloco JSON-LD. Não é script que roda:
// o navegador não o executa e a `script-src` da CSP não o barra; o `nonce` do
// provider vai junto para a política que exige um em toda tag `<script>`.
function FaqJsonLd({ rows }: { rows: readonly FaqRow[] }) {
  const nonce = useContext(KitNonceContext);
  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      // O navegador esconde o `nonce` depois do parse: a diferença na hidratação é esperada.
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: jsonLdScriptText(faqStructuredData(rows)) }}
    />
  );
}

// O texto de cada pergunta e resposta: o que a busca procura e o que vai aos
// dados estruturados. A resposta em nó sem `answerText` fica com texto vazio.
function useFaqRows(items: readonly FaqItem[], needsText: boolean): FaqRow[] {
  return useMemo(
    () =>
      items.flatMap((item): FaqRow[] => {
        const question = plainText(item.question, item.questionText);
        const answer = plainText(item.answer, item.answerText);
        if (question === undefined || answer === undefined) {
          if (needsText) {
            warnOnce(
              `Faq: a pergunta "${item.id}" tem a pergunta ou a resposta em nó, sem \`questionText\` ou \`answerText\`. Sem o texto, ela não entra na busca nem nos dados estruturados.`,
            );
          }
          return question === undefined ? [] : [{ id: item.id, question, answer: "" }];
        }
        return [{ id: item.id, question, answer }];
      }),
    [items, needsText],
  );
}

type FaqHeaderProps = Pick<
  FaqProps,
  "eyebrow" | "title" | "description" | "actions" | "classNames"
> & {
  stacked: boolean;
  headingLevel: 2 | 3 | 4 | 5;
};

// O bloco do título: rótulo, título, descrição e o caminho de quem não achou a resposta.
function FaqHeader({
  eyebrow,
  title,
  description,
  actions,
  stacked,
  headingLevel,
  classNames,
}: FaqHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div
      data-slot="faq-header"
      className={cn(
        "flex min-w-0 flex-col gap-3",
        stacked && "mx-auto max-w-2xl items-center text-center",
        classNames?.header,
      )}
    >
      {hasContent(eyebrow) && (
        <p
          data-slot="faq-eyebrow"
          className={cn("text-label text-primary-outline", classNames?.eyebrow)}
        >
          {eyebrow}
        </p>
      )}
      {hasContent(title) && (
        <Heading
          data-slot="faq-title"
          className={cn("text-section text-balance text-foreground", classNames?.title)}
        >
          {title}
        </Heading>
      )}
      {hasContent(description) && (
        <p
          data-slot="faq-description"
          className={cn("text-lead text-pretty text-muted-foreground", classNames?.description)}
        >
          {description}
        </p>
      )}
      {hasContent(actions) && (
        <div
          data-slot="faq-actions"
          className={cn("mt-2 flex flex-wrap items-center gap-3", classNames?.actions)}
        >
          {actions}
        </div>
      )}
    </div>
  );
}

/**
 * A seção de perguntas frequentes de uma página de apresentação: o título de
 * um lado e as perguntas do outro (ou empilhados, pela largura do contêiner),
 * num acordeão que abre uma por vez. Cada pergunta tem link direto
 * (`#faq-<id>`), a lista longa ganha busca (`searchable`) e os dados
 * estruturados `FAQPage` saem com `structuredData`.
 *
 * Para seções que abrem e fecham dentro de uma tela do app (configurações,
 * detalhes), use o `Accordion`.
 *
 * @example
 * <Faq
 *   title="Perguntas frequentes"
 *   items={[
 *     { id: "prazo", question: "Qual o prazo de entrega?", answer: "Até 5 dias úteis." },
 *     { id: "troca", question: "Como peço uma troca?", answer: "Pelo pedido, em até 30 dias." },
 *   ]}
 * />
 */
export function Faq(props: FaqProps) {
  const {
    items,
    title,
    eyebrow,
    description,
    actions,
    layout = "split",
    variant = "plain",
    searchable = false,
    searchLabel,
    value,
    defaultValue,
    onValueChange,
    anchors = true,
    anchorPrefix = "faq-",
    structuredData = false,
    headingLevel = 2,
    className,
    classNames,
    slots,
    ...rest
  } = useKitDefaults("Faq", props);
  const { messages, icons, locale } = useKit();
  const [open, setOpen] = useControllableState<string | null>({
    value,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
    name: "Faq.value",
  });
  const [query, setQuery] = useState("");
  const rows = useFaqRows(items, searchable || structuredData);
  const searching = searchable && query.trim() !== "";
  const found = useMemo(() => {
    if (!searching) return items;
    const ids = new Set(searchItems(rows, query, { locale }).map((row) => row.id));
    return items.filter((item) => ids.has(item.id));
  }, [items, rows, query, searching, locale]);
  useAnchorOpen({
    enabled: anchors,
    items,
    prefix: anchorPrefix,
    open: (id) => {
      // A pergunta do link aparece mesmo com a busca cheia.
      setQuery("");
      setOpen(id);
    },
  });

  const stacked = layout === "stacked";
  const hasHeader =
    hasContent(title) || hasContent(eyebrow) || hasContent(description) || hasContent(actions);
  return (
    <div
      {...rest}
      data-slot="faq"
      data-layout={layout}
      data-searching={searching || undefined}
      className={cn("@container w-full min-w-0", className)}
    >
      <div
        className={cn(
          "grid min-w-0 grid-cols-1 gap-8",
          hasHeader &&
            !stacked &&
            "@kit-md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @kit-md:items-start @kit-md:gap-10 @kit-lg:gap-16",
        )}
      >
        {hasHeader && (
          <FaqHeader
            eyebrow={eyebrow}
            title={title}
            description={description}
            actions={actions}
            stacked={stacked}
            headingLevel={headingLevel}
            classNames={classNames}
          />
        )}
        <div
          data-slot="faq-body"
          className={cn(
            "flex min-w-0 flex-col gap-4",
            stacked && "mx-auto w-full max-w-3xl",
            classNames?.body,
          )}
        >
          {searchable && (
            <TextField
              label={searchLabel ?? messages.faqSearch}
              labelPlacement="hidden"
              placeholder={searchLabel ?? messages.faqSearch}
              prependIcon={icons.search}
              clearable
              value={query}
              onChange={(next) => setQuery(next ?? "")}
              className={classNames?.search}
            />
          )}
          {found.length === 0 ? (
            <p
              data-slot="faq-empty"
              // A busca que esvazia a lista avisa quem não vê a tela.
              role="status"
              className={cn("py-3 text-body text-muted-foreground", classNames?.empty)}
            >
              {renderSlot(slots?.empty, { query }, () => messages.nothingFound)}
            </p>
          ) : (
            <Accordion
              variant={variant}
              headingLevel={(headingLevel + 1) as 3 | 4 | 5 | 6}
              value={open}
              onValueChange={setOpen}
              className={classNames?.list}
              classNames={{
                item: classNames?.item,
                title: classNames?.question,
                content: classNames?.answer,
              }}
              items={found.map((item) => ({
                id: item.id,
                title: (
                  // O alvo da âncora é o título: abrir a pergunta não o tira do lugar.
                  <span id={anchors ? `${anchorPrefix}${item.id}` : undefined}>
                    {searching && typeof item.question === "string" ? (
                      <Highlight text={item.question} query={query} />
                    ) : (
                      item.question
                    )}
                  </span>
                ),
                content: item.answer,
              }))}
            />
          )}
        </div>
      </div>
      {structuredData && <FaqJsonLd rows={rows.filter((row) => row.answer !== "")} />}
    </div>
  );
}
