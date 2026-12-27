import type { Ref } from "react";

/** Entrega o nó a um `ref` de qualquer forma (função ou objeto); sem `ref`, não faz nada. */
export function assignRef<T>(ref: Ref<T> | undefined | null, node: T | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}
