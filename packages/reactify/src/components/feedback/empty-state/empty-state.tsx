import type { ComponentPropsWithRef, ReactNode } from "react";

import type { ActionButtonSlotProps, IdlessAction } from "../../actions/action-bar/action-button";
import type { ClassNames, SlotProps, StateAttribute } from "../../../lib/customization";
import type { KitCommonProps } from "../../../lib/kit-defaults";
import type { HeadingLevel } from "../../../foundations/vocabulary";
import { EmptyStateView } from "./empty-state-view";

/** A ação do vazio é uma `ActionConfig`; o `id` não serve (só há uma ação). */
export type EmptyAction = IdlessAction;

/**
 * A moldura do vazio. `solid`: fio de 1px. `dashed`: tracejada (lê como área
 * de soltar). `none`: sem fio.
 */
export type EmptyFrame = "none" | "solid" | "dashed";

/**
 * A forma do vazio. `block`: o quadro centralizado, com título em destaque.
 * `inline`: uma linha discreta (texto apagado, sem quadro nem destaque),
 * para a seção vazia dentro de uma tela (uma aba sem itens).
 */
export type EmptyLayout = "block" | "inline";

/** As partes do EmptyState que aceitam classe em `classNames`. */
export const emptyStateParts = ["icon", "title", "description", "action", "content"] as const;
export type EmptyStatePart = (typeof emptyStateParts)[number];

/** Os `data-*` de estado do EmptyState. */
export const emptyStateStates = [
  {
    part: "root",
    attr: "data-frame",
    values: ["none", "solid", "dashed"],
    when: "A moldura em vigor: a prop, o padrão ou a do contexto (sem moldura dentro de um `Card`).",
  },
  {
    part: "root",
    attr: "data-layout",
    values: ["block", "inline"],
    when: "A forma do vazio (`layout`).",
  },
] as const satisfies readonly StateAttribute<EmptyStatePart>[];

/** As subpeças do kit que o EmptyState desenha, para o `slotProps`. */
export interface EmptyStateSlotProps {
  /** O botão da ação (e o "Tentar de novo" do erro do `QueryState`). */
  action: ActionButtonSlotProps;
}

/**
 * As props do EmptyState. As nativas de `div` (`id`, `role`, `data-*`,
 * eventos, `ref`) vão à raiz.
 */
export interface EmptyStateProps
  extends Omit<ComponentPropsWithRef<"div">, "title" | "children">, KitCommonProps {
  /** Ícone ou ilustração acima do título. Decorativo. */
  icon?: ReactNode;
  /** O que falta ("Nenhum pedido hoje"). `null` não desenha o título. */
  title: ReactNode;
  /** Por quê e o que fazer. Vai num `div`: aceita bloco (lista, link). */
  description?: ReactNode;
  /** A ação que resolve (uma `ActionConfig` sem `id`): botão, ou link com `href`. */
  action?: EmptyAction;
  /**
   * A forma (`EmptyLayout`): `block` (padrão), o quadro centralizado; `inline`,
   * uma linha apagada no lugar da lista, com o título e a descrição em
   * sequência, o ícone pequeno antes e a ação como link de texto. No
   * `inline`, a moldura e o `headingLevel` não valem.
   *
   * @example
   * <EmptyState layout="inline" title="Nenhuma música neste álbum." />
   */
  layout?: EmptyLayout | undefined;
  /**
   * Moldura (`EmptyFrame`). Padrão: `none` dentro de um `Card` (quadro dentro
   * de quadro não), `solid` fora; `dashed` só quando pedida (área de soltar).
   */
  frame?: EmptyFrame;
  /**
   * Nível do título (`h1`…`h6`), para ele entrar na navegação por títulos; a
   * página 404 do app usa `1`. Sem ele, o título é um `div`.
   */
  headingLevel?: HeadingLevel;
  /** Classes por parte (`emptyStateParts`); `content` é a faixa da ação e do conteúdo extra. */
  classNames?: ClassNames<EmptyStatePart>;
  /**
   * Props das subpeças (`EmptyStateSlotProps`), somadas às do kit: o botão da
   * ação (`action`: `variant`, `color`, `rounded`, `className`, `classNames`).
   * Numa instância ou em todas, pela chave `EmptyState` do `KitDefaults`.
   *
   * @example
   * <EmptyState title="Nenhum pedido" action={novo} slotProps={{ action: { variant: "tonal" } }} />
   */
  slotProps?: SlotProps<EmptyStateSlotProps>;
  /** Conteúdo extra abaixo da ação (um link de ajuda, um segundo botão). */
  children?: ReactNode;
}

/**
 * Estado vazio fora de uma busca: o que falta, por quê e a ação que resolve.
 * É o mesmo desenho do vazio e do erro do `QueryState`, da `List` e da
 * `DataTable`; a chave `EmptyState` do `KitDefaults` vale para todos.
 *
 * @example
 * <EmptyState title="Nenhum pedido hoje" />
 *
 * @example
 * <EmptyState
 *   icon={<InboxIcon aria-hidden />}
 *   title="Nenhum pedido hoje"
 *   description="Os pedidos aparecem aqui assim que entram."
 *   action={{ label: "Novo pedido", icon: <PlusIcon aria-hidden />, href: "/pedidos/novo" }}
 *   headingLevel={2}
 * />
 *
 * A raiz é contêiner: o recuo segue a largura do próprio vazio (`@kit-sm`),
 * não a da tela. Sem papel próprio: o vazio não interrompe o leitor de tela. Quem desenha um
 * erro passa `role="alert"`. A moldura em vigor sai em `data-frame`
 * (`emptyStateStates`).
 */
export function EmptyState(props: EmptyStateProps) {
  return <EmptyStateView {...props} rootSlot="empty-state" />;
}
