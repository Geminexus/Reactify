import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import { ActionButton, type IdlessAction } from "../../actions/action-bar/action-button";
import { Button } from "../../actions/button/button";
import { EASING, MOTION } from "../../../foundations/motion";
import { surfaceProps, type KitColor } from "../../../foundations/vocabulary";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useHydrated } from "../../../lib/use-hydrated";
import { cn } from "../../../lib/utils";

/**
 * Superfície da faixa (vocabulário do kit, sem tinta de hover: a faixa não é
 * clicável). `flat` (padrão): fundo sólido do tom, para o anúncio no topo da
 * página. `tonal`: fundo suave do tom com um fio embaixo, para o aviso de
 * sistema dentro do app.
 */
export type BannerVariant = "flat" | "tonal";

/** As partes da Banner que aceitam classe em `classNames`. */
export const bannerParts = ["content", "icon", "text", "action", "close"] as const;
export type BannerPart = (typeof bannerParts)[number];

/** Os `data-*` de estado da Banner, para estilo por CSS. */
export const bannerStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["flat", "tonal"],
    when: "A superfície em vigor (`variant`).",
  },
  {
    part: "root",
    attr: "data-align",
    values: ["center", "start"],
    when: "O alinhamento do conteúdo (`align`).",
  },
  { part: "root", attr: "data-sticky", when: "A faixa fica presa no topo ao rolar (`sticky`)." },
  { part: "root", attr: "data-urgent", when: "A faixa é anunciada na hora (`urgent`)." },
  {
    part: "root",
    attr: "data-closing",
    when: "A faixa foi fechada e ainda recolhe (a saída animada); some em seguida.",
  },
] as const satisfies readonly StateAttribute<BannerPart>[];

/** O que cada slot da Banner recebe (`slots`). */
export interface BannerSlotMap {
  /**
   * O X inteiro (com `closable`): `close` pede fechar como o X do kit (grava o
   * `storageKey` e chama o `onOpenChange`), e `label` é o nome acessível dele.
   */
  close: { close: () => void; label: string };
}

/** O que o conteúdo em função recebe para agir na faixa. */
export interface BannerApi {
  /** Fecha a faixa como o X (grava o `storageKey` e chama o `onOpenChange`). */
  close: () => void;
}

/**
 * As props da Banner. As nativas de `div` (`id`, `data-*`, `aria-*`, eventos,
 * `ref`) chegam à raiz.
 */
export interface BannerProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className">, KitCommonProps {
  /**
   * O texto do anúncio, com links se preciso (o link de dentro herda a cor da
   * faixa, sublinhado). Em função, recebe `close`, e o conteúdo fecha a faixa
   * sem estado no app.
   *
   * @example
   * <Banner>Lançamos a versão 2. <a href="/novidades">Veja o que mudou</a></Banner>
   */
  children?: ReactNode | ((api: BannerApi) => ReactNode);
  /**
   * Cor da faixa: um tom do kit ou uma cor CSS livre. Padrão: `primary`. Com
   * cor livre, o contraste AA do texto fica com quem passa a cor.
   */
  color?: KitColor;
  /** Superfície. Padrão: `flat`. */
  variant?: BannerVariant;
  /** Ícone antes do texto (elemento de qualquer biblioteca); decorativo. */
  prependIcon?: ReactNode;
  /**
   * A ação da faixa, depois do texto: um botão pequeno na cor da faixa. Com
   * `href`, é um link do router; com `onSelect` assíncrono, fica em andamento
   * sozinho.
   *
   * @example
   * <Banner action={{ label: "Renovar plano", href: "/plano" }}>O plano vence em 3 dias.</Banner>
   */
  action?: IdlessAction;
  /** Alinhamento do conteúdo na faixa. Padrão: `center`. */
  align?: "center" | "start";
  /**
   * Prende a faixa no topo da área que rola e soma a área segura do topo do
   * aparelho. Dentro do `banner` do `AppShell` não precisa: a região da barra
   * já fica presa.
   */
  sticky?: boolean;
  /**
   * Anuncia a faixa na hora ao leitor de tela (`role="alert"`), para o que
   * interrompe: sem conexão, sistema fora do ar. Padrão: `true` com
   * `color="danger"`; nos outros casos, a faixa é anunciada com calma
   * (`role="status"`).
   */
  urgent?: boolean;
  /** Mostra o X, que fecha a faixa. */
  closable?: boolean;
  /** Faixa visível (controlado). */
  open?: boolean;
  /** Estado inicial do modo não controlado. Padrão: `true`. */
  defaultOpen?: boolean;
  /** Chamado quando o X ou o `close` do conteúdo pedem fechar (`false`). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Lembra que a pessoa fechou a faixa: a chave é gravada no `localStorage` e
   * a faixa não volta nas visitas seguintes (troque a chave a cada anúncio
   * novo). Só no modo não controlado. Em página renderizada no servidor, a
   * faixa já fechada aparece até o navegador assumir a página; para não
   * aparecer, controle o `open` a partir de um cookie.
   *
   * @example
   * <Banner closable storageKey="anuncio-versao-2">Lançamos a versão 2.</Banner>
   */
  storageKey?: string;
  /** Nome acessível do X. Padrão: o `dismissAlert` das mensagens do kit. */
  dismissLabel?: string;
  /** Classes extras na raiz da faixa. */
  className?: string;
  /**
   * Classes por parte (`bannerParts`): `content` (a linha de dentro, onde
   * cabe uma largura máxima), `icon`, `text`, `action` e `close` (o X).
   */
  classNames?: ClassNames<BannerPart>;
  /** Conteúdo das partes, com o padrão em `renderDefault`: `close` (o X inteiro). */
  slots?: Slots<BannerSlotMap>;
}

