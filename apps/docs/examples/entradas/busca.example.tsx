import { InputGroup, InputGroupAddon, InputGroupInput } from "@geminexus/reactify/primitives";
import { SearchIcon } from "lucide-react";

export default function BuscarPedidos() {
  return (
    <InputGroup className="w-full max-w-xs">
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput aria-label="Buscar pedidos" placeholder="Buscar pedidos" />
    </InputGroup>
  );
}
