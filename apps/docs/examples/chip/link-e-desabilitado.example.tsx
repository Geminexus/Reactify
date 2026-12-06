import { Chip } from "@geminexus/reactify";
import { ReceiptTextIcon, UsersIcon } from "lucide-react";

export default function ChipLinks() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip href="/clientes?segmento=atacado" prependIcon={<UsersIcon />}>
        Clientes do atacado
      </Chip>
      <Chip href="/faturas?situacao=vencida" color="danger" prependIcon={<ReceiptTextIcon />}>
        3 faturas vencidas
      </Chip>
      {/* Bloqueado, o link vira texto sem destino, com `aria-disabled`. */}
      <Chip href="/faturas?situacao=estornada" disabled prependIcon={<ReceiptTextIcon />}>
        Estornadas
      </Chip>
    </div>
  );
}