function readDismissed(key: string | undefined): boolean {
  if (!key) return false;
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function writeDismissed(key: string | undefined): void {
  if (!key) return;
  try {
    window.localStorage.setItem(key, "1");
  } catch {
    // Sem `localStorage` (modo privado, cota): a faixa só não é lembrada.
  }
}

// O aberto da faixa: controlado ou não, e lembrado em `storageKey`. No
// navegador que já assumiu a página, o lembrado vale desde o primeiro
// desenho; na hidratação, vale o do servidor e a faixa fechada sai antes da
// pintura seguinte.
function useBannerOpen({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  storageKey,
}: Pick<BannerProps, "open" | "defaultOpen" | "onOpenChange" | "storageKey">) {
  const hydrated = useHydrated();
  const remembers = openProp === undefined && storageKey !== undefined;
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen && !(remembers && hydrated && readDismissed(storageKey)),
    onChange: onOpenChange,
    name: "Banner.open",
  });
  useLayoutEffect(() => {
    if (remembers && readDismissed(storageKey)) setOpen(false);
    // Só quando a chave muda: depois, quem manda é a pessoa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);
  const close = () => {
    writeDismissed(storageKey);
    setOpen(false);
  };
  return { open, close };
}

/**
 * A saída da faixa: fechada, ela recolhe a altura e some na duração rápida,
 * com a curva de saída, e só então sai da árvore: o que vem abaixo sobe sem
 * salto. Com movimento reduzido (duração zero), ou sem a API de animação, a
 * troca é direta. Reabrir no meio cancela a saída.
 */
function useBannerExit(open: boolean) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const closing = mounted && !open;
  useLayoutEffect(() => {
    if (!closing) return;
    const node = surfaceRef.current;
    const duration = node && typeof node.animate === "function" ? MOTION.fast : 0;
    if (!node || duration === 0) {
      setMounted(false);
      return;
    }
    let current = true;
    const animation = node.animate(
      [
        { height: `${node.offsetHeight}px`, opacity: 1 },
        { height: "0px", opacity: 0 },
      ],
      { duration, easing: `cubic-bezier(${EASING.exit.join(", ")})`, fill: "forwards" },
    );
    animation.finished.then(
      () => {
        if (current) setMounted(false);
      },
      // Cancelada (a faixa reabriu): nada a fazer.
      () => {},
    );
    return () => {
      current = false;
      animation.cancel();
    };
  }, [closing]);
  return { mounted, closing, surfaceRef };
}

// O link de dentro herda a cor da faixa: o sublinhado é o que o distingue.
const inlineLinks =
  "[&_a:not([data-slot])]:rounded-sm [&_a:not([data-slot])]:font-semibold [&_a:not([data-slot])]:underline [&_a:not([data-slot])]:underline-offset-4 [&_a:not([data-slot]):focus-visible]:focus-outline";

