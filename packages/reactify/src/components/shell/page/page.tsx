import {
  useCallback,
  useLayoutEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import { PageHeader, hasPageHeader } from "./page-header";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import type { ActionBarProps } from "../../actions/action-bar/action-bar";
import type { AlertProps } from "../../feedback/alert/alert";
import { LazyAlert } from "../../feedback/alert/lazy-alert";
import { SaveBar, type SaveBarProps } from "../../feedback/save-bar/save-bar";
import { useSaveBarPlacement } from "../../feedback/save-bar/save-bar-placement";
import { Tabs, type TabsProps } from "../../navigation/tabs/tabs";
import { gutterClass } from "../../../lib/page-gutter";
import { Container, type ContainerWidth } from "../row/row";
import type { HeadingLevel } from "../../../foundations/vocabulary";
import { cn } from "../../../lib/utils";
import {
  hasContent,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnRenamedProp } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { observeResize } from "../../../lib/resize-store";

/** O fio sob o cabeçalho `plain` da Page: `line` ou `none` (como o `divider` da `List`). */
export type PageDivider = "none" | "line";

/** Um aviso fixo no topo da página; `id` é a chave estável na lista. */
export type PageAlert = AlertProps & { id: string };

/**
 * O que a Page repassa à `SaveBar`: as props dela, sem as nativas do `div`
 * (fora `className`).
 */
export type PageSaveBarProps = Omit<SaveBarProps, keyof ComponentProps<"div">> &
  Pick<SaveBarProps, "className">;

/**
 * As partes da Page, para `classNames`: `header` (o `<header>`), `breadcrumbs`,
 * `back` (o link de voltar), `eyebrow` (a linha acima do título),
 * `icon`, `title`, `meta`, `description`, `actions`, `alerts`, `tabs` e
 * `content`.
 */
export const pageParts = [
  "header",
  "breadcrumbs",
  "back",
  "eyebrow",
  "icon",
  "title",
  "meta",
  "description",
  "actions",
  "alerts",
  "tabs",
  "content",
] as const;
export type PagePart = (typeof pageParts)[number];

/** Os atributos `data-*` estáveis da Page (`StateAttribute`). */
export const pageStates = [
  {
    part: "root",
    attr: "data-width",
    values: ["full", "contained", "narrow"],
    when: "A largura do conteúdo (`width`).",
  },
  {
    part: "header",
    attr: "data-header-variant",
    values: ["plain", "surface"],
    when: "A aparência do cabeçalho (`headerVariant`).",
  },
  {
    part: "header",
    attr: "data-stuck",
    when: "Com `stickyHeader`, o cabeçalho está preso no topo agora (o conteúdo rolou por baixo dele).",
  },
] as const satisfies readonly StateAttribute<PagePart>[];

/**
 * As subpeças do kit que a Page desenha, para o `slotProps`. Somam às do kit e
 * vencem os padrões da `ActionBar`.
 */
export interface PageSlotProps {
  /**
   * A barra de ações do cabeçalho (`actions` e `primaryAction`): `variant`,
   * `overflowBelow`, `className`, `classNames`, `itemProps` e `slotProps`.
   */
  actionBar: Pick<
    ActionBarProps,
    "variant" | "overflowBelow" | "className" | "classNames" | "itemProps" | "slotProps"
  >;
}

/** O que o slot `header` recebe: as partes do cabeçalho e o padrão. */
export interface PageHeaderSlotVars {
  /** O cabeçalho padrão do kit, para envolver ou reaproveitar. */
  renderDefault: () => ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** A linha de identificação (`meta`): o código e o carimbo. */
  meta?: ReactNode;
  /** O ícone da placa ao lado do título (`icon`). */
  icon?: ReactNode;
  /**
   * A trilha que vai dentro do cabeçalho (`breadcrumbsPlacement="bottom"`).
   * Com `top`, a trilha fica acima do cabeçalho, fora do slot, e aqui vem
   * `undefined`.
   */
  breadcrumbs?: ReactNode;
  /** As ações já resolvidas (a barra do kit ou o `slots.actions`); `null` sem ações. */
  renderActions: () => ReactNode;
  /** Se o cabeçalho está preso no topo agora (com `stickyHeader`). */
  stuck: boolean;
}

export interface PageProps
  extends Omit<ComponentProps<"div">, "title" | "children">, KitCommonProps {
  /**
   * Trilha até a página (o `Breadcrumbs` do kit): acima do cabeçalho ou, com
   * `breadcrumbsPlacement="bottom"`, dentro dele.
   */
  breadcrumbs?: ReactNode;
  /**
   * Nome da página ou do recurso aberto; título longo quebra em vez de
   * estourar. Sem título (nem descrição, meta, ícone, ações e trilha embaixo),
   * a página não tem cabeçalho.
   */
  title?: ReactNode;
  /**
   * Linha curta acima do título: a categoria ou o tipo do que está aberto
   * ("Pedido", "Configurações", "Relatório mensal"). Dá contexto sem virar
   * trilha; para o caminho inteiro, use `breadcrumbs`.
   *
   * @example
   * <Page eyebrow="Pedido" title="PED-1042" />
   */
  eyebrow?: ReactNode;
  /**
   * O voltar da página de detalhe: um link acima do título para a lista de
   * onde a pessoa veio. Um texto é o destino (o rótulo é "Voltar", das
   * mensagens); o objeto dá o rótulo próprio, que diz para onde volta. É
   * navegação de verdade (o `linkRenderer` do `KitProvider`): abre em nova
   * aba e o leitor de tela o anuncia como link. No celular, substitui bem a
   * trilha, que ocupa a linha inteira.
   *
   * @example
   * <Page back={{ href: "/pedidos", label: "Pedidos" }} title="PED-1042" />
   */
  back?: string | { href: string; label?: ReactNode };
  /**
   * Onde ficam as ações: ao lado do título ou abaixo da descrição, à direita.
   * Ao lado do título (a partir de `sm`), a barra não recolhe pela largura
   * (`overflowBelow: false`, que o `slotProps.actionBar` troca): a caixa dela
   * mede o conteúdo. Esse `false` vem na instância da barra e vence o
   * `KitDefaults.ActionBar.overflowBelow`; para mudá-lo, use o
   * `slotProps.actionBar` (ou `KitDefaults.Page.slotProps`). No celular, ela
   * ocupa a linha e recolhe como sempre.
   */
  actionsPlacement?: "title" | "below";
  /** Onde fica a trilha: acima do cabeçalho ou dentro dele, depois de um separador. */
  breadcrumbsPlacement?: "top" | "bottom";
  /** Aparência do cabeçalho: solto com um fio, ou numa superfície de cartão. */
  headerVariant?: "plain" | "surface";
  /**
   * O fio sob o cabeçalho `plain`: `line` (padrão) ou `none`, quando o espaço
   * já separa o cabeçalho do conteúdo. O `surface` tem a borda do cartão e não
   * lê esta prop. Aceita padrão pelo `KitDefaults` (chave `Page`).
   *
   * @example
   * <KitDefaults value={{ Page: { divider: "none" } }}>…</KitDefaults>
   */
  divider?: PageDivider;
  /** @deprecated use `headerVariant`. */
  header?: "plain" | "surface";
  /**
   * Largura do conteúdo: toda, até `max-w-6xl` ou até `max-w-3xl`, centrado.
   * O limite vale para o conteúdo; as calhas da Page (`--page-gutter`: 16px, 32px a partir de `md`) ficam
   * fora dele: a Page inteira fica até 64px mais larga que o limite no desktop.
   */
  width?: ContainerWidth;
  /**
   * Cabeçalho preso ao topo do contêiner que rola (o `main` do `AppShell`).
   * No `headerVariant="plain"`, o fundo preso sangra até as calhas (`--page-gutter`, as mesmas
   * da `Page`): um `className` que mude o `px` muda também
   * o `classNames.header`) e tem respiro no topo. Com a `saveBar` em
   * `placement="top"`, a barra fica por cima do cabeçalho.
   */
  stickyHeader?: boolean;
  /** Classes por parte (`pageParts`); somam às do kit. */
  classNames?: ClassNames<PagePart>;
  /**
   * Conteúdo das partes: `title` e `description` recebem o texto e o padrão
   * (`renderDefault`); `actions` recebe `renderActions`. `header` troca o
   * conteúdo do cabeçalho inteiro (`PageHeaderSlotVars`) e o kit mantém o
   * `<header>` em volta: preso com `stickyHeader`, a altura em
   * `--page-header-height`, o lugar da `saveBar`, a sangria até as calhas e
   * a aparência do `headerVariant` (troque-a por `classNames.header`). Vale
   * mesmo sem `title`: um nó ou uma função montam o cabeçalho (a função que
   * devolve `null` deixa o `<header>` vazio, com o fio); `null` ou `false`
   * não montam nada. Os slots `title`, `description` e `actions` seguem
   * valendo dentro do `renderDefault`.
   *
   * @example
   * slots={{ header: ({ title, renderActions, stuck }) => (
   *   <div className="flex items-center gap-3">
   *     <h1 className={stuck ? "text-ui" : "text-heading"}>{title}</h1>
   *     {renderActions()}
   *   </div>
   * ) }}
   */
  slots?: Slots<{
    title: { title: ReactNode };
    description: { description: ReactNode };
    actions: { renderActions: () => ReactNode };
    header: PageHeaderSlotVars;
  }>;
  /**
   * Props das subpeças do kit (`PageSlotProps`): `actionBar`, a barra de
   * ações do cabeçalho. Aceita padrão pelo `KitDefaults` (chave `Page`); a
   * instância vence.
   *
   * @example
   * <Page title="Pedidos" actions={actions} slotProps={{ actionBar: { overflowBelow: false } }} />
   */
  slotProps?: SlotProps<PageSlotProps>;
  /**
   * Linha de identificação ao lado do título: o código curto do registro
   * ("Nº 4F2A9C", em mono tabular) e o carimbo de estado. A tela monta; o kit
   * só reserva o lugar.
   */
  meta?: ReactNode;
  /** Uma frase sobre a página, sob o título; quebra linha, sem corte. */
  description?: ReactNode;
  /**
   * Nível do título (`h1`…`h6`). Sem ele, `h1`; passe outro quando a página
   * vive dentro de um painel ou de um detalhe, abaixo de outro título. O `h1`
   * usa o papel `display` (o cartaz da tela, acima do `h2` das seções; o
   * tamanho sai do token `--text-display`); os outros níveis, o `heading`.
   */
  headingLevel?: HeadingLevel;
  /** Ícone numa placa à esquerda do título. Decorativo. */
  icon?: ReactNode;
  /** Ações da página, na `ActionBar` do cabeçalho. */
  actions?: ReadonlyArray<ActionConfig>;
  /** A ação principal da página, sempre à vista no fim da barra. */
  primaryAction?: ActionConfig;
  /** Abas abaixo do cabeçalho (mesma config do `Tabs` do kit). */
  tabs?: TabsProps;
  /** Avisos da página (props do `Alert` com `id`), entre o cabeçalho e as abas. */
  alerts?: ReadonlyArray<PageAlert>;
  /**
   * Ocupa a altura toda do contêiner e entrega ao conteúdo o espaço que sobra
   * (conversa, editor, canvas). Sem ele, a página rola com o documento.
   */
  fill?: boolean;
  /**
   * Barra de salvar (`SaveBar`) no pé da página, ou no topo com
   * `placement: "top"`: aparece com `dirty` e oferece Salvar (`onSave`) e
   * Descartar (`onDiscard`). O `onSave` que devolve uma `Promise` mostra
   * "salvando" até ela terminar; com um `FormBuilder`, use
   * `onSave: () => formRef.current?.submit()`. Aceita as props da `SaveBar`,
   * menos as nativas do `div` (fora `className`).
   */
  saveBar?: PageSaveBarProps;
  /** Conteúdo da página, abaixo do cabeçalho, dos avisos e das abas. */
  children?: ReactNode;
}

/** Variável com a altura do cabeçalho preso; o `SplitLayout` a soma ao offset padrão. */
const HEADER_HEIGHT_VAR = "--page-header-height";

/**
 * Altura do cabeçalho preso da página (`0` sem `stickyHeader`). Mede ao montar
 * e quando o cabeçalho muda de tamanho (título que quebra, abas, largura).
 */
function useStickyHeaderHeight(root: HTMLElement | null, enabled: boolean): number {
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const header = enabled
      ? root?.querySelector<HTMLElement>(
          ":scope > [data-slot='page-container'] > [data-slot='page-header']",
        )
      : null;
    if (!header) {
      setHeight(0);
      return;
    }
    const measure = () => setHeight(header.offsetHeight);
    measure();
    return observeResize(header, measure);
  }, [root, enabled]);
  return height;
}

