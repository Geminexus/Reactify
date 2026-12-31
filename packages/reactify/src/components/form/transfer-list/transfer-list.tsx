import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import { useAnnounce } from "../../../lib/announcer";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { textOf } from "../../../lib/item-text";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { Button } from "../../actions/button/button";
import { TransferPane, type TransferEntry, type TransferSide } from "./transfer-list-pane";

/** Um item da `TransferList`. */
export interface TransferListItem {
  /** A chave estável do item; é o que entra no valor. */
  id: string;
  /** O nome do item. Aceita um nó (com selo, com ênfase); então passe `textValue`. */
  label: ReactNode;
  /** O nome em texto quando o `label` não é texto: a busca e o leitor de tela usam. */
  textValue?: string | undefined;
  /** Texto de apoio sob o nome; a busca também olha para ele. */
  description?: ReactNode;
  /** Ícone antes do nome. Decorativo. */
  icon?: ReactNode;
  /**
   * Item travado: fica onde está, sem marcar nem mover (a coluna obrigatória,
   * a permissão que o plano não dá). Com texto, ele é o motivo, mostrado e
   * lido; sem texto, diga o motivo na `description`.
   */
  disabled?: boolean | string | undefined;
}

/**
 * As partes da `TransferList` que aceitam classe em `classNames`: `pane`
 * (cada uma das duas caixas), `header` (a faixa com o marcar todos, o título
 * e a contagem), `title`, `count`, `search` (a faixa da busca), `list` (a
 * caixa que rola), `item` (cada linha) e `controls` (os botões de mover).
 */
export const transferListParts = [
  "pane",
  "header",
  "title",
  "count",
  "search",
  "list",
  "item",
  "controls",
] as const;
export type TransferListPart = (typeof transferListParts)[number];

/** Os atributos `data-*` estáveis da `TransferList`. */
export const transferListStates = [
  { part: "root", attr: "data-disabled", when: "A peça inteira está bloqueada (`disabled`)." },
  { part: "root", attr: "data-readonly", when: "Só leitura (`readonly`)." },
  { part: "root", attr: "data-loading", when: "Os itens estão carregando (`loading`)." },
  {
    part: "pane",
    attr: "data-side",
    values: ["available", "chosen"],
    when: "O lado da caixa: o que dá para escolher ou o que foi escolhido.",
  },
  { part: "item", attr: "data-checked", when: "A linha está marcada para mover." },
] as const satisfies readonly StateAttribute<TransferListPart | "root">[];

export interface TransferListProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "className" | "defaultValue" | "onChange">,
    KitCommonProps {
  /** Todos os itens, na ordem em que aparecem na lista dos disponíveis. */
  items: readonly TransferListItem[];
  /** Os ids escolhidos, na ordem da lista da direita (controlado). */
  value?: readonly string[] | undefined;
  /** Os ids escolhidos de início (não controlado). Padrão: nenhum. */
  defaultValue?: readonly string[] | undefined;
  /** Recebe os ids escolhidos, na ordem nova, a cada mudança. */
  onValueChange?: ((value: string[]) => void) | undefined;
  /** O nome no formulário nativo: um campo oculto por id escolhido, na ordem. */
  name?: string | undefined;
  /**
   * Os títulos das duas listas, que são também o nome de cada uma para o
   * leitor de tela. Padrão: os do idioma ("Disponíveis" e "Escolhidos").
   */
  titles?: { available?: string | undefined; chosen?: string | undefined } | undefined;
  /** O texto de cada lista vazia. Padrão: os do idioma. */
  emptyText?: { available?: string | undefined; chosen?: string | undefined } | undefined;
  /**
   * Põe uma busca em cada lista (no nome e na descrição). O que foi marcado
   * e saiu da busca segue marcado, com o aviso de quantos estão fora dela.
   * Padrão: `false`.
   */
  searchable?: boolean | undefined;
  /**
   * A pessoa ordena os escolhidos: cada linha da direita ganha a alça da
   * `List` (arrasto, toque e teclado), e a ordem nova vai no valor. Com a
   * busca da direita preenchida, a alça some até limpar. Padrão: `false`.
   */
  reorderable?: boolean | undefined;
  /** O máximo de escolhidos; passado dele, o mover fica bloqueado com o motivo. */
  max?: number | undefined;
  /** Bloqueia a peça inteira. Padrão: `false`. */
  disabled?: boolean | undefined;
  /** Só leitura: as duas listas à vista, sem marcar nem mover. Padrão: `false`. */
  readonly?: boolean | undefined;
  /** Os itens ainda não chegaram: cada lista sem itens mostra o esqueleto. */
  loading?: boolean | undefined;
  /**
   * Classes da raiz. A altura das listas é a `--transfer-list-height` (padrão
   * `16rem`): `className="[--transfer-list-height:24rem]"`.
   */
  className?: string | undefined;
  /** Classes por parte (`transferListParts`). */
  classNames?: ClassNames<TransferListPart> | undefined;
}

