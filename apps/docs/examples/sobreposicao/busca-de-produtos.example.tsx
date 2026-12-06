import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@geminexus/reactify/primitives";
import { PackageIcon, UserIcon } from "lucide-react";

const produtos = ["Caderno espiral A4", "Caneta gel azul", "Grampeador de mesa", "Pasta catálogo"];
const clientes = ["Papelaria Modelo", "Mercado Bom Preço"];

export default function BuscaDeProdutos() {
  return (
    <Command className="w-full max-w-sm border">
      <CommandInput placeholder="Buscar produto ou cliente" />
      <CommandList>
        <CommandEmpty>Nada encontrado.</CommandEmpty>
        <CommandGroup heading="Produtos">
          {produtos.map((produto) => (
            <CommandItem key={produto}>
              <PackageIcon aria-hidden />
              {produto}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Clientes">
          {clientes.map((cliente) => (
            <CommandItem key={cliente}>
              <UserIcon aria-hidden />
              {cliente}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
