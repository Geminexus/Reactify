import {
  cloneElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type Ref,
} from "react";
import { mergeProps } from "@base-ui/react/merge-props";

import { Button, type ButtonProps } from "../button/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { useKit } from "../../../lib/kit-provider";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import type { KitRounded } from "../../../foundations/vocabulary";
import { visibleActions, type ActionConfig, type ActionItemPropsFn } from "./action-config";
import { ActionMenuItems } from "./action-menu-items";

// A forma da ação mora em `action-config.ts` (sem ciclo com os itens); a API
// pública segue saindo daqui com os mesmos nomes.
export {
  actionIcon,
  disabledReason,
  visibleActions,
  type ActionConfig,
  type ActionDialog,
  type ActionItemPropsFn,
  type ActionItemState,
  type ActionOverflow,
  type ActionPriority,
} from "./action-config";
import { ActionDialogContext, useActionDialogScope } from "./action-dialog";
import { useActionDialog } from "./use-action-dialog";

/**
 * As partes internas do menu, para `classNames`: `popup` (a caixa do menu
 * aberto), `item` (cada item), `icon` (a casa do ícone do item), `reason` (o
 * motivo de uma ação desabilitada) e `separator` (o fio antes das
 * destrutivas). A raiz, o botão de reticências, é o `className`.
 */
export const actionMenuParts = ["popup", "item", "icon", "reason", "separator"] as const;
export type ActionMenuPart = (typeof actionMenuParts)[number];

/**
 * Os atributos `data-*` estáveis do menu (`StateAttribute`), no item. O
 * `data-highlighted` (o item em foco) vem do Base UI.
 */
export const actionMenuStates = [
  {
    part: "item",
    attr: "data-variant",
    values: ["default", "destructive"],
    when: "`destructive`: a ação apaga ou interrompe (`destructive`); `default`: as demais.",
  },
  {
    part: "item",
    attr: "data-disabled",
    when: "A ação não roda: `disabled` (com ou sem motivo) ou `loading`.",
  },
] as const satisfies readonly StateAttribute<ActionMenuPart>[];

/** As subpeças do kit que o menu desenha, para o `slotProps`. */
export interface ActionMenuSlotProps {
  /**
   * A caixa do menu aberto: lado (`side`, padrão `bottom`) e alinhamento
   * (`align`, padrão `end`) em relação ao ativador. Classes vão em
   * `classNames.popup`.
   */
  popup: Pick<ComponentProps<typeof DropdownMenuContent>, "side" | "align">;
}

/**
 * As props nativas do botão (`id`, `data-*`, `aria-*`, handlers) vão ao
 * botão de reticências ou, com `trigger`, ao elemento dado. As de estilo
 * (`variant`, `color`, `disabled` com motivo) valem só no botão de
 * reticências: com `trigger`, ficam de fora e avisam em dev (estilize e
 * desabilite o próprio elemento). Props de botão-link
 * (`href`, `target`, `render`) e de estado do `Button` (`loading`, `success`)
 * ficam de fora: o ativador só abre o menu.
 */
