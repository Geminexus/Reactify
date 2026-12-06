import { Button, Card, Chip, KitDefaults, KitProvider } from "@geminexus/reactify";
import { CameraIcon, CheckIcon, PhoneIcon } from "lucide-react";

// #region mobile
// O app inteiro: botões pequenos e tonais.
const appDefaults: KitDefaults = { Button: { size: "sm", variant: "tonal" } };

// A tela do entregador: no celular, botões grandes para o toque. `{ mobile: v }`
// compõe com o padrão em vigor: acima do celular continua valendo o `sm` do app.
const driverDefaults: KitDefaults = { Button: { size: { mobile: "lg" } } };
// #endregion

const stops = [
  { id: "1", customer: "Padaria Trigo Fino", address: "Rua Ouro Preto, 120", volumes: 3 },
  { id: "2", customer: "Café Serra Azul", address: "Av. Afonso Pena, 1500", volumes: 1 },
];

export default function DriverScreen() {
  return (
    <KitProvider defaults={appDefaults}>
      <div className="flex w-full flex-col gap-3 p-4">
        <p className="m-0 text-meta text-muted-foreground">Rota Centro · 2 paradas restantes</p>
        <KitDefaults value={driverDefaults}>
          {stops.map((stop) => (
            <Card
              key={stop.id}
              headingLevel={3}
              title={stop.customer}
              subtitle={stop.address}
              actions={
                <Chip variant="tonal" color="progress" density="compact">
                  {stop.volumes === 1 ? "1 volume" : `${stop.volumes} volumes`}
                </Chip>
              }
            >
              <div className="flex flex-wrap gap-2">
                <Button color="primary" prependIcon={<CheckIcon aria-hidden />}>
                  Entregue
                </Button>
                <Button prependIcon={<CameraIcon aria-hidden />}>Foto</Button>
                <Button prependIcon={<PhoneIcon aria-hidden />}>Ligar</Button>
              </div>
            </Card>
          ))}
        </KitDefaults>
      </div>
    </KitProvider>
  );
}
