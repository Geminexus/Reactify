import type { KitVariant } from "../../../foundations/vocabulary";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useTheme, type KitTheme } from "../../../lib/theme";
import type { ThemeTransition } from "../../../lib/theme-transition";
import { useHydrated } from "../../../lib/use-hydrated";
import { Button, type ButtonProps } from "../button/button";

type ButtonBase = Omit<
  Extract<ButtonProps, { href?: undefined }>,
  | "children"
  | "size"
  | "aria-label"
  | "variant"
  | "pressed"
  | "defaultPressed"
  | "onPressedChange"
  | "pressedIcon"
  | "prependIcon"
  | "appendIcon"
  | "success"
  | "successLabel"
  | "loading"
  | "block"
>;

export interface ThemeToggleOwnProps {
  /**
   * `toggle` alterna claro e escuro; `cycle` passa por claro, escuro e
   * sistema (o tema do aparelho). Padrão: `"toggle"`.
   */
  mode?: "toggle" | "cycle" | undefined;
  /**
   * Como a página troca de tema: `fade`, `circle` (o tema novo abre em
   * círculo a partir do botão) ou `none`. Sem suporte do navegador, ou no
   * movimento reduzido, a troca é direta. Padrão: `"fade"`.
   */
  transition?: ThemeTransition | undefined;
  /**
   * O estilo do botão.
   *
   * @default "text"
   */
  variant?: KitVariant | undefined;
  /** O nome acessível. Padrão: a ação que o clique faz ("Mudar para o tema escuro"). */
  "aria-label"?: string | undefined;
  /** Chamado depois de trocar, com a escolha nova. */
  onThemeChange?: ((theme: KitTheme) => void) | undefined;
}

export type ThemeToggleProps = ThemeToggleOwnProps & ButtonBase;

const order: readonly KitTheme[] = ["light", "dark", "system"];

/**
 * Botão que troca o tema do app e grava a escolha: sol, lua e, no modo
 * `cycle`, o tema do aparelho. A página troca com um fade ou abrindo em
 * círculo a partir do botão. Aceita as props de estilo do `Button`. Pede o
 * `KitProvider`.
 *
 * Para outro desenho (um item de menu, um seletor), use o `useTheme`.
 *
 * @example
 * <ThemeToggle />
 */
export function ThemeToggle(props: ThemeToggleProps) {
  const {
    mode = "toggle",
    transition = "fade",
    "aria-label": ariaLabel,
    onThemeChange,
    onClick,
    variant = "text",
    ...rest
  } = useKitDefaults("ThemeToggle", props);
  const { messages } = useKit();
  const { theme, resolvedTheme, setTheme } = useTheme();
  // A escolha gravada só existe no navegador. Até hidratar, o HTML tem de
  // bater com o do servidor, que não a conhece: o botão desenha o sol e a lua
  // juntos e o CSS mostra o do tema que o `KitScript` já aplicou.
  const hydrated = useHydrated();
  const current: KitTheme = !hydrated ? "light" : mode === "cycle" ? theme : resolvedTheme;
  const next: KitTheme =
    mode === "cycle"
      ? order[(order.indexOf(current) + 1) % order.length]!
      : current === "dark"
        ? "light"
        : "dark";
  const icon =
    current === "system" ? "themeSystem" : current === "dark" ? "themeDark" : "themeLight";
  const label =
    next === "dark"
      ? messages.themeToDark
      : next === "light"
        ? messages.themeToLight
        : messages.themeToSystem;
  return (
    <Button
      {...rest}
      variant={variant}
      size="icon"
      aria-label={ariaLabel ?? (hydrated ? label : messages.themeToggle)}
      data-theme-choice={current}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const box = event.currentTarget.getBoundingClientRect();
        setTheme(next, {
          transition,
          origin: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
        });
        onThemeChange?.(next);
      }}
    >
      {hydrated ? (
        // A chave troca o ícone com a entrada curta do kit.
        <KitIcon key={icon} name={icon} className="motion-fade-in" />
      ) : (
        <>
          <KitIcon name="themeLight" className="dark:hidden" />
          <KitIcon name="themeDark" className="hidden dark:inline-flex" />
        </>
      )}
    </Button>
  );
}
