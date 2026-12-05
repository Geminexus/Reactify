import {
  cloneElement,
  useEffect,
  useRef,
  type ComponentProps,
  type ReactElement,
  type Ref,
  type RefCallback,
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
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import type { KitRounded } from "../../../foundations/vocabulary";
import { visibleActions, type ActionConfig } from "./action-config";
import { ActionMenuItems } from "./action-menu-items";

// A forma da ação mora em `action-config.ts` (sem ciclo com os itens); a API
// pública segue saindo daqui com os mesmos nomes.
export { actionIcon, disabledReason, visibleActions, type ActionConfig } from "./action-config";

/**
 * As partes internas do menu, para `classNames`: `popup` (a caixa do menu
 * aberto), `item` (cada item), `icon` (a casa do ícone do item), `reason` (o
 * motivo de uma ação desabilitada) e `separator` (o fio antes das
 * destrutivas). A raiz, o botão de reticências, é o `className`.
 */
export const actionMenuParts = ["popup", "item", "icon", "reason", "separator"] as const;
export type ActionMenuPart = (typeof actionMenuParts)[number];

/**
 * Sem `trigger`, as props nativas do botão (`id`, `data-*`, `aria-*`,
 * handlers) e as de estilo (`variant`, `color`, `disabled` com motivo) vão ao
 * botão de reticências; com `trigger`, ao elemento dado. Props de botão-link
 * (`href`, `target`, `render`) e de estado do `Button` (`loading`, `success`)
 * ficam de fora: o ativador só abre o menu.
 */
export interface ActionMenuProps
  extends
    Omit<ComponentProps<"button">, "children" | "onClick" | "className" | "color" | "disabled">,
    Pick<ButtonProps, "variant" | "color" | "disabled"> {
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
   * Nome acessível do ativador. No botão de reticências, sem ele, vale o
   * `moreActions` das mensagens. Com `trigger`, vira o `aria-label` do
   * elemento, sem passar por cima de um `aria-label` que ele já tenha: use-o
   * no `trigger` só de ícone.
   */
  label?: string;
  /** Raio do botão de reticências no lugar do raio do papel do botão (dentro de um quadro, o raio aninhado). */
  rounded?: KitRounded;
}

/** Liga vários refs ao mesmo elemento. */
function composeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  };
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
  const { actions, trigger, label, rounded, className, classNames, ref, ...nativeProps } =
    useKitDefaults("ActionMenu", allProps);
  const { messages, icons } = useKit();
  const triggerRef = useRef<HTMLElement | null>(null);

  // O ativador livre precisa de nome: sem `aria-label`, `aria-labelledby` nem
  // texto, o leitor de tela anuncia só "botão, menu".
  useEffect(() => {
    const element = triggerRef.current;
    if (!trigger || !element) return;
    const named =
      element.getAttribute("aria-label") ||
      element.getAttribute("aria-labelledby") ||
      element.textContent?.trim();
    if (!named) {
      warnOnce(
        "ActionMenu: o `trigger` não tem nome acessível. Passe `label`, um `aria-label` no elemento ou um texto visível.",
      );
    }
  });

  if (visibleActions(actions).length === 0) return null;

  let activator: ReactElement;
  if (trigger) {
    // `mergeProps` encadeia os handlers e soma as classes; nos demais valores,
    // vence o próprio elemento (o `label` não passa por cima do `aria-label`
    // dele).
    const { ref: ownRef, ...ownProps } = trigger.props as ComponentProps<"button">;
    const merged = mergeProps<"button">(
      label ? { "aria-label": label } : {},
      nativeProps as ComponentProps<"button">,
      className ? { className } : {},
      ownProps,
    );
    activator = cloneElement(trigger, {
      ...merged,
      ref: composeRefs<HTMLElement>(
        triggerRef,
        ref as Ref<HTMLElement> | undefined,
        ownRef as Ref<HTMLElement> | undefined,
      ),
    } as ComponentProps<"button">);
  } else {
    activator = (
      <Button
        variant="text"
        color="neutral"
        {...nativeProps}
        ref={ref}
        size="icon"
        rounded={rounded}
        className={className}
        aria-label={label ?? nativeProps["aria-label"] ?? messages.moreActions}
      >
        {icons.more}
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={activator} />
      <DropdownMenuContent
        align="end"
        className={cn("w-auto max-w-80 min-w-52", classNames?.popup)}
      >
        <ActionMenuItems actions={actions} classNames={classNames} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
