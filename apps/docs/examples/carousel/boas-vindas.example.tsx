import { BellRingIcon, PackageCheckIcon, StoreIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button, Carousel, useCarousel } from "@geminexus/reactify";

const steps = [
  {
    icon: <StoreIcon aria-hidden />,
    title: "Cadastre a sua loja",
    text: "Nome, endereço e horário de atendimento. Leva dois minutos.",
  },
  {
    icon: <PackageCheckIcon aria-hidden />,
    title: "Importe os produtos",
    text: "Suba a planilha do estoque ou cadastre um a um.",
  },
  {
    icon: <BellRingIcon aria-hidden />,
    title: "Receba os pedidos",
    text: "Cada pedido novo chega com um aviso e o próximo passo.",
  },
];

// O conteúdo do slide comanda o carrossel: sem estado no app.
function Step({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  const { next, previous, canNext, canPrevious } = useCarousel();
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary [&_svg]:size-6">
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="text-title">{title}</h3>
        <p className="text-body text-muted-foreground">{text}</p>
      </div>
      <div className="mt-auto flex gap-2">
        {canPrevious && (
          <Button variant="text" color="neutral" onClick={previous}>
            Voltar
          </Button>
        )}
        {canNext ? (
          <Button variant="flat" onClick={next}>
            Continuar
          </Button>
        ) : (
          <Button variant="flat">Começar a vender</Button>
        )}
      </div>
    </div>
  );
}

export default function Welcome() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Carousel label="Primeiros passos" arrows="none">
        {steps.map((step) => (
          <Step key={step.title} {...step} />
        ))}
      </Carousel>
    </div>
  );
}
