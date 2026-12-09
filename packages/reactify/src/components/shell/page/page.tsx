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
import { Alert, type AlertProps } from "../../feedback/alert/alert";
import { SaveBar, useSaveBarPlacement, type SaveBarProps } from "../../feedback/save-bar/save-bar";
import { Tabs, type TabsProps } from "../../navigation/tabs/tabs";
import { gutterClass } from "../../../lib/page-gutter";
import { Container, type ContainerWidth } from "../row/row";
import { cn } from "../../../lib/utils";
import { hasContent, type ClassNames, type Slots } from "../../../lib/customization";
import { warnRenamedProp } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { observeResize } from "../../../lib/resize-store";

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
 * `icon`, `title`, `meta`, `description`, `actions`, `alerts`, `tabs` e
 * `content`.
 */
export const pageParts = [
  "header",
  "breadcrumbs",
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
  /** Onde ficam as ações: ao lado do título ou abaixo da descrição, à direita. */
  actionsPlacement?: "title" | "below";
  /** Onde fica a trilha: acima do cabeçalho ou dentro dele, depois de um separador. */
  breadcrumbsPlacement?: "top" | "bottom";
  /** Aparência do cabeçalho: solto com um fio, ou numa superfície de cartão. */
  headerVariant?: "plain" | "surface";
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
   * (`renderDefault`); `actions` recebe `renderActions`.
   */
  slots?: Slots<{
    title: { title: ReactNode };
    description: { description: ReactNode };
    actions: { renderActions: () => ReactNode };
  }>;
  /**
   * Linha de identificação ao lado do título: o código curto do registro
   * ("Nº 4F2A9C", em mono tabular) e o carimbo de estado. A tela monta; o kit
   * só reserva o lugar.
   */
  meta?: ReactNode;
  /** Uma frase sobre a página, sob o título; quebra linha, sem corte. */
  description?: ReactNode;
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
          ":scope > [data-slot='container'] > [data-slot='page-header']",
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
    title,
    meta,
    description,
    icon,
    actions,
    primaryAction,
    actionsPlacement = "title",
    breadcrumbsPlacement = "top",
    headerVariant: headerVariantProp,
    header: _legacyHeader,
    width = "full",
    stickyHeader = false,
    tabs,
    alerts,
    fill = false,
    saveBar,
    className,
    classNames,
    slots,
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
    title,
    meta,
    description,
    icon,
    actions,
    primaryAction,
    actionsPlacement,
    breadcrumbsPlacement,
    headerVariant,
    stickyHeader,
    classNames,
    slots,
  };

  return (
    <div
      data-slot="page"
      data-width={width}
      {...rest}
      ref={setRoot}
      style={{ ...style, [HEADER_HEIGHT_VAR]: `${headerHeight}px` } as CSSProperties}
      className={cn(
        gutterClass,
        "w-full min-w-0 py-5 md:py-7",
        fill && "h-full min-h-0",
        className,
      )}
    >
      <Container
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
          <div className={classNames?.breadcrumbs}>{breadcrumbs}</div>
        )}
        {hasPageHeader(headerProps) && <PageHeader {...headerProps} />}

        {alerts && alerts.length > 0 && (
          <div className={cn("flex flex-col gap-2", classNames?.alerts)}>
            {alerts.map(({ id, ...alert }) => (
              <Alert key={id} {...alert} />
            ))}
          </div>
        )}

        {tabs && (
          <div className={classNames?.tabs}>
            <Tabs {...tabs} />
          </div>
        )}

        <div className={cn("min-w-0", fill && "flex min-h-0 flex-1 flex-col", classNames?.content)}>
          {children}
        </div>

        {saveBar && saveBarPlacement !== "top" && (
          <SaveBar {...saveBar} placement={saveBarPlacement} />
        )}
      </Container>
    </div>
  );
}
