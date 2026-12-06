import { Button, ButtonToggle, Chip, KitProvider, useDisplay } from "@geminexus/reactify";
import { CheckIcon, PrinterIcon, SmartphoneIcon, MonitorIcon } from "lucide-react";
import { useState } from "react";

type Breakpoint = "md" | "lg" | "xl";

const larguras = { sm: "640px", md: "768px", lg: "1024px", xl: "1280px" } as const;

function AcoesDoPedido() {
  const { mobile, mobileBreakpoint } = useDisplay();
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 flex flex-wrap items-center gap-2 text-body">
        <Chip
          variant="tonal"
          color={mobile ? "info" : "neutral"}
          density="compact"
          prependIcon={mobile ? <SmartphoneIcon aria-hidden /> : <MonitorIcon aria-hidden />}
        >
          {mobile ? "Celular" : "Mesa"}
        </Chip>
        <span className="text-meta text-muted-foreground">
          Celular abaixo de {larguras[mobileBreakpoint]} ({mobileBreakpoint})
        </span>
      </p>
      {/* No celular, o Imprimir fica só com o ícone e o Aprovar ocupa a linha. */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size={{ mobile: "icon" }}
          aria-label="Imprimir pedido"
          prependIcon={<PrinterIcon aria-hidden />}
        >
          Imprimir
        </Button>
        <Button
          variant="flat"
          color="primary"
          block={{ mobile: true }}
          prependIcon={<CheckIcon aria-hidden />}
        >
          Aprovar pedido
        </Button>
      </div>
    </div>
  );
}

export default function TelaDoCelular() {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("md");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Breakpoint do celular"
        mandatory
        value={[breakpoint]}
        onValueChange={([proximo]) => proximo && setBreakpoint(proximo as Breakpoint)}
        items={(["md", "lg", "xl"] as const).map((value) => ({ value, label: value }))}
      />
      <KitProvider display={{ mobileBreakpoint: breakpoint }}>
        <AcoesDoPedido />
      </KitProvider>
    </div>
  );
}