const NONE: readonly string[] = [];
const NO_CHECKS: ReadonlySet<string> = new Set();

// Os itens lidos uma vez: o nome em texto, a trava e o índice por id.
function useEntries(items: readonly TransferListItem[], value: readonly string[]) {
  return useMemo(() => {
    const byId = new Map<string, TransferEntry>();
    const entries = items.map((item): TransferEntry => {
      const entry = {
        id: item.id,
        item,
        text: textOf(item.label, item.textValue, "TransferList") ?? item.id,
        locked: Boolean(item.disabled),
      };
      if (byId.has(item.id)) {
        warnOnce(
          `TransferList: dois itens com o id "${item.id}"; o id identifica o item no valor e precisa ser único.`,
        );
      }
      byId.set(item.id, entry);
      return entry;
    });
    const picked = new Set(value);
    const unknown = value.filter((id) => !byId.has(id));
    if (unknown.length > 0) {
      warnOnce(
        `TransferList: o valor traz ids que não estão em \`items\` (${unknown.join(", ")}); eles seguem no valor, mas não aparecem. Confira os \`items\` ou o valor.`,
      );
    }
    return {
      available: entries.filter((entry) => !picked.has(entry.id)),
      chosen: value.flatMap((id) => byId.get(id) ?? []),
    };
  }, [items, value]);
}

/**
 * A lista de transferência: duas listas lado a lado, o que dá para escolher e
 * o que foi escolhido, e a pessoa move itens de uma para a outra (as colunas
 * de uma tabela, as permissões de um perfil, os produtos de uma promoção). O
 * valor são os ids escolhidos, na ordem da lista da direita.
 *
 * Marca-se pela caixa de cada linha (ou pela do cabeçalho, que marca todas) e
 * move-se pelos botões do meio; Enter ou duplo clique movem uma linha direto.
 * Cada lista é uma parada de Tab, com as setas por dentro. Sem largura para
 * as duas, elas empilham (pela largura do contêiner) e os botões viram uma
 * fileira entre elas. As listas são a `List` do kit: o item entra com a
 * presença dela, e `reorderable` usa a mesma alça.
 *
 * Para escolher poucos entre poucos, use o `CheckboxField` em grupo; para
 * escolher numa lista longa sem ver os escolhidos lado a lado, o
 * `AutocompleteField` múltiplo.
 *
 * @example
 * <TransferList items={columns} defaultValue={["name", "email"]} />
 */
