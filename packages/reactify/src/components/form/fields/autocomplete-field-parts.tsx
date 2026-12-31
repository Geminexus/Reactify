import { useId, type ReactNode } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";

import type {
  AutocompleteFieldSlotProps,
  FieldOption,
  FieldOptionRender,
  FieldOptionState,
} from "../field-types";
import { optionKey, optionNameProps, optionSupport } from "../field-options";
import { Button } from "../../actions/button/button";
import { Chip } from "../../content/chip/chip";
import { ListItem } from "../../data/list/list-item";
import { mergeSlotProps } from "../../../lib/customization";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { ComboboxList } from "../../../primitives/combobox";
import type { ListOption } from "./autocomplete-field-data";

// As peças do `AutocompleteFieldRenderer`: os botões da moldura, a opção da
// lista, os chips das escolhas e a lista. Interno.

// Botões dentro da moldura (limpar, abrir): os mesmos do `FieldBox`, 32px a
// partir de `md` e 44px no celular.
const boxButtonClass = "mx-0.5 shrink-0 self-center md:size-8";

type ListItemSlot = AutocompleteFieldSlotProps["listItem"];

/** A opção padrão: o `ListItem` (densidade da lista), somado ao `slotProps.listItem`. */
function defaultRenderItem(
  option: FieldOption,
  { selected }: FieldOptionState,
  listItem: Partial<ListItemSlot>,
): ReactNode {
  return (
    <ListItem
      {...listItem}
      icon={option.icon}
      title={option.label}
      // O motivo do `disabled` toma o lugar da descrição.
      description={optionSupport(option)}
      meta={selected ? <KitIcon name="check" className="[&_svg]:size-4!" /> : undefined}
      selected={selected}
      // O `ListItem` esmaece só o título: a descrição (o motivo) fica legível.
      disabled={!!option.disabled}
    />
  );
}

/** Limpar (com valor e `clearable`) e abrir a lista (a seta), na ponta da moldura. */
export function BoxAction({ clear, readonly }: { clear: boolean; readonly?: boolean }) {
  const { messages, icons } = useKit();
  return (
    <>
      {clear && (
        <ComboboxPrimitive.Clear
          render={
            <Button
              variant="text"
              color="neutral"
              size="icon"
              aria-label={messages.clearInput}
              className={boxButtonClass}
            />
          }
        >
          {icons.clear}
        </ComboboxPrimitive.Clear>
      )}
      {!readonly && (
        <ComboboxPrimitive.Trigger
          render={
            <Button
              variant="text"
              color="neutral"
              size="icon"
              aria-label={messages.openOptions}
              className={boxButtonClass}
            />
          }
        >
          {icons.dropdown}
        </ComboboxPrimitive.Trigger>
      )}
    </>
  );
}

/** Opção da lista: o papel e o teclado são do Combobox; o desenho, do `renderItem`. */
function OptionItem({
  option,
  renderItem,
  listItem,
  className,
}: {
  option: FieldOption;
  /** O desenho próprio; sem ele, o `ListItem` padrão. */
  renderItem?: FieldOptionRender;
  listItem: Partial<ListItemSlot>;
  className?: string;
}) {
  const supportId = useId();
  const support = optionSupport(option);
  // Com `textValue` (o nome da opção), a linha de apoio do item padrão segue
  // lida pela descrição, numa cópia escondida (o `ListItem` não dá o `id`).
  const describe = !renderItem && support !== undefined && option.textValue !== undefined;
  const draw = (state: { selected: boolean; highlighted: boolean }) => {
    const itemState = {
      selected: state.selected,
      active: state.highlighted,
      disabled: !!option.disabled,
    };
    return renderItem
      ? renderItem(option, itemState)
      : defaultRenderItem(option, itemState, listItem);
  };
  return (
    <ComboboxPrimitive.Item
      value={option}
      disabled={!!option.disabled}
      {...optionNameProps(option, describe ? supportId : undefined)}
      data-slot="autocomplete-field-option"
      className={cn(
        "flex min-h-(--density-option-height) w-full cursor-default items-center rounded-sm px-2 outline-hidden select-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        // O item padrão (`ListItem` com `disabled`) esmaece só o título e
        // deixa o motivo legível; um `renderItem` próprio esmaece inteiro.
        renderItem && "data-disabled:opacity-50",
        className,
      )}
      render={(props, state) => (
        <div {...props}>
          {draw(state)}
          {describe && (
            <span id={supportId} hidden>
              {support}
            </span>
          )}
        </div>
      )}
    />
  );
}

