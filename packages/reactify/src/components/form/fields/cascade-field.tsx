import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";

import type { FieldOptionValue, FieldRendererProps } from "../field-types";
import { optionText, warnUnknownValue } from "../field-options";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { KitIcon } from "../../../lib/kit-icon";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useDisplay } from "../../../lib/use-display";
import { cn } from "../../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover";
import {
  resolvePath,
  useCascadeLoader,
  type CascadeFieldConfig,
  type CascadeLoader,
} from "./cascade-field-data";
import { CascadeTree } from "./cascade-field-popup";
import { useConventionalField, type ConventionalProps } from "./conventional";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  labelId,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";

export type { CascadeFieldConfig };

const DEFAULT_SEPARATOR = " / ";
const POPUP_SLOT = "cascade-field-popup";

function assignRef(ref: Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

/**
 * O caminho guardado lido contra a árvore: as opções dele e o texto do
 * gatilho. O nível que a árvore não conhece (ainda não carregado) mostra o
 * valor cru; sem carga sob demanda, o valor fora das opções avisa em dev.
 */
function useCascadeValue(config: CascadeFieldConfig, value: unknown, loader: CascadeLoader) {
  const stored: readonly FieldOptionValue[] = Array.isArray(value) ? value : [];
  const chosen = resolvePath(config.options, stored, loader);
  const where = `CascadeField "${config.name}"`;
  const text = stored
    .map((item, level) => {
      const option = chosen[level];
      return option ? optionText(option, where) : String(item);
    })
    .join(config.separator ?? DEFAULT_SEPARATOR);
  const unknown = chosen.length < stored.length;
  const storedKey = JSON.stringify(stored);
  useEffect(() => {
    // Com carga sob demanda, o caminho pode só não ter chegado ainda.
    if (!unknown || config.loading || config.loadChildren) return;
    warnUnknownValue("CascadeField", config.name, JSON.parse(storedKey));
  }, [unknown, storedKey, config.loading, config.loadChildren, config.name]);
  return { stored, chosen, text, where };
}

/**
 * O `ref` do gatilho: o do campo (o foco no primeiro erro) e o do painel (a
 * volta do foco ao fechar). O `TruncatedText` troca a árvore em volta do
 * botão quando o caminho passa a cortar (ou deixa de cortar), e o botão
 * remonta: se ele estava em foco (depois do "Limpar", ou ao gravar pelo
 * teclado), o foco vai ao botão novo.
 */
function useTriggerRef(inputRef: Ref<HTMLElement> | undefined) {
  const trigger = useRef<HTMLElement | null>(null);
  const refocus = useRef(false);
  const setTrigger = useCallback(
    (node: HTMLElement | null) => {
      if (node === null) {
        const previous = trigger.current;
        refocus.current = previous !== null && previous.ownerDocument.activeElement === previous;
      } else if (refocus.current) {
        refocus.current = false;
        node.focus();
      }
      trigger.current = node;
      assignRef(inputRef, node);
    },
    [inputRef],
  );
  return { trigger, setTrigger };
}

/**
 * Escolha de um caminho numa hierarquia: o gatilho mostra o caminho inteiro
 * ("Bebidas / Cafés / Em grãos") e abre um painel com uma coluna por nível.
 *
 * O formulário guarda o caminho, a lista dos `value` da raiz à opção
 * escolhida, com o tipo original de cada um. Só a folha grava e fecha; com
 * `changeOnSelect`, um nível intermediário também é valor. Com `clearable`,
 * o "Limpar" da moldura esvazia o campo (`undefined`) e devolve o foco ao
 * gatilho. O envio nativo leva um input por nível, na ordem do caminho.
 *
 * O gatilho é um `combobox` que abre um diálogo com a árvore (`role="tree"`):
 * as setas para cima e para baixo andam na coluna, a da direita entra no
 * nível, a da esquerda volta (trocadas em RTL), Enter e espaço escolhem,
 * digitar salta para a opção e Esc fecha devolvendo o foco. Na tela larga, a
 * opção em foco mostra a coluna dos filhos ao lado; no celular, o painel tem
 * a largura do campo e uma coluna por vez, com "Voltar".
 *
 * Com `loadChildren`, a opção que anuncia filhos (`hasChildren`) os busca ao
 * entrar nela; o que chegou fica guardado enquanto o campo existir. O valor
 * cujo caminho a árvore ainda não conhece aparece com o `value` cru no
 * gatilho.
 *
 * Partes: as da chave `Field` (`control` é o gatilho dentro da moldura) e as
 * próprias (`cascadeFieldParts`, chave `CascadeField`): `popup`, `column`,
 * `option` e `back`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function CascadeFieldRenderer({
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
}: FieldRendererProps<CascadeFieldConfig>) {
  const { messages } = useKit();
  const { mobile } = useDisplay();
  const classNames = useFieldClassNames(config.classNames);
  // As classes da chave `CascadeField` dos padrões, sob as da config.
  const own = useKitDefaults("CascadeField", { classNames: config.classNames }).classNames;
  const clearable = useFieldClearable(config.clearable);
  const loader = useCascadeLoader(config.loadChildren);
  const [open, setOpen] = useState(() => !!config.defaultOpen && !readonly && !disabled);
  const anchor = useRef<HTMLDivElement>(null);
  const focusOption = useRef<HTMLDivElement>(null);
  const { stored, chosen, text, where } = useCascadeValue(config, value, loader);
  const empty = stored.length === 0;
  const { trigger, setTrigger } = useTriggerRef(inputRef);

  const change = (next: boolean) => {
    // Só leitura ou desabilitado: o painel não abre.
    if (next && (readonly || disabled)) return;
    setOpen(next);
    if (!next) onBlur();
  };

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    // As setas abrem o painel, como num select: pelo clique do próprio
    // gatilho, que o primitivo lê como abertura por teclado (troca direta).
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !open) {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <Popover open={open} onOpenChange={change}>
        <FieldBox
          {...fieldBoxStyle(config)}
          ref={anchor}
          readonly={readonly}
          disabled={disabled}
          open={open}
          className={classNames?.box}
          onClear={clearable && !readonly && !empty ? () => onChange(undefined) : undefined}
        >
          {/* A seta fica por cima do gatilho, sem tomar o clique: o gatilho
              ocupa a moldura inteira e é ele que trunca o caminho. */}
          <span className="relative flex min-w-0 flex-1 self-stretch">
            <PopoverTrigger
              disabled={disabled}
              render={
                <TruncatedText
                  text={empty ? (config.placeholder ?? messages.selectPlaceholder) : text}
                  render={<button type="button" />}
                />
              }
              // O gatilho é o `TruncatedText` (subpeça), com o nome dele: é ele
              // que corta o caminho e abre o texto inteiro na dica.
              {...fieldControlAttrs(config.loading, "truncated-text")}
              ref={setTrigger}
              id={id}
              role="combobox"
              aria-required={required || undefined}
              aria-readonly={readonly || undefined}
              aria-invalid={!!error || undefined}
              aria-describedby={describedBy(id, { hint: config.hint, error })}
              data-placeholder={empty ? "" : undefined}
              onKeyDown={onTriggerKeyDown}
              className={cn(
                fieldControlClass,
                "ms-0 w-full cursor-default ps-2.5 pe-8 text-start data-placeholder:text-muted-foreground",
                disabled && "cursor-not-allowed",
                classNames?.control,
              )}
            />
            <KitIcon
              name="dropdown"
              className="pointer-events-none absolute inset-y-0 end-2 text-muted-foreground [&_svg]:size-4"
            />
          </span>
        </FieldBox>
        <PopoverContent
          anchor={anchor}
          align="start"
          initialFocus={focusOption}
          finalFocus={trigger}
          data-slot={POPUP_SLOT}
          // O painel é um diálogo: o nome dele é o rótulo do campo.
          aria-labelledby={labelId(id)}
          className={cn(
            "max-w-(--available-width) gap-0 overflow-hidden p-0",
            // A opção segue a densidade da subárvore, com o respiro da opção.
            "[--density-row-padding-y:var(--density-option-padding-y)]",
            // No celular, a largura do campo e uma coluna por vez.
            mobile ? "w-(--anchor-width)" : "w-auto",
            own?.popup,
          )}
        >
          <CascadeTree
            id={id}
            where={where}
            roots={config.options}
            chosen={chosen}
            loader={loader}
            changeOnSelect={config.changeOnSelect ?? false}
            single={mobile}
            labelledBy={labelId(id)}
            focusRef={focusOption}
            classNames={own}
            onPick={(values, close) => {
              onChange(values);
              if (close) change(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {/* O envio nativo do `<form>`: um input por nível, na ordem do caminho. */}
      {stored.map((item, level) => (
        <input
          // O caminho não repete posição: o nível é a chave.
          key={level}
          type="hidden"
          name={config.name}
          value={String(item)}
          disabled={disabled}
        />
      ))}
    </FieldFrame>
  );
}

/**
 * Props do `CascadeField`: a config do tipo `cascade` mais o contrato de
 * valor. O valor é o caminho, a lista dos `value` da raiz à opção escolhida
 * (`null` sem escolha).
 */
export type CascadeFieldProps = ConventionalProps<CascadeFieldConfig, FieldOptionValue[] | null>;

/**
 * Um caminho numa hierarquia (categoria, subcategoria e produto; estado,
 * cidade e bairro) fora do `FormBuilder`, com uma coluna por nível no painel.
 * O valor é a lista dos `value` da raiz à opção escolhida; controlado com
 * `value`, não controlado com `defaultValue`, e o `onChange` recebe o caminho
 * (`undefined` ao limpar).
 *
 * @example <CascadeField label="Categoria" options={categories} />
 */
export function CascadeField(props: CascadeFieldProps): ReactElement {
  return (
    <CascadeFieldRenderer
      {...useConventionalField<CascadeFieldConfig, FieldOptionValue[] | null>(
        "cascade",
        props,
        null,
      )}
    />
  );
}
