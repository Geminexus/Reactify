import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";

import type { HeadingLevel } from "../../../foundations/vocabulary";
import { hasContent, renderSlot, type ClassNames, type Slots } from "../../../lib/customization";
import { headingRender } from "../../../lib/heading";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import {
  Popover as PopoverRoot,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../../../primitives/popover";
import { useTooltipDelay } from "../tooltip/tooltip-group";

/** O que o conteúdo em função recebe para agir no popover. */
export interface PopoverControls {
  /** Fecha o popover (o Aplicar de um filtro, a escolha de uma cor). */
  close: () => void;
}

/**
 * O que o `slots.header` recebe: o `title` e a `description` dados e as peças
 * do kit prontas, para reaproveitar uma delas no desenho próprio.
 */
export interface PopoverHeaderSlot {
  title: ReactNode;
  description: ReactNode;
  /**
   * O título do kit (o elemento do `headingLevel`, que dá nome ao painel);
   * nada sem `title`. Chame-o no próprio slot, não num componente filho: o
   * kit sabe que o título foi desenhado (e que ele dá o nome) na hora da
   * chamada. Slot que não o desenha passa o nome pelo `label` (sem ele,
   * avisa em dev).
   */
  renderTitle: () => ReactNode;
  /** A descrição do kit, ligada como descrição acessível; nada sem `description`. */
  renderDescription: () => ReactNode;
}

export interface PopoverOwnProps {
  /** O botão que abre o popover. */
  trigger: ReactElement;
  /** Título e nome acessível do painel. Sem título, não há cabeçalho: passe `label`. */
  title?: ReactNode;
  /**
   * Nome acessível do painel quando não há `title` (uma paleta de cores, um
   * seletor). Sem `title` nem `label`, avisa em desenvolvimento.
   */
  label?: string;
  /** Frase de apoio sob o título. */
  description?: ReactNode;
  /** Nível do título (`h1`…`h6`), para seguir a hierarquia da página. Sem ele, `h2`. */
  headingLevel?: HeadingLevel;
  /**
   * Conteúdo do painel, abaixo do cabeçalho. Em função, recebe `{ close }`:
   * `{({ close }) => <Button onClick={close}>Aplicar</Button>}`.
   */
  children?: ReactNode | ((controls: PopoverControls) => ReactNode);
  /** Lado do botão em que o painel abre (troca sozinho sem espaço). Padrão: `bottom`. */
  side?: "top" | "right" | "bottom" | "left";
  /** Alinhamento do painel no lado escolhido. Padrão: `start`. */
  align?: "start" | "center" | "end";
  /** Distância, em px, entre o botão e o painel. Padrão: a do primitivo (4). */
  offset?: number;
  /** Controlado. Sem `open`, o popover guarda o próprio estado. */
  open?: boolean;
  /** Estado inicial sem `open`. Padrão: `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (botão, Esc, clique fora, `close()`). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Abre também ao passar o mouse no botão, com o atraso do `Tooltip` (a
   * chave `Tooltip.delay` dos padrões, ou 300 ms). O clique continua
   * abrindo, e no toque só ele vale. Padrão: `false`.
   */
  openOnHover?: boolean;
  /**
   * Classes extras no painel (o popup); vencem as do kit no merge. A largura
   * vai aqui: `w-96` troca o `w-72` padrão.
   */
  className?: string;
  /**
   * Classes por parte (`popoverParts`): `header`, `title` e `description`.
   * A parte que não aparece (a descrição sem texto) não recebe classe.
   */
  classNames?: ClassNames<PopoverPart>;
  /**
   * Conteúdo das partes. `header`: o conteúdo do cabeçalho inteiro (um ícone
   * ao lado do título, um link "Limpar" no canto). Recebe o `title`, a
   * `description`, as peças do kit (`renderTitle`, `renderDescription`) e o
   * padrão (`renderDefault`, os dois juntos). O kit mantém a faixa do
   * cabeçalho e a parte `header` do `classNames`; o slot desenha o cabeçalho
   * mesmo sem `title` (passe `label` para o nome), e `null` o tira. Aceita
   * padrão pelo `KitDefaults` (chave `Popover`).
   *
   * @example
   * slots={{ header: (_, renderDefault) => <div className="flex justify-between">{renderDefault()}<ClearButton /></div> }}
   */
  slots?: Slots<{ header: PopoverHeaderSlot }>;
}

/**
 * As props do `Popover`: as próprias e as nativas de `div`, que vão ao painel
 * (a raiz, em portal), com a `ref`.
 */
export interface PopoverProps
  extends Omit<ComponentPropsWithRef<"div">, keyof PopoverOwnProps | "children">, PopoverOwnProps {}

/** As partes do Popover que aceitam classe em `classNames`. */
export const popoverParts = ["header", "title", "description"] as const;
export type PopoverPart = (typeof popoverParts)[number];

/**
 * Painel flutuante ancorado a um botão, com título opcional. Guarda o próprio
 * estado: o `trigger` abre, e o conteúdo em função fecha (`{ close }`).
 *
 * Partes (`popoverParts`): `header` (o cabeçalho), `title` e `description`.
 * O painel, e a largura dele, seguem no `className` (`w-96` troca o `w-72`
 * do kit); as props nativas (`id`, `aria-*`, eventos) e a `ref` também vão
 * nele. Na chave `Popover` do `KitProvider.defaults` e do `KitDefaults`,
 * `offset` vale como padrão e `className` e `classNames` somam às da
 * instância.
 *
 * @example
 * <Popover trigger={<Button>Filtrar</Button>} title="Filtrar pedidos">…</Popover>
 */
export function Popover(allProps: PopoverProps) {
  const {
    trigger,
    title,
    label,
    description,
    headingLevel,
    children,
    side = "bottom",
    align = "start",
    offset,
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    openOnHover = false,
    className,
    classNames,
    slots,
    ...rootProps
  } = useKitDefaults("Popover", allProps);
  const delay = useTooltipDelay();
  const [open, setOpen] = useControllableState({
    value: givenOpen,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "Popover.open",
  });
  const hasTitle = hasContent(title);
  const controls: PopoverControls = { close: () => setOpen(false) };
  const body = typeof children === "function" ? children(controls) : children;
  const hasDescription = hasContent(description);
  // Se o título do kit foi desenhado (pelo padrão ou pelo `renderTitle` do
  // slot): é ele que dá o nome ao painel; sem ele, o nome vem do `label`.
  let titleDrawn = false;
  const headerVars: PopoverHeaderSlot = {
    title,
    description,
    renderTitle: () => {
      if (!hasTitle) return null;
      titleDrawn = true;
      return (
        <PopoverTitle
          render={headingRender(headingLevel)}
          className={cn("text-ui", classNames?.title)}
        >
          {title}
        </PopoverTitle>
      );
    },
    renderDescription: () =>
      hasDescription && (
        <PopoverDescription render={<div />} className={cn("text-meta", classNames?.description)}>
          {description}
        </PopoverDescription>
      ),
  };
  // O slot desenha o cabeçalho mesmo sem título; o nó `null` o tira.
  const headerSlot = slots?.header;
  const header =
    headerSlot !== undefined || hasTitle || hasDescription
      ? renderSlot(headerSlot, headerVars, () =>
          hasTitle || hasDescription ? (
            <>
              {headerVars.renderTitle()}
              {headerVars.renderDescription()}
            </>
          ) : null,
        )
      : null;
  if (!titleDrawn && !label) {
    warnOnce(
      hasTitle
        ? "Popover: o `slots.header` não desenhou o título do kit, e o painel ficou sem nome acessível. Chame `renderTitle()` (ou `renderDefault()`) no slot, ou passe `label`."
        : "Popover: sem `title` nem `label`, o painel fica sem nome acessível. Passe `label` (o nome lido pelo leitor de tela) quando não houver título.",
    );
  }
  return (
    <PopoverRoot open={open} onOpenChange={(next) => setOpen(next)}>
      <PopoverTrigger render={trigger} openOnHover={openOnHover} delay={delay} />
      <PopoverContent
        {...rootProps}
        // A raiz do Popover (o primitivo marcaria `popover-content`).
        data-slot="popover"
        side={side}
        align={align}
        sideOffset={offset}
        // Sem o título do kit desenhado, o nome vem do `label`; o
        // `aria-label` do app vale nos dois casos.
        aria-label={titleDrawn ? rootProps["aria-label"] : (label ?? rootProps["aria-label"])}
        className={cn("max-w-[calc(100vw-2rem)]", className)}
      >
        {hasContent(header) && (
          <PopoverHeader className={classNames?.header}>{header}</PopoverHeader>
        )}
        {body}
      </PopoverContent>
    </PopoverRoot>
  );
}