/**
 * Estrutura de uma página: cabeçalho (ícone, título, descrição e ações),
 * avisos, abas e conteúdo. Com `saveBar`, a `SaveBar` aparece em pílula presa
 * ao pé (ou ao topo) só enquanto houver alteração pendente.
 */
export function Page(allProps: PageProps) {
  const {
    breadcrumbs,
    eyebrow,
    back,
    title,
    meta,
    description,
    headingLevel,
    icon,
    actions,
    primaryAction,
    actionsPlacement = "title",
    breadcrumbsPlacement = "top",
    headerVariant: headerVariantProp,
    header: _legacyHeader,
    divider = "line",
    width = "full",
    stickyHeader = false,
    tabs,
    alerts,
    fill = false,
    saveBar,
    className,
    classNames,
    slots,
    slotProps,
    children,
    style,
    ref: forwardedRef,
    ...rest
  } = useKitDefaults("Page", allProps);
  // `header` é o nome antigo de `headerVariant`: segue valendo, com aviso em dev.
  // A instância (nova ou antiga) vence os padrões, que já vieram mesclados.
  if (allProps.header !== undefined) warnRenamedProp("Page", "header", "headerVariant");
  const instanceVariant = allProps.headerVariant ?? allProps.header;
  const headerVariant = instanceVariant ?? headerVariantProp ?? "plain";
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      setRootElement(node);
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  const headerHeight = useStickyHeaderHeight(rootElement, stickyHeader);
  const saveBarPlacement = useSaveBarPlacement(saveBar?.placement);
  const headerProps = {
    breadcrumbs,
    eyebrow,
    back,
    title,
    meta,
    description,
    headingLevel,
    icon,
    actions,
    primaryAction,
    actionsPlacement,
    breadcrumbsPlacement,
    headerVariant,
    divider,
    stickyHeader,
    classNames,
    slots,
    slotProps,
  };

  return (
    <div
      {...rest}
      data-slot="page"
      data-width={width}
      ref={setRoot}
      style={{ ...style, [HEADER_HEIGHT_VAR]: `${headerHeight}px` } as CSSProperties}
      className={cn(
        gutterClass,
        "w-full min-w-0 py-5 md:py-7",
        fill && "h-full min-h-0",
        className,
      )}
    >
      {/* Moldura interna: o `Container` com a largura (interno, sem parte). */}
      <Container
        data-slot="page-container"
        width={width}
        gutters={false}
        className={cn("flex flex-col gap-5", fill && "h-full min-h-0")}
      >
        {saveBar && saveBarPlacement === "top" && (
          // Com o cabeçalho preso, os dois grudam no topo: a barra fica por cima.
          <SaveBar
            {...saveBar}
            placement={saveBarPlacement}
            className={cn(stickyHeader && "z-20", saveBar.className)}
          />
        )}
        {breadcrumbsPlacement === "top" && hasContent(breadcrumbs) && (
          <div data-slot="page-breadcrumbs" className={classNames?.breadcrumbs}>
            {breadcrumbs}
          </div>
        )}
        {hasPageHeader(headerProps) && <PageHeader {...headerProps} />}

        {/* O `Alert` chega sob demanda (`LazyAlert`): só a página com avisos paga o
            peso dele (a lib `motion`, do arrasto para dispensar). */}
        {alerts && alerts.length > 0 && (
          <div data-slot="page-alerts" className={cn("flex flex-col gap-2", classNames?.alerts)}>
            {alerts.map(({ id, ...alert }) => (
              <LazyAlert key={id} {...alert} />
            ))}
          </div>
        )}

        {tabs && (
          <div data-slot="page-tabs" className={classNames?.tabs}>
            <Tabs {...tabs} />
          </div>
        )}

        <div
          data-slot="page-content"
          className={cn("min-w-0", fill && "flex min-h-0 flex-1 flex-col", classNames?.content)}
        >
          {children}
        </div>

        {saveBar && saveBarPlacement !== "top" && (
          <SaveBar {...saveBar} placement={saveBarPlacement} />
        )}
      </Container>
    </div>
  );
}
