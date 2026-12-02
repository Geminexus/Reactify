import * as React from "react";
import { cn } from "../lib/utils";

/**
 * Primitivo: o `<label>` dos campos. Os campos do FormBuilder já desenham o
 * rótulo; use o primitivo para rotular um controle solto.
 */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
