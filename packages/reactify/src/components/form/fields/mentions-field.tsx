import {
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";

import type { FieldRendererProps, MentionsFieldPart } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import type { MentionQuery, ParsedMentions } from "../../../lib/mentions";
import { useElementSize } from "../../../lib/use-container-display";
import { cn } from "../../../lib/utils";
import { Textarea } from "../../../primitives/textarea";
import {
  counterOver,
  counterText,
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useFieldInputProps } from "./field-input";
import { useMentionsEditor, type MentionsFieldConfig } from "./mentions-field-editor";
import { MentionsList, type MentionsAnchor } from "./mentions-field-list";

export type { MentionsFieldConfig } from "./mentions-field-editor";

// O que o espelho copia do `textarea` para quebrar o texto nas mesmas linhas.
const mirroredStyles = [
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "font-stretch",
  "font-variant",
  "font-feature-settings",
  "font-kerning",
  "letter-spacing",
  "word-spacing",
  "line-height",
  "text-transform",
  "text-indent",
  "text-align",
  "tab-size",
  "direction",
  "word-break",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
] as const;

/** Os pedaços do texto no espelho: texto comum, menção realçada e o gatilho da consulta. */
function mirrorPieces(
  { text, mentions }: ParsedMentions,
  query: MentionQuery | null,
  anchorRef: RefObject<HTMLSpanElement | null>,
  mentionClass: string | undefined,
): ReactNode[] {
  const marks = [
    ...mentions.map((mention) => ({ start: mention.start, end: mention.end, anchor: false })),
    ...(query
      ? [{ start: query.start, end: query.start + query.trigger.length, anchor: true }]
      : []),
  ].sort((a, b) => a.start - b.start);
  const pieces: ReactNode[] = [];
  let last = 0;
  for (const mark of marks) {
    if (mark.start < last) continue;
    if (mark.start > last) pieces.push(text.slice(last, mark.start));
    pieces.push(
      mark.anchor ? (
        // O gatilho da consulta: a lista se prende ao retângulo dele.
        <span key={`anchor-${mark.start}`} ref={anchorRef}>
          {text.slice(mark.start, mark.end)}
        </span>
      ) : (
        <mark
          key={`mention-${mark.start}`}
          data-slot="mentions-field-mention"
          // A sombra alarga o realce sem mexer na largura do texto.
          className={cn(
            "rounded-xs bg-text-highlight text-transparent shadow-[0_0_0_2px_var(--color-text-highlight)]",
            mentionClass,
          )}
        >
          {text.slice(mark.start, mark.end)}
        </mark>
      ),
    );
    last = mark.end;
  }
  pieces.push(text.slice(last));
  return pieces;
}

/**
 * O espelho do texto, atrás do `textarea`: o mesmo texto, transparente, na
 * mesma fonte e nas mesmas linhas, só para pintar o fundo de cada menção e
 * dar à lista o lugar do gatilho. Cobre a área de dentro do `textarea` (sem a
 * barra de rolagem) e anda com a rolagem dele.
 */
function useMirror(textareaRef: RefObject<HTMLTextAreaElement | null>) {
  const mirrorRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sync = () => {
    const area = textareaRef.current;
    const mirror = mirrorRef.current;
    const content = contentRef.current;
    if (!area || !mirror || !content) return;
    const style = getComputedStyle(area);
    for (const property of mirroredStyles) {
      mirror.style.setProperty(property, style.getPropertyValue(property));
    }
    mirror.style.left = `${area.offsetLeft + area.clientLeft}px`;
    mirror.style.top = `${area.offsetTop + area.clientTop}px`;
    mirror.style.width = `${area.clientWidth}px`;
    mirror.style.height = `${area.clientHeight}px`;
    content.style.transform = `translate(${-area.scrollLeft}px, ${-area.scrollTop}px)`;
  };
  // A cada render (o texto mudou) e quando a caixa muda de tamanho.
  const size = useElementSize(textareaRef);
  useLayoutEffect(sync);
  useLayoutEffect(sync, [size?.width, size?.height]);
  return { mirrorRef, contentRef, sync };
}

/**
 * Texto longo com menções, sobre um `textarea` de verdade. Digitar um gatilho
 * (`@`) no começo de uma palavra abre a lista de sugestões presa a ele, que
 * filtra enquanto a pessoa digita; setas andam, Enter ou Tab escolhe, Esc
 * fecha (o texto fica). Escolher escreve a menção, realçada no texto; apagar
 * qualquer parte dela a apaga inteira, e digitar no meio a desfaz.
 *
 * O formulário guarda um texto só, com cada menção no formato
 * `@[Ana Lima](ana)`; o campo mostra `@Ana Lima`. `parseMentions` (de
 * `helpers`) lê o valor.
 *
 * Partes: as da chave `Field` (`control` é o `textarea`) e as próprias
 * (`mentionsFieldParts`, chave `MentionsField`): `mention`, `popup`,
 * `option` e `empty`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function MentionsFieldRenderer({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  disabled,
  readonly,
  required,
  className,
  rootProps,
}: FieldRendererProps<MentionsFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const { classNames: own, slotProps } = useKitDefaults("MentionsField", {
    classNames: config.classNames,
    slotProps: config.slotProps,
  });
  const ownClasses = own as ClassNames<MentionsFieldPart> | undefined;
  const inputProps = useFieldInputProps(slotProps);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const locked = Boolean(readonly || disabled);
  const editor = useMentionsEditor({ config, value, onChange, onBlur, locked, textareaRef });
  const { parsed, query } = editor;
  const { text } = parsed;
  const mirror = useMirror(textareaRef);
  // A lista se prende ao gatilho no espelho; sem ele à mão, ao próprio campo.
  const anchor = useMemo<MentionsAnchor>(
    () => ({
      getBoundingClientRect: () =>
        (anchorRef.current ?? textareaRef.current)?.getBoundingClientRect() ?? new DOMRect(),
    }),
    [],
  );
  const open = query !== null;
  const hasOptions = open && editor.items.length > 0;
  const setRefs = (node: HTMLTextAreaElement | null) => {
    textareaRef.current = node;
    const outer = inputRef as Ref<HTMLTextAreaElement> | undefined;
    if (typeof outer === "function") outer(node);
    else if (outer) outer.current = node;
  };

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      counter={counterText(messages, config.counter, text)}
      counterOver={counterOver(config.counter, text)}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={slotProps}
      rootProps={rootProps}
    >
      <FieldBox
        {...fieldBoxStyle(config)}
        readonly={readonly}
        disabled={disabled}
        open={open}
        onClear={clearable && !locked && text !== "" ? () => onChange("") : undefined}
        className={classNames?.box}
      >
        <div className="relative flex min-w-0 flex-1 self-stretch">
          <div
            ref={mirror.mirrorRef}
            aria-hidden
            className="pointer-events-none absolute overflow-hidden text-transparent"
          >
            <div ref={mirror.contentRef} className="wrap-break-word whitespace-pre-wrap">
              {mirrorPieces(parsed, query, anchorRef, ownClasses?.mention)}
              {/* O `textarea` mostra a linha vazia depois da última quebra; o espelho, só com algo nela. */}
              {"\u200b"}
            </div>
          </div>
          <Textarea
            {...fieldControlAttrs(config.loading)}
            // O teclado do celular mostra "Enviar" na tecla; o `slotProps.input` vence.
            enterKeyHint={config.submitOnEnter ? "send" : undefined}
            autoComplete="off"
            {...inputProps}
            id={id}
            ref={setRefs}
            name={config.name}
            rows={config.rows ?? 4}
            value={text}
            onChange={editor.handleChange}
            onSelect={editor.handleSelect}
            onCompositionEnd={editor.handleSelect}
            onScroll={mirror.sync}
            onBlur={editor.handleBlur}
            onKeyDown={(event) => {
              if (event.defaultPrevented) return;
              // Com a lista aberta, as setas, o Enter, o Tab e o Esc são dela:
              // a tecla tratada não quebra a linha nem envia (quem compõe em
              // volta vê o `defaultPrevented`).
              if (editor.handleListKey(event)) {
                event.preventDefault();
                return;
              }
              const submit = config.submitOnEnter;
              if (!submit || readonly) return;
              // Shift+Enter quebra a linha; o Enter que fecha uma composição
              // (IME, `keyCode` 229 no Safari) escolhe a palavra, não envia.
              if (event.key !== "Enter" || event.shiftKey) return;
              if (event.nativeEvent.isComposing || event.keyCode === 229) return;
              event.preventDefault();
              if (typeof submit === "function") submit(typeof value === "string" ? value : "");
              else event.currentTarget.form?.requestSubmit();
            }}
            readOnly={readonly}
            disabled={disabled}
            aria-required={required || undefined}
            placeholder={config.placeholder}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy(id, { ...config, error })}
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-controls={hasOptions ? editor.listId : undefined}
            aria-activedescendant={hasOptions ? editor.optionId(editor.activeIndex) : undefined}
            // As linhas vão em variáveis e a altura sai de classes, para o
            // `classNames.control` do consumidor poder trocá-las.
            style={
              {
                "--rows": config.rows,
                "--max-rows": config.maxRows,
              } as CSSProperties
            }
            className={cn(
              fieldControlClass,
              // Por cima do espelho, que pinta o realce das menções.
              "relative",
              config.rows === undefined ? "min-h-23.5" : "min-h-[calc(var(--rows)*1lh+1rem)]",
              config.maxRows !== undefined &&
                "max-h-[calc(var(--max-rows)*1lh+1rem)] overflow-y-auto",
              classNames?.control,
            )}
          />
        </div>
        {/* Montada só enquanto aberta: a lista troca direto (sem saída animada)
            e some do DOM na hora em que fecha. */}
        {open && (
          <MentionsList
            open
            onDismiss={editor.dismiss}
            // O clique no próprio texto não fecha: o cursor novo decide a lista.
            onOutside={(target) => {
              if (target !== textareaRef.current) editor.close();
            }}
            anchor={anchor}
            listId={editor.listId}
            optionId={editor.optionId}
            queryText={query?.text ?? ""}
            items={editor.items}
            status={editor.status}
            activeIndex={editor.activeIndex}
            onActive={editor.setActiveIndex}
            onSelect={editor.select}
            renderItem={config.renderItem}
            listItem={slotProps?.listItem ?? {}}
            classNames={ownClasses}
          />
        )}
      </FieldBox>
    </FieldFrame>
  );
}

/** Props do `MentionsField`: a config do tipo `mentions` mais o contrato de valor (string). */
export type MentionsFieldProps = ConventionalProps<MentionsFieldConfig, string>;

/**
 * Texto longo com menções fora do `FormBuilder`: o comentário, a nota, a
 * mensagem em que se chama alguém com `@`. Controlado com `value`, não
 * controlado com `defaultValue`; o `onChange` recebe o texto, com cada menção
 * no formato `@[Ana Lima](ana)`. `parseMentions` (de `helpers`) devolve o
 * texto à vista e quem foi mencionado.
 *
 * @example <MentionsField label="Comentário" options={[{ value: "ana", label: "Ana Lima" }]} />
 */
export function MentionsField(props: MentionsFieldProps): ReactElement {
  return (
    <MentionsFieldRenderer
      {...useConventionalField<MentionsFieldConfig, string>("mentions", props, "")}
    />
  );
}
