import {
  useId,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { Button } from "../../actions/button/button";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { useIsClipped } from "../truncated-text/use-is-clipped";

/** As partes do `ExpandableText` que aceitam classe em `classNames`. */
export const expandableTextParts = ["content", "toggle"] as const;
export type ExpandableTextPart = (typeof expandableTextParts)[number];

/** Os atributos `data-*` estáveis do `ExpandableText`. */
export const expandableTextStates = [
  { part: "root", attr: "data-expanded", when: "O texto inteiro à vista." },
  {
    part: "root",
    attr: "data-clipped",
    when: "O texto recolhido não cabe nas `lines` (há o que expandir).",
  },
] as const satisfies readonly StateAttribute<ExpandableTextPart | "root">[];

export interface ExpandableTextProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /** O texto (ou parágrafos, com marcação). */
  children: ReactNode;
  /** Quantas linhas mostrar recolhido. Padrão: 3. */
  lines?: number | undefined;
  /** Aberto, controlado pelo app. Use com `onExpandedChange`. */
  expanded?: boolean | undefined;
  /** Aberto de início, sem controlar. Padrão: `false`. */
  defaultExpanded?: boolean | undefined;
  /** Recebe o novo estado a cada clique em "Ler mais"/"Ler menos". */
  onExpandedChange?: ((expanded: boolean) => void) | undefined;
  /** O rótulo do botão recolhido. Padrão: `messages.readMore`. */
  moreLabel?: ReactNode | undefined;
  /** O rótulo do botão aberto. Padrão: `messages.readLess`. */
  lessLabel?: ReactNode | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`expandableTextParts`): `content` (o texto) e `toggle` (o botão). */
  classNames?: ClassNames<ExpandableTextPart> | undefined;
}

/**
 * Texto longo recolhido em `lines` linhas, com "Ler mais" para abrir por
 * inteiro ali mesmo (uma biografia, uma descrição). O botão só aparece quando
 * o texto não cabe; aberto, vira "Ler menos". O botão leva `aria-expanded` e
 * aponta o texto (`aria-controls`); o texto inteiro fica sempre no DOM para o
 * leitor de tela. Estado controlado (`expanded` + `onExpandedChange`) ou não
 * (`defaultExpanded`). Os rótulos vêm das mensagens do kit.
 *
 * Para cortar sem abrir ali (o texto inteiro em tooltip), use o `TruncatedText`.
 *
 * @example
 * <ExpandableText lines={4}>{artist.bio}</ExpandableText>
 */
export function ExpandableText(props: ExpandableTextProps) {
  const {
    children,
    lines: linesProp = 3,
    expanded: expandedProp,
    defaultExpanded = false,
    onExpandedChange,
    moreLabel,
    lessLabel,
    className,
    classNames,
    ...rest
  } = useKitDefaults("ExpandableText", props);
  const { messages } = useKit();
  const lines = Number.isInteger(linesProp) && linesProp >= 1 ? linesProp : 3;
  if (lines !== linesProp) {
    warnOnce(
      `ExpandableText: \`lines\` deve ser um inteiro a partir de 1 (recebeu ${String(linesProp)}). Usando 3.`,
    );
  }
  const [expanded, setExpanded] = useControllableState({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
    name: "ExpandableText",
  });
  const contentId = useId();
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  // A medida vale recolhido; aberto, o texto cabe por definição, e o botão
  // fica para recolher.
  const clipped = useIsClipped(expanded ? null : element, [lines, children]);
  const canToggle = expanded || clipped;
  return (
    <div
      {...rest}
      data-slot="expandable-text"
      data-expanded={expanded || undefined}
      data-clipped={(!expanded && clipped) || undefined}
      className={cn("flex flex-col items-start gap-1", className)}
    >
      <div
        ref={setElement}
        id={contentId}
        data-slot="expandable-text-content"
        className={cn(
          "w-full min-w-0 break-words",
          !expanded && "line-clamp-(--expandable-lines)",
          classNames?.content,
        )}
        style={{ "--expandable-lines": lines } as CSSProperties}
      >
        {children}
      </div>
      {canToggle && (
        <Button
          variant="text"
          size="sm"
          aria-expanded={expanded}
          aria-controls={contentId}
          data-slot="expandable-text-toggle"
          className={cn("-mx-3", classNames?.toggle)}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (lessLabel ?? messages.readLess) : (moreLabel ?? messages.readMore)}
        </Button>
      )}
    </div>
  );
}
