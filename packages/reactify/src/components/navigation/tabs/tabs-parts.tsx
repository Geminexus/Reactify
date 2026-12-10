import {
  useId,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import { disabledReasonText } from "../../../lib/disabled-reason";
import { IconSlot } from "../../../lib/icon-slot";
import { mergeItemProps } from "../../../lib/item-props";
import { textOf } from "../../../lib/item-text";
import { mergeSlotProps, renderSlot } from "../../../lib/customization";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { TabsTrigger } from "../../../primitives/tabs";
import { Button } from "../../actions/button/button";
import {
  ReasonTooltip,
  reasonItemClass,
  reasonItemProps,
  type ReasonTooltipProps,
} from "../../actions/button/button-parts";
import type { TabConfig, TabsProps, TabsSlotProps } from "./tabs";

// Peças internas das Tabs (a aba, o rótulo e o botão de rolar); não saem pela raiz.

/**
 * O nome acessível próprio da aba, quando o conteúdo não o dá certo: com
 * contagem, o texto do rótulo e o número ("Itens, 12"); com `label` em nó, o
 * `textValue`. `undefined` deixa o nome sair do conteúdo.
 */
export function tabName(
  tab: TabConfig,
  count: string | undefined,
  withCount: (label: string, count: string) => string,
) {
  if (count !== undefined) {
    const text = textOf(tab.label, tab.textValue, "Tabs");
    return text === undefined ? undefined : withCount(text, count);
  }
  return textOf(tab.label, undefined, undefined) === undefined ? tab.textValue : undefined;
}

// Os atributos do estado da aba, que o `itemProps` do app não sobrescreve.
const OWNED_TAB_ATTRS = [
  "aria-selected",
  "aria-controls",
  "data-active",
  "data-orientation",
] as const;

interface TabTriggerProps {
  tab: TabConfig;
  active: boolean;
  grow: boolean;
  slots: TabsProps["slots"];
  itemProps: TabsProps["itemProps"];
  tooltipProps: Partial<ReasonTooltipProps> | undefined;
  className: string | undefined;
  countClassName: string | undefined;
}

/**
 * Uma aba: o gatilho do Base UI (ou o link do app, com `href`), o nome
 * acessível e, com motivo, a dica e a descrição "Indisponível: <motivo>".
 */
export function TabTrigger({
  tab,
  active,
  grow,
  slots,
  itemProps,
  tooltipProps,
  className,
  countClassName,
}: TabTriggerProps) {
  const { messages, linkRenderer: renderLink } = useKit();
  const { formatCount } = useFormat();
  const reasonId = useId();
  const reason = disabledReasonText(tab.disabled);
  const count = tab.count === undefined ? undefined : formatCount(tab.count);
  // Aba desabilitada com `href` volta ao botão: não navega.
  const link = tab.disabled ? undefined : tab.href;
  const { onClick: appClick, ...own } = mergeItemProps(
    {
      // Com contagem, o nome diz os dois com pausa ("Itens, 12"): o texto
      // colado do rótulo e do número sairia "Itens12".
      "aria-label": tabName(tab, count, messages.tabWithCount),
      ...reasonItemProps(reason, reasonId),
      "data-slot": "tabs-tab",
      className: cn(
        "h-(--density-item-height) px-3 text-ui",
        grow ? "flex-1" : "flex-none",
        reason !== undefined && reasonItemClass(active),
        className,
      ),
    },
    itemProps?.(tab, { active, disabled: Boolean(tab.disabled) }),
    OWNED_TAB_ATTRS,
  );
  const trigger = (
    <TabsTrigger
      value={tab.value}
      // Com motivo, a aba fica fora do `disabled` nativo para seguir focável
      // pelas setas; a escolha é recusada no `onValueChange` da raiz.
      disabled={tab.disabled === true}
      // Com `href`, o gatilho é o link do app (`linkRenderer`), que mantém o
      // `role="tab"` e os ouvintes do Base UI. O link não é botão nativo: o
      // Base UI cuida do Espaço e não acusa erro.
      nativeButton={!link}
      render={
        link || appClick
          ? (baseProps) => {
              // O `onClick` do app roda depois do do Base UI (a escolha da aba):
              // passado ao gatilho, ele rodaria antes e veria o valor antigo.
              const triggerProps = appClick
                ? {
                    ...baseProps,
                    onClick: (event: MouseEvent<HTMLElement>) => {
                      (baseProps.onClick as ((e: MouseEvent<HTMLElement>) => void) | undefined)?.(
                        event,
                      );
                      appClick(event);
                    },
                  }
                : baseProps;
              // As props do Base UI (ref, role, ouvintes, `aria-*`) são as de
              // um elemento HTML; o cast duplo só ajusta o tipo, que o Base UI
              // declara como `HTMLProps` genérico, ao `LinkRenderProps` (sem
              // `ref`).
              return link ? (
                renderLink(link, triggerProps.children, triggerProps as unknown as LinkRenderProps)
              ) : (
                <button {...(triggerProps as ButtonHTMLAttributes<HTMLButtonElement>)} />
              );
            }
          : undefined
      }
      {...own}
    >
      {renderSlot(slots?.tab, { tab, active }, () => (
        <TabLabel tab={tab} count={count} countClassName={countClassName} />
      ))}
    </TabsTrigger>
  );
  if (reason === undefined) return trigger;
  return (
    <>
      <ReasonTooltip reason={reason} tooltipProps={tooltipProps}>
        {trigger}
      </ReasonTooltip>
      {/* `aria-hidden`: a lista só tem abas; a descrição é lida pelo
          `aria-describedby` da aba, que alcança o elemento escondido. */}
      <span id={reasonId} aria-hidden className="sr-only">
        {messages.unavailableReason(reason)}
      </span>
    </>
  );
}

/** O conteúdo padrão da aba: ícone, rótulo e contagem já formatada. */
function TabLabel({
  tab,
  count,
  countClassName,
}: {
  tab: TabConfig;
  count: string | undefined;
  countClassName?: string;
}) {
  return (
    <>
      {tab.icon && <IconSlot>{tab.icon}</IconSlot>}
      {tab.label}
      {/* O espaço não aparece (some entre itens flex), mas separa as
          palavras do texto visível: sem ele o texto seria "Itens12",
          fora do nome acessível, e quem aciona por voz não acha a aba. */}
      {count !== undefined && " "}
      {count !== undefined && (
        <span
          data-slot="tabs-count"
          className={cn("text-count text-muted-foreground", countClassName)}
        >
          {count}
        </span>
      )}
    </>
  );
}

/**
 * Botão de rolar de uma ponta. Fica fora da ordem do Tab: no teclado, as setas
 * já percorrem as abas e a ativa entra na vista; e o botão some ao chegar à
 * ponta, o que derrubaria o foco.
 */
export function ScrollButton({
  label,
  className,
  slotProps,
  onClick,
  children,
}: {
  label: string;
  className?: string;
  slotProps?: Partial<TabsSlotProps["scrollButton"]>;
  onClick: () => void;
  children: ReactNode;
}) {
  const look = mergeSlotProps<TabsSlotProps["scrollButton"]>(
    {
      variant: "text",
      color: "neutral",
      // O ícone espelha em RTL: "anteriores" aponta para o início da leitura.
      className: cn("shrink-0 rtl:[&_svg]:rotate-180", className),
    },
    slotProps,
  );
  return (
    <Button {...look} size="icon" aria-label={label} tabIndex={-1} onClick={onClick}>
      {children}
    </Button>
  );
}
