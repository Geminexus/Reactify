import { NavItemLabel, navItemName, useKit } from "@geminexus/reactify";
import { ClipboardCheckIcon } from "lucide-react";

const aprovacoes = 4;

export default function RotuloComContagem() {
  const { messages } = useKit();
  return (
    <div className="flex flex-col items-center gap-3">
      {/* Um item próprio, fora da NavList: o número aparece, e o nome acessível o inclui. */}
      <button
        type="button"
        className="flex h-11 w-56 items-center gap-3 rounded-sm bg-sidebar-accent px-3 text-start text-ui font-semibold text-foreground focus-visible:focus-outline-inset"
      >
        <ClipboardCheckIcon aria-hidden className="size-4 shrink-0" />
        <NavItemLabel
          label="Aprovações"
          badge={aprovacoes}
          className="min-w-0 flex-1 break-words"
        />
        <span
          aria-hidden
          className="rounded-full bg-muted px-1.5 text-meta tabular-nums text-foreground"
        >
          {aprovacoes}
        </span>
      </button>
      <p className="m-0 text-meta text-muted-foreground">
        Nome acessível:{" "}
        <code className="font-mono">{navItemName("Aprovações", aprovacoes, messages)}</code>
      </p>
    </div>
  );
}