export interface ActionMenuProps
  extends
    Omit<ComponentProps<"button">, "children" | "onClick" | "className" | "color" | "disabled">,
    Pick<ButtonProps, "variant" | "color" | "disabled">,
    KitCommonProps {
  /**
   * Elemento que abre o menu no lugar do botão de reticências ("Exportar ▾"):
   * vira o ativador, com o papel e o estado de menu. Deve renderizar um
   * `<button>` (um `Button` do kit, um `<button>` cru) e repassar props e ref.
   * Os handlers dele e os do `ActionMenu` rodam os dois, e as classes somam.
   * Padrão: o botão de reticências.
   */
  trigger?: ReactElement;
  /** Classes extras no ativador (o botão de reticências ou o `trigger`); vencem as do kit no merge. */
  className?: string;
  /** Classes por parte (`actionMenuParts`); somam às do kit e às dos padrões. */
  classNames?: ClassNames<ActionMenuPart>;
  /**
   * Ações do menu, na ordem: `id`, `label`, `icon?`, `onSelect` (ou `href`),
   * `show?` (`false` tira a ação), `disabled?` (texto vira o motivo, abaixo
   * do rótulo), `destructive?`, `loading?` e `confirm?` (pergunta antes de rodar).
   */
  actions: ReadonlyArray<ActionConfig>;
  /**
   * Props do elemento de cada item (`ActionItemPropsFn`): eventos, `data-*`,
   * `aria-*`, `className` e `style`. O kit vence no estado do item; classes
   * somam; o clique do kit (o `onSelect`, a confirmação) roda antes do seu.
   *
   * @example
   * itemProps={(action) => ({ "data-testid": `acao-${action.id}` })}
   */
  itemProps?: ActionItemPropsFn;
  /**
   * Props das subpeças do kit (`ActionMenuSlotProps`): `popup`, o lado e o
   * alinhamento da caixa. Aceita padrão pelo `KitDefaults` (chave
   * `ActionMenu`); a instância vence.
   *
   * @example
   * <ActionMenu actions={actions} slotProps={{ popup: { align: "start" } }} />
   */
  slotProps?: SlotProps<ActionMenuSlotProps>;
  /** Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. */
  open?: boolean;
  /** Começa aberto (não controlado). Padrão: `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (o ativador, um item escolhido, Esc, clique fora). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Nome acessível do ativador; vence o `aria-label` passado ao `ActionMenu`.
   * No botão de reticências, sem ele, vale o `moreActions` das mensagens. Com
   * `trigger`, vira o `aria-label` só quando o elemento não tem nome próprio
   * (texto visível, `alt`, `title`, `aria-label` ou `aria-labelledby`): use-o
   * no `trigger` só de ícone. Num `trigger` com nome, o `label` fica de fora
   * e avisa em dev.
   */
  label?: string;
  /** Raio do botão de reticências no lugar do raio do papel do botão (dentro de um quadro, o raio aninhado). */
  rounded?: KitRounded;
}

/**
 * Se o elemento tem nome sem precisar de `aria-label`: `aria-labelledby`,
 * `title`, texto ou o `alt` de uma imagem dentro dele.
 */
function elementHasOwnName(element: HTMLElement): boolean {
  if (element.getAttribute("aria-labelledby") || element.getAttribute("title")) return true;
  if (element.textContent?.trim()) return true;
  return Array.from(element.querySelectorAll("img[alt]")).some((image) =>
    image.getAttribute("alt")?.trim(),
  );
}

/**
 * Menu de ações atrás do botão de reticências, ou de um ativador livre
 * (`trigger`). As destrutivas vão para o fim, separadas das demais. Sem ação
 * visível, não desenha nada.
 *
 * @example
 * <ActionMenu actions={[{ id: "duplicate", label: "Duplicar", onSelect: duplicate }]} />
 *
 * `rounded` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `ActionMenu`, ou a `global`); `className` e `classNames` também.
 */