/**
 * A faixa de anúncio, de borda a borda: o aviso no topo de uma página de
 * apresentação ("Lançamos a versão 2") ou o aviso de sistema no topo do app
 * (manutenção marcada, plano vencendo, sem conexão), dentro do `banner` do
 * `AppShell`. Para o aviso dentro do conteúdo, use o `Alert`.
 *
 * `color`, `variant`, `align`, `sticky` e `closable` aceitam padrão pelo
 * `KitDefaults` (chave `Banner`). Partes (`bannerParts`): `content`, `icon`,
 * `text`, `action` e `close`; estados em `bannerStates`.
 *
 * @example
 * <Banner>Frete grátis em pedidos acima de R$ 200 até domingo.</Banner>
 */
export function Banner(allProps: BannerProps) {
  const {
    children,
    color = "primary",
    variant = "flat",
    prependIcon,
    action,
    align = "center",
    sticky = false,
    urgent: urgentProp,
    closable = false,
    open: openProp,
    defaultOpen,
    onOpenChange,
    storageKey,
    dismissLabel,
    className,
    classNames,
    slots,
    style,
    ...rest
  } = useKitDefaults("Banner", allProps);
  const { messages, icons } = useKit();
  const { open, close } = useBannerOpen({ open: openProp, defaultOpen, onOpenChange, storageKey });
  const { mounted, closing, surfaceRef } = useBannerExit(open);
  if (!mounted) return null;

  const urgent = urgentProp ?? color === "danger";
  const surface = surfaceProps(variant, color, { interactive: false });
  const centered = align === "center";
  const label = dismissLabel ?? messages.dismissAlert;
  const content = typeof children === "function" ? children({ close }) : children;

  return (
    <div
      {...rest}
      role={urgent ? "alert" : "status"}
      data-slot="banner"
      data-variant={variant}
      data-align={align}
      data-sticky={sticky || undefined}
      data-urgent={urgent || undefined}
      data-closing={closing || undefined}
      // Recolhendo, a faixa já não recebe foco nem clique.
      inert={closing || undefined}
      style={style}
      className={cn(
        // O fundo da página por baixo da superfície: o `tonal` é translúcido, e
        // o que rola sob a faixa presa não pode aparecer através dela.
        "w-full min-w-0 bg-background text-ui",
        sticky && "sticky top-0 z-20",
        className,
      )}
    >
      <div
        ref={surfaceRef}
        style={surface.style}
        className={cn(
          // Recolhendo, a altura que encolhe recorta o conteúdo.
          closing && "overflow-hidden",
          // As bordas respeitam a área segura do aparelho.
          "pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)]",
          sticky && "pt-[env(safe-area-inset-top,0px)]",
          variant === "tonal" && "border-b border-border",
          surface.className,
        )}
      >
        <div
          data-slot="banner-content"
          className={cn(
            "relative mx-auto flex min-h-11 w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2",
            centered ? "justify-center text-center" : "justify-start text-start",
            // O lugar do X; centrado, o outro lado guarda o mesmo espaço quando há largura.
            closable && "pe-12",
            closable && centered && "sm:ps-12",
            classNames?.content,
          )}
        >
          {/* O ícone não se separa do texto: quando falta largura, quem desce é a
              ação. Centrado, o ícone corre na linha do texto, para não ficar longe
              dele quando o texto quebra. */}
          <div className={cn("max-w-full min-w-0", !centered && "flex items-start gap-x-2")}>
            {hasContent(prependIcon) && (
              <IconSlot
                slot="banner-icon"
                className={cn("h-5", centered && "me-2 align-[-0.25em]", classNames?.icon)}
              >
                {prependIcon}
              </IconSlot>
            )}
            {hasContent(content) && (
              <div
                data-slot="banner-text"
                className={cn(
                  "min-w-0 text-pretty break-words",
                  centered && "inline",
                  inlineLinks,
                  classNames?.text,
                )}
              >
                {content}
              </div>
            )}
          </div>
          {action && (
            <span
              data-slot="banner-action"
              className={cn("inline-flex shrink-0", classNames?.action)}
            >
              <ActionButton
                action={action}
                variant="outlined"
                color="neutral"
                size="sm"
                // A cor da faixa em qualquer superfície, com AA do próprio texto.
                buttonProps={{ color: "currentColor" }}
              />
            </span>
          )}
          {closable &&
            renderSlot(slots?.close, { close, label }, () => (
              <Button
                variant="text"
                color="neutral"
                size="icon"
                aria-label={label}
                className={cn("absolute end-1 top-0 text-current sm:top-1", classNames?.close)}
                onClick={close}
              >
                {icons.close}
              </Button>
            ))}
        </div>
      </div>
    </div>
  );
}
