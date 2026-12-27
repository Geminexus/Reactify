import { ThemeToggle } from "@geminexus/reactify";

import { OrdersPanel } from "./tela";

const transitions = [
  { value: "fade", text: "A tela nova aparece por cima" },
  { value: "circle", text: "Abre em círculo a partir do botão" },
  { value: "none", text: "Troca na hora" },
] as const;

export default function Transitions() {
  return (
    <div className="bg-background">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-5 p-6 pb-2">
        {transitions.map((transition) => (
          <div key={transition.value} className="flex items-center gap-3">
            <ThemeToggle
              transition={transition.value}
              variant="outlined"
              aria-label={`Trocar o tema com a transição ${transition.value}`}
            />
            <div className="flex flex-col">
              <code className="font-mono text-meta">{transition.value}</code>
              <span className="text-meta text-muted-foreground">{transition.text}</span>
            </div>
          </div>
        ))}
      </div>
      <OrdersPanel />
    </div>
  );
}
