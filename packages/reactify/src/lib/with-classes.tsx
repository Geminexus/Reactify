import type { ReactNode } from "react";

import { cn } from "./utils";

type ClassNameProps = { className?: string };

/**
 * A peça da cópia do shadcn com classes do kit na frente do `className` de
 * quem usa: o degrau 2 da escada (o ajuste é só CSS, na raiz que recebe
 * `className`). A classe do kit vence a da cópia no mesmo grupo e perde para
 * a de quem usa, pelo `cn`. Uso interno da camada de `src/primitives/`:
 *
 * ```tsx
 * export const Input = withClasses(ShadcnInput, "rounded-sm");
 * ```
 *
 * O site segue a constante até a cópia (`apps/docs/scripts/build-api.mjs`):
 * as props e os padrões da página são os do código do shadcn.
 */
export function withClasses<C extends (props: ClassNameProps) => ReactNode>(
  Component: C,
  classes: string,
): C {
  const Render = Component as (props: ClassNameProps) => ReactNode;
  function WithClasses({ className, ...props }: ClassNameProps) {
    return <Render {...props} className={cn(classes, className)} />;
  }
  WithClasses.displayName = Component.name || "WithClasses";
  return WithClasses as unknown as C;
}
