import { Fragment, type ComponentPropsWithRef, type ReactNode } from "react";

import { type ClassNames } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { isApplePlatform, shortcutKeys } from "../../../lib/shortcut";
import { useHydrated } from "../../../lib/use-hydrated";
import { cn } from "../../../lib/utils";

/** As partes do `Kbd` que aceitam classe em `classNames`. */
export const kbdParts = ["key", "separator"] as const;
export type KbdPart = (typeof kbdParts)[number];

export interface KbdProps extends Omit<ComponentPropsWithRef<"kbd">, "className">, KitCommonProps {
  /**
   * O atalho, no mesmo texto do `useShortcut`: `"mod+k"`, `"shift+?"`,
   * `"escape"`. `mod` aparece como ⌘ no Mac e Ctrl no resto. Alternativa a
   * `children`.
   */
  keys?: string | undefined;
  /** O texto de uma tecla só, escrito à mão (`<Kbd>Esc</Kbd>`). Alternativa a `keys`. */
  children?: ReactNode | undefined;
  /** O tamanho da tecla. Padrão: `"md"`. */
  size?: "sm" | "md" | undefined;
  /** O que vai entre as teclas de `keys` (um "+", por exemplo). Padrão: nada, só o espaço. */
  separator?: ReactNode | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`kbdParts`): `key` (cada tecla) e `separator`. */
  classNames?: ClassNames<KbdPart> | undefined;
}

const keyClass =
  "inline-flex min-w-[1.6em] items-center justify-center rounded-xs border border-border border-b-2 bg-muted px-[0.4em] font-sans font-medium text-muted-foreground tabular-nums select-none";

/**
 * Tecla ou atalho de teclado, como a pessoa o vê no teclado dela. Com
 * `keys`, o atalho é o mesmo texto do `useShortcut` e se adapta ao sistema
 * (⌘K no Mac, Ctrl K no resto); os símbolos levam o nome por extenso para o
 * leitor de tela. Com `children`, é uma tecla escrita à mão.
 *
 * @example
 * <Kbd keys="mod+k" />
 */
export function Kbd(props: KbdProps) {
  const {
    keys,
    children,
    size = "md",
    separator,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Kbd", props);
  // No servidor não há como saber o sistema: o primeiro desenho mostra Ctrl,
  // e o Mac troca para ⌘ depois de hidratar.
  const hydrated = useHydrated();
  if (keys !== undefined && children !== undefined && children !== null) {
    warnOnce("Kbd: recebeu `keys` e `children`; vale `keys`. Escolha um.");
  }
  const sizeClass = size === "sm" ? "h-4.5 text-[0.6875rem]" : "h-5.5 text-xs";
  if (keys === undefined) {
    return (
      <kbd
        {...rest}
        data-slot="kbd"
        className={cn(keyClass, sizeClass, classNames?.key, className)}
      >
        {children}
      </kbd>
    );
  }
  const list = shortcutKeys(keys, hydrated && isApplePlatform());
  return (
    <kbd
      {...rest}
      data-slot="kbd"
      className={cn("inline-flex items-center gap-1 align-middle font-sans", className)}
    >
      {list.map((key, index) => (
        <Fragment key={index}>
          {index > 0 && separator !== undefined && separator !== null && (
            <span
              aria-hidden
              data-slot="kbd-separator"
              className={cn("text-xs text-muted-foreground", classNames?.separator)}
            >
              {separator}
            </span>
          )}
          <kbd data-slot="kbd-key" className={cn(keyClass, sizeClass, classNames?.key)}>
            {key.spoken === undefined ? (
              key.label
            ) : (
              <>
                {/* O símbolo (⌘, ↵, ⌫) é miúdo no corpo da tecla: sobe um degrau. */}
                <span aria-hidden className="text-[1.25em] leading-none">
                  {key.label}
                </span>
                <span className="sr-only">{key.spoken}</span>
              </>
            )}
          </kbd>
        </Fragment>
      ))}
    </kbd>
  );
}
