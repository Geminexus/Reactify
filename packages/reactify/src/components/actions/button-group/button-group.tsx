import { useMemo, type ComponentProps, type ComponentPropsWithRef, type ReactNode } from "react";

import type { KitColor, KitRounded, KitVariant } from "../../../foundations/vocabulary";
import type { StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { KitDefaults, useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { buttonGroupClass } from "./button-group-classes";

/** Os atributos `data-*` estáveis do `ButtonGroup`. */
export const buttonGroupStates = [
  {
    part: "root",
    attr: "data-orientation",
    values: ["horizontal", "vertical"],
    when: "O sentido em que os botões se encostam (`orientation`).",
  },
  { part: "root", attr: "data-block", when: "O grupo ocupa a largura toda (`block`)." },
  { part: "root", attr: "data-disabled", when: "Todos os botões estão bloqueados (`disabled`)." },
] as const satisfies readonly StateAttribute<"root">[];

export interface ButtonGroupProps
  extends Omit<ComponentPropsWithRef<"div">, "className" | "color" | "children">, KitCommonProps {
  /**
   * O nome do grupo para o leitor de tela ("Zoom", "Ações do pedido"). Sem ele
   * (e sem `aria-label` ou `aria-labelledby`), o grupo fica sem nome e avisa
   * em dev.
   */
  label?: string | undefined;
  /** Os botões: `Button` do kit (ou peça que desenha um, como o `ActionMenu` com `trigger`). */
  children: ReactNode;
  /**
   * O estilo dos botões de dentro (vocabulário do kit); o `variant` escrito
   * num botão vence. Sem ele, cada botão fica com o próprio padrão. O `plain`
   * é texto solto e não faz grupo: use `text`.
   */
  variant?: KitVariant | undefined;
  /** O papel dos botões de dentro: um tom do kit ou uma cor livre. O `color` do botão vence. */
  color?: KitColor | undefined;
  /** O tamanho dos botões de dentro. O `size` do botão vence. */
  size?: "sm" | "md" | "lg" | "xl" | undefined;
  /** O raio das pontas do grupo, no lugar do raio do papel do botão. */
  rounded?: KitRounded | undefined;
  /**
   * Bloqueia todos os botões do grupo (o botão que escreve o próprio
   * `disabled` vence). Para dizer o motivo, use o `disabled` em texto no
   * `Button`.
   */
  disabled?: boolean | undefined;
  /**
   * O sentido em que os botões se encostam. `vertical` empilha, com os botões
   * na largura do maior. Padrão: `"horizontal"`.
   */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Ocupa a largura toda do contêiner, com os botões em larguras iguais. Padrão: `false`. */
  block?: boolean | undefined;
  /** Classes da raiz; vencem as do kit no merge. */
  className?: string | undefined;
}

type ButtonDefaults = NonNullable<ComponentProps<typeof KitDefaults>["value"]["Button"]>;

/**
 * Botões encostados numa peça só: ações vizinhas que valem juntas (zoom,
 * desfazer e refazer, anterior e próximo). O estilo, o papel, o tamanho e o
 * raio dados no grupo valem para os botões de dentro, e o botão que escreve o
 * próprio vence. É um grupo com nome (`label`) para o leitor de tela; cada
 * botão segue sendo uma parada de Tab.
 *
 * Para escolher um valor entre vários, use o `ButtonToggle`; para as ações
 * de uma tela, que recolhem no celular, a `ActionBar`.
 *
 * @example
 * <ButtonGroup label="Zoom">
 *   <Button>Diminuir</Button>
 *   <Button>Aumentar</Button>
 * </ButtonGroup>
 */
export function ButtonGroup(props: ButtonGroupProps) {
  const {
    label,
    children,
    variant,
    color,
    size,
    rounded,
    disabled = false,
    orientation = "horizontal",
    block = false,
    className,
    ...rest
  } = useKitDefaults("ButtonGroup", props);
  if (label === undefined && rest["aria-label"] === undefined && !rest["aria-labelledby"]) {
    warnOnce(
      'ButtonGroup: sem `label`, o grupo não tem nome para o leitor de tela. Passe o que os botões têm em comum, como `label="Zoom"`.',
    );
  }
  if (variant === "plain") {
    warnOnce(
      'ButtonGroup: `variant="plain"` é texto solto, sem caixa para encostar. Use `variant="text"` no grupo.',
    );
  }
  // Estável entre renders: os botões de dentro só redesenham quando um valor muda.
  const defaults = useMemo(() => {
    const button: ButtonDefaults = {};
    if (variant !== undefined) button.variant = variant;
    if (color !== undefined) button.color = color;
    if (size !== undefined) button.size = size;
    if (rounded !== undefined) button.rounded = rounded;
    if (disabled) button.disabled = true;
    return { Button: button };
  }, [variant, color, size, rounded, disabled]);
  return (
    <div
      role="group"
      aria-label={label}
      {...rest}
      data-slot="button-group"
      data-orientation={orientation}
      data-block={block || undefined}
      data-disabled={disabled || undefined}
      className={cn(buttonGroupClass(orientation, block), className)}
    >
      <KitDefaults value={defaults}>{children}</KitDefaults>
    </div>
  );
}