export function ActionMenu(allProps: ActionMenuProps) {
  const {
    actions,
    itemProps,
    slotProps,
    open,
    defaultOpen,
    onOpenChange,
    trigger,
    label,
    rounded,
    className,
    classNames,
    ref,
    "aria-label": ariaLabel,
    variant,
    color,
    disabled,
    ...nativeProps
  } = useKitDefaults("ActionMenu", allProps);
  const { messages, icons } = useKit();
  // O diálogo de uma ação (`dialog`) fica aqui, ao lado do ativador, que segue
  // montado quando o menu fecha. Dentro de uma barra, vale o host dela.
  const outerDialog = useActionDialogScope();
  const [ownDialog, dialogElement] = useActionDialog(actions);
  // O host de fora só vale se as ações com diálogo forem dele (o menu "Mais
  // ações" da barra); um menu solto dentro de outra peça usa o próprio.
  const dialogScope =
    outerDialog &&
    actions.every((action) => action.dialog === undefined || outerDialog.owns(action.id))
      ? outerDialog
      : ownDialog;
  // O nome que o app dá ao ativador: o `label` vence o `aria-label`, nos dois
  // ramos.
  const appName = label ?? ariaLabel;
  const { ref: ownRef, ...ownProps } = (trigger?.props ?? {}) as ComponentProps<"button">;
  const ownAriaLabel = ownProps["aria-label"];

  // Se o `trigger` já tem nome próprio (texto visível, `alt`, `title`,
  // `aria-labelledby`), lido no DOM depois de montar. Até lá, `undefined`.
  const [hasOwnName, setHasOwnName] = useState<boolean | undefined>(undefined);
  const triggerRef = useRef<HTMLElement | null>(null);
  const composedRef = useCallback(
    (node: HTMLElement | null) => {
      triggerRef.current = node;
      for (const target of [ref, ownRef] as Array<Ref<HTMLElement> | undefined>) {
        if (typeof target === "function") target(node);
        else if (target) target.current = node;
      }
    },
    [ref, ownRef],
  );

  useEffect(() => {
    const element = triggerRef.current;
    if (!trigger || !element) return;
    const named = Boolean(ownAriaLabel) || elementHasOwnName(element);
    setHasOwnName(named);
    if (named && appName) {
      // O nome visível vale como nome acessível (WCAG 2.5.3): o `label` não
      // passa por cima dele.
      warnOnce(
        "ActionMenu: o `trigger` já tem nome (texto, `alt`, `title` ou `aria-label`); o `label` fica de fora. Tire o `label`, ou use um `trigger` só de ícone.",
      );
    }
    if (!named && !appName) {
      // Sem nome, o leitor de tela anuncia só "botão, menu".
      warnOnce(
        "ActionMenu: o `trigger` não tem nome acessível. Passe `label`, um `aria-label` no elemento ou um texto visível.",
      );
    }
    // O `trigger` é um elemento novo a cada render do app: a leitura refaz
    // sempre que o conteúdo dele pode ter mudado.
  }, [trigger, ownAriaLabel, appName]);

  // Só o que o app passou nesta instância avisa: um padrão do `KitDefaults`
  // vale para as reticências e fica mudo com `trigger`.
  const styleWithTrigger =
    Boolean(trigger) &&
    (allProps.variant !== undefined ||
      allProps.color !== undefined ||
      allProps.disabled !== undefined);
  useEffect(() => {
    if (!styleWithTrigger) return;
    // No elemento dado, viram atributos soltos (`disabled="motivo"` perderia a dica).
    warnOnce(
      "ActionMenu: `variant`, `color` e `disabled` valem só no botão de reticências; com `trigger`, ficam de fora. Passe-os ao próprio elemento do `trigger`.",
    );
  }, [styleWithTrigger]);

  // Sem ações à vista, o diálogo aberto fica montado até sair, animando.
  if (visibleActions(actions).length === 0) return dialogElement;

  let activator: ReactElement;
  if (trigger) {
    // `mergeProps` encadeia os handlers e soma as classes; nos demais valores,
    // vence o próprio elemento. O nome do app só entra quando o elemento não
    // tem nome próprio.
    const merged = mergeProps<"button">(
      nativeProps as ComponentProps<"button">,
      className ? { className } : {},
      ownProps,
      hasOwnName === false && !ownAriaLabel && appName ? { "aria-label": appName } : {},
    );
    activator = cloneElement(trigger, { ...merged, ref: composedRef } as ComponentProps<"button">);
  } else {
    activator = (
      <Button
        {...nativeProps}
        variant={variant ?? "text"}
        color={color ?? "neutral"}
        disabled={disabled}
        ref={ref}
        size="icon"
        rounded={rounded}
        className={className}
        aria-label={appName ?? messages.moreActions}
      >
        {icons.more}
      </Button>
    );
  }

  // O diálogo fica fora do provider: um menu dentro do conteúdo dele usa o próprio host.
  return (
    <>
      <ActionDialogContext.Provider value={dialogScope}>
        <DropdownMenu open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
          {/* O `data-slot` do primitivo não sai da peça: o botão de reticências
              segue `button`, e o gatilho do app leva o prefixo do menu. */}
          <DropdownMenuTrigger
            data-slot={trigger ? "action-menu-trigger" : "button"}
            render={activator}
          />
          <DropdownMenuContent
            {...mergeSlotProps<ActionMenuSlotProps["popup"]>({ align: "end" }, slotProps?.popup)}
            data-slot="action-menu-popup"
            className={cn("w-auto max-w-80 min-w-52", classNames?.popup)}
          >
            <ActionMenuItems
              slot="action-menu"
              actions={actions}
              classNames={classNames}
              itemProps={itemProps}
            />
          </DropdownMenuContent>
        </DropdownMenu>
      </ActionDialogContext.Provider>
      {dialogElement}
    </>
  );
}