/**
 * As escolhas do `multiple`, um Chip com fechar cada, antes do input. Os
 * chips se registram no `Combobox.Chips`: Backspace no input vazio tira o
 * último, e as setas andam entre os chips.
 */
export function ChosenChips({
  selected,
  maxChips,
  readonly,
  chip,
  onRemove,
  text,
  children,
}: {
  selected: readonly FieldOption[];
  text: (option: FieldOption) => string;
  /** As props de cada `Chip`: as do kit somadas ao `slotProps.chip`. */
  chip: Partial<AutocompleteFieldSlotProps["chip"]>;
  /** Quantos chips aparecem; o resto vira o botão "+N" que abre a lista. */
  maxChips?: number;
  readonly?: boolean;
  onRemove: (option: FieldOption) => void;
  children: ReactNode;
}) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const shown = maxChips === undefined ? selected : selected.slice(0, Math.max(0, maxChips));
  const hidden = selected.length - shown.length;
  return (
    <ComboboxPrimitive.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1 ps-1.5">
      {shown.map((option) => (
        <ComboboxPrimitive.Chip
          key={optionKey(option.value)}
          className="inline-flex max-w-full rounded-xl focus-visible:focus-outline"
        >
          <Chip
            {...chip}
            closable={!readonly}
            closeLabel={messages.removeOption(text(option))}
            onClose={() => onRemove(option)}
          >
            {option.label}
          </Chip>
        </ComboboxPrimitive.Chip>
      ))}
      {hidden > 0 && (
        <ComboboxPrimitive.Trigger
          render={
            <Button
              variant="tonal"
              color="neutral"
              size="sm"
              aria-label={messages.moreChosen(formatCount(hidden))}
              className="shrink-0 tabular-nums"
            />
          }
        >
          +{formatCount(hidden)}
        </ComboboxPrimitive.Trigger>
      )}
      {children}
    </ComboboxPrimitive.Chips>
  );
}

/** As opções da lista aberta (o painel em volta é o `FieldPopup`). */
export function OptionsList({
  labelledBy,
  renderItem,
  listItem,
  className,
}: {
  /** Id do rótulo do campo, que dá nome à lista. */
  labelledBy: string;
  renderItem?: FieldOptionRender;
  listItem: Partial<ListItemSlot>;
  /** A parte `option`. */
  className?: string;
}) {
  const { messages } = useKit();
  return (
    // Nome próprio, do rótulo do campo: o `aria-controls` do input só isenta
    // a lista de nome enquanto ela está aberta, e no fechamento animado ela
    // segue montada sem ele.
    <ComboboxList
      data-slot="autocomplete-field-list"
      aria-labelledby={labelledBy}
      className="[--density-row-padding-y:var(--density-option-padding-y)]"
    >
      {(option: ListOption) =>
        option.creating ? (
          <OptionItem
            key={`create:${option.value}`}
            option={option}
            renderItem={() => (
              <ListItem {...listItem} title={messages.createOption(String(option.label))} />
            )}
            listItem={listItem}
            className={className}
          />
        ) : (
          <OptionItem
            key={optionKey(option.value)}
            option={option}
            renderItem={renderItem}
            listItem={listItem}
            className={className}
          />
        )
      }
    </ComboboxList>
  );
}

/**
 * O chip fica `compact`: vive dentro da moldura do campo, que tem 32px em
 * `compact` na tela larga, e o chip `default` estouraria a moldura.
 */
export function compactChip(
  className: string | undefined,
  slot: Partial<AutocompleteFieldSlotProps["chip"]> | undefined,
): Partial<AutocompleteFieldSlotProps["chip"]> {
  return mergeSlotProps<AutocompleteFieldSlotProps["chip"]>(
    { density: "compact", className },
    slot,
  );
}
