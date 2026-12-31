import type { ComponentProps, ComponentPropsWithRef, MouseEventHandler, ReactNode } from "react";

import type { KitColor, KitRounded, KitVariant } from "../../../foundations/vocabulary";
import {
  mergeSlotProps,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { textOf } from "../../../lib/item-text";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import type { ActionConfig } from "../action-menu/action-config";
import { ActionMenu, type ActionMenuSlotProps } from "../action-menu/action-menu";
import { Button, type ButtonProps } from "../button/button";
import { buttonGroupClass } from "../button-group/button-group-classes";

/**
 * As partes do `SplitButton` que aceitam classe em `classNames`: `primary` (o
 * botão da ação principal) e `toggle` (a seta que abre o menu). A raiz é o
 * `className`.
 */
export const splitButtonParts = ["primary", "toggle"] as const;
export type SplitButtonPart = (typeof splitButtonParts)[number];

/** Os atributos `data-*` estáveis do `SplitButton`. */
export const splitButtonStates = [
  { part: "root", attr: "data-loading", when: "A ação principal está em andamento (`loading`)." },
  { part: "root", attr: "data-disabled", when: "O conjunto está bloqueado (`disabled`)." },
  { part: "root", attr: "data-block", when: "O conjunto ocupa a largura toda (`block`)." },
] as const satisfies readonly StateAttribute<SplitButtonPart | "root">[];

/** O que o botão principal aceita além do que o `SplitButton` já repassa. */
export type SplitButtonPrimaryProps = Pick<
  ComponentProps<"button">,
  "type" | "form" | "name" | "value" | "id" | "aria-describedby"
> & {
  /** Ícone depois do rótulo. */
  appendIcon?: ReactNode;
  /** Como o `loading` aparece (`spinner` ou `border`). */
  loadingVariant?: "spinner" | "border";
  /** O sucesso à vista (ver o `success` do `Button`). */
  success?: boolean;
  successLabel?: string;
  onSuccessEnd?: () => void;
  className?: string;
};

/** As subpeças do kit que o `SplitButton` desenha, para o `slotProps`. */
export interface SplitButtonSlotProps {
  /**
   * O botão da ação principal: o que o `Button` aceita e o `SplitButton` não
   * repete (`type`, `form`, `name`, `appendIcon`, `success`, `feedback`).
   */
  primary: SplitButtonPrimaryProps;
  /** A caixa do menu aberto: `side` e `align` em relação à seta (padrão embaixo, alinhada ao fim). */
  popup: ActionMenuSlotProps["popup"];
}

export interface SplitButtonProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "className" | "color" | "onClick">,
    KitCommonProps {
  /** O rótulo da ação principal. */
  children: ReactNode;
  /** A ação principal. */
  onClick?: MouseEventHandler<HTMLElement> | undefined;
  /** A ação principal leva a outra página: o botão vira link, pelo `linkRenderer`. */
  href?: string | undefined;
  /**
   * As outras ações, no menu da seta: `id`, `label`, `icon?`, `onSelect` (ou
   * `href`), `disabled?` (texto vira o motivo), `destructive?`, `loading?` e
   * `confirm?`. Sem nenhuma à vista, a seta some e sobra o botão.
   */
  actions: ReadonlyArray<ActionConfig>;
  /**
   * O nome acessível da seta. Sem ele, sai do rótulo ("Mais opções de
   * Salvar"); com rótulo que não é texto, passe este.
   */
  menuLabel?: string | undefined;
  /** O estilo dos dois botões (vocabulário do kit). Padrão: o do `Button`. */
  variant?: KitVariant | undefined;
  /** O papel dos dois botões: um tom do kit ou uma cor livre. Padrão: o do `Button`. */
  color?: KitColor | undefined;
  /** O tamanho dos dois botões. Padrão: `"md"`. */
  size?: "sm" | "md" | "lg" | "xl" | undefined;
  /** O raio das pontas do conjunto, no lugar do raio do papel do botão. */
  rounded?: KitRounded | undefined;
  /** Ícone antes do rótulo da ação principal. */
  prependIcon?: ReactNode;
  /**
   * A ação principal em andamento: o botão mostra o indicador sem mudar de
   * largura, e a seta fica bloqueada até terminar.
   */
  loading?: boolean | undefined;
  /**
   * Bloqueia o conjunto. Texto não vazio é o motivo: abre numa dica no botão
   * principal (mouse, foco e toque) e vira a descrição acessível dele.
   */
  disabled?: boolean | string | undefined;
  /** Ocupa a largura toda do contêiner: o botão principal cresce e a seta fica na largura dela. */
  block?: boolean | undefined;
  /** Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. */
  open?: boolean | undefined;
  /** Começa aberto (não controlado). Padrão: `false`. */
  defaultOpen?: boolean | undefined;
  /** Pedido de abrir ou fechar o menu (a seta, um item escolhido, Esc, clique fora). */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Classes da raiz; vencem as do kit no merge. */
  className?: string | undefined;
  /** Classes por parte (`splitButtonParts`). */
  classNames?: ClassNames<SplitButtonPart> | undefined;
  /** Props das subpeças do kit (`SplitButtonSlotProps`): `primary` e `popup`. */
  slotProps?: SlotProps<SplitButtonSlotProps> | undefined;
}

/**
 * A ação principal e, colada nela, a seta que abre o menu das variações
 * ("Salvar" com "Salvar e novo" e "Salvar como rascunho"). São duas paradas
 * de Tab: o botão e a seta, que tem nome próprio e diz que abre um menu. As
 * ações do menu são `ActionConfig`: confirmam antes de rodar quando há
 * `confirm` e ficam em andamento sozinhas quando o `onSelect` devolve uma
 * promessa.
 *
 * Para um menu só, sem ação principal, use o `ActionMenu` com `trigger`; para
 * ações vizinhas de mesmo peso, o `ButtonGroup`.
 *
 * @example
 * <SplitButton onClick={save} actions={[{ id: "novo", label: "Salvar e novo", onSelect: saveAndNew }]}>
 *   Salvar
 * </SplitButton>
 */
export function SplitButton(props: SplitButtonProps) {
  const {
    children,
    onClick,
    href,
    actions,
    menuLabel,
    variant,
    color,
    size = "md",
    rounded,
    prependIcon,
    loading = false,
    disabled = false,
    block = false,
    open,
    defaultOpen,
    onOpenChange,
    className,
    classNames,
    slotProps,
    ...rest
  } = useKitDefaults("SplitButton", props);
  const { messages } = useKit();
  const blocked = Boolean(disabled);
  const text = textOf(children, undefined, menuLabel === undefined ? "SplitButton" : undefined);
  const toggleLabel =
    menuLabel ?? (text === undefined ? messages.moreActions : messages.moreOptionsOf(text));
  // O estilo dado vale nos dois; sem ele, cada `Button` fica com o padrão dele.
  const look = { variant, color, rounded, size };
  // Montadas de uma vez: o `Button` é uma união (botão ou link), e o `href`
  // decide o lado dela.
  const primaryProps = {
    ...mergeSlotProps<SplitButtonPrimaryProps>(
      { className: cn(block && "min-w-0 flex-1", classNames?.primary) },
      slotProps?.primary,
    ),
    ...look,
    ...(href === undefined ? {} : { href }),
    onClick,
    prependIcon,
    loading,
    disabled,
  } as ButtonProps;
  return (
    <div
      {...rest}
      data-slot="split-button"
      data-loading={loading || undefined}
      data-disabled={blocked || undefined}
      data-block={block || undefined}
      className={cn(buttonGroupClass("horizontal", false), block && "flex w-full", className)}
    >
      <Button {...primaryProps}>{children}</Button>
      <ActionMenu
        actions={actions}
        label={toggleLabel}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        slotProps={{ popup: { align: "end", ...slotProps?.popup } }}
        trigger={
          <Button
            {...look}
            // Bloqueada enquanto a principal corre: uma ação por vez.
            disabled={blocked || loading}
            // A seta é estreita: o respiro lateral cede, a altura é a do botão ao lado.
            className={cn("group/split-toggle px-2", classNames?.toggle)}
          >
            {/* A seta vira com o menu aberto: entra na duração base, volta na rápida. */}
            <KitIcon
              name="dropdown"
              className="transition-transform duration-(--duration-fast) ease-(--ease-exit) group-aria-expanded/split-toggle:rotate-180 group-aria-expanded/split-toggle:duration-(--duration-base) group-aria-expanded/split-toggle:ease-(--ease-enter) motion-reduce:transition-none"
            />
          </Button>
        }
      />
    </div>
  );
}
