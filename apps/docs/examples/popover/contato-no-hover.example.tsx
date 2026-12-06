import { Button, Popover } from "@geminexus/reactify";
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

export default function CustomerContact() {
  return (
    <div className="text-body">
      Pedido 4821 de{" "}
      <Popover
        title="Mercado Boa Safra"
        description="Cliente desde março de 2021"
        // Abre também no hover, com o atraso das dicas; o clique e o toque continuam valendo.
        openOnHover
        trigger={
          <Button variant="plain" color="primary">
            Mercado Boa Safra
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-ui">
          <dt>
            <MailIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">E-mail</span>
          </dt>
          <dd className="[overflow-wrap:anywhere]">compras@boasafra.com.br</dd>
          <dt>
            <PhoneIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Telefone</span>
          </dt>
          <dd className="tabular-nums">(62) 3200-1234</dd>
          <dt>
            <MapPinIcon aria-hidden className="size-4 text-muted-foreground" />
            <span className="sr-only">Endereço</span>
          </dt>
          <dd>Rua 7, 120, Setor Central, Goiânia</dd>
        </dl>
      </Popover>
    </div>
  );
}