export function TransferList(allProps: TransferListProps) {
  const {
    items,
    value: valueProp,
    defaultValue,
    onValueChange,
    name,
    titles,
    emptyText,
    searchable = false,
    reorderable = false,
    max,
    disabled = false,
    readonly = false,
    loading = false,
    className,
    classNames,
    ...rest
  } = useKitDefaults("TransferList", allProps);
  const { messages } = useKit();
  const announce = useAnnounce();
  const [value, setValue] = useControllableState<readonly string[]>({
    value: valueProp,
    defaultValue: defaultValue ?? NONE,
    onChange: onValueChange ? (next) => onValueChange([...next]) : undefined,
    name: "TransferList.value",
  });
  const { available, chosen } = useEntries(items, value);
  const [checked, setChecked] = useState<ReadonlySet<string>>(NO_CHECKS);
  const title = {
    available: titles?.available ?? messages.transferAvailable,
    chosen: titles?.chosen ?? messages.transferChosen,
  };
  const gridRef = useRef<HTMLDivElement>(null);
  // Quem recebe o foco depois de mover, lido quando a tela nova aparece: o
  // item que mudou de lado, ou o botão de mover (o `Button` remonta ao ganhar
  // ou perder o motivo do bloqueio, e o foco cairia no `body`).
  const pendingFocus = useRef<string | null>(null);
  useEffect(() => {
    const selector = pendingFocus.current;
    if (selector === null) return;
    pendingFocus.current = null;
    gridRef.current?.querySelector<HTMLElement>(selector)?.focus();
  });

  const check = (ids: readonly string[], on: boolean) =>
    setChecked((current) => {
      const next = new Set(current);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });
  // Quantos ainda cabem do lado escolhido.
  const room = max === undefined ? Infinity : Math.max(0, max - chosen.length);
  const move = (ids: readonly string[], to: TransferSide): boolean => {
    if (ids.length === 0) return false;
    if (to === "chosen" && ids.length > room) {
      announce(messages.transferMaxReached(max ?? 0));
      return false;
    }
    const moving = new Set(ids);
    setValue(
      to === "chosen"
        ? // Entram no fim, na ordem em que estavam nos disponíveis.
          [...value, ...available.filter((entry) => moving.has(entry.id)).map((entry) => entry.id)]
        : value.filter((id) => !moving.has(id)),
    );
    check(ids, false);
    announce(messages.transferMoved(ids.length, title[to]));
    return true;
  };
  const moveOne = (to: TransferSide) => (id: string, options: { focusDestination: boolean }) => {
    const moved = move([id], to);
    if (moved && options.focusDestination) {
      pendingFocus.current = `[data-transfer-check="${CSS.escape(id)}"]`;
    }
    return moved;
  };
  // Pelo botão, o foco fica nele.
  const moveMarked = (ids: readonly string[], to: TransferSide) => {
    if (move(ids, to)) pendingFocus.current = `[data-transfer-move="${to}"]`;
  };
  // Os marcados de cada lado, fora os travados (inclui os que a busca esconde).
  const marked = (entries: readonly TransferEntry[]) =>
    entries.filter((entry) => checked.has(entry.id) && !entry.locked).map((entry) => entry.id);
  const toChosen = marked(available);
  const toAvailable = marked(chosen);
  const locked = disabled || loading;
  const chosenReason =
    toChosen.length === 0
      ? messages.transferNothingChecked(title.available)
      : toChosen.length > room
        ? messages.transferMaxReached(max ?? 0)
        : undefined;
  const availableReason =
    toAvailable.length === 0 ? messages.transferNothingChecked(title.chosen) : undefined;
  const pane = { checked, onCheck: check, searchable, disabled, readonly, loading, classNames };
  return (
    <div
      role="group"
      {...rest}
      data-slot="transfer-list"
      data-disabled={disabled || undefined}
      data-readonly={readonly || undefined}
      data-loading={loading || undefined}
      className={cn("@container w-full min-w-0 [--transfer-list-height:16rem]", className)}
    >
      <div
        ref={gridRef}
        className={cn(
          "grid min-w-0 grid-cols-1 gap-3",
          readonly
            ? "@kit-sm:grid-cols-2"
            : "@kit-sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] @kit-sm:items-stretch",
        )}
      >
        <TransferPane
          {...pane}
          side="available"
          title={title.available}
          entries={available}
          onMoveOne={moveOne("chosen")}
          emptyText={emptyText?.available ?? messages.transferEmptyAvailable}
        />
        {!readonly && (
          <div
            data-slot="transfer-list-controls"
            className={cn(
              "flex items-center justify-center gap-2 @kit-sm:flex-col",
              classNames?.controls,
            )}
          >
            <Button
              size="icon"
              variant="outlined"
              aria-label={messages.transferMoveTo(title.chosen)}
              disabled={locked || (chosenReason ?? false)}
              data-transfer-move="chosen"
              onClick={() => moveMarked(toChosen, "chosen")}
            >
              {/* Empilhadas, a seta aponta para baixo; lado a lado, para o fim da linha. */}
              <KitIcon
                name="next"
                className="rotate-90 @kit-sm:rotate-0 @kit-sm:rtl:-scale-x-100"
              />
            </Button>
            <Button
              size="icon"
              variant="outlined"
              aria-label={messages.transferMoveTo(title.available)}
              disabled={locked || (availableReason ?? false)}
              data-transfer-move="available"
              onClick={() => moveMarked(toAvailable, "available")}
            >
              <KitIcon
                name="prev"
                className="rotate-90 @kit-sm:rotate-0 @kit-sm:rtl:-scale-x-100"
              />
            </Button>
          </div>
        )}
        <TransferPane
          {...pane}
          side="chosen"
          title={title.chosen}
          entries={chosen}
          onMoveOne={moveOne("available")}
          onReorder={
            reorderable
              ? // O id do valor que não está em `items` não aparece na lista: fica no fim.
                (ids) => setValue([...ids, ...value.filter((id) => !ids.includes(id))])
              : undefined
          }
          emptyText={emptyText?.chosen ?? messages.transferEmptyChosen}
        />
      </div>
      {name !== undefined &&
        value.map((id) => (
          <input key={id} type="hidden" name={name} value={id} disabled={disabled} />
        ))}
    </div>
  );
}
