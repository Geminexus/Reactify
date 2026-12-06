import { useState } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geminexus/reactify/primitives";
import { ArrowDownUpIcon } from "lucide-react";

const ordens = [
  { value: "recentes", label: "Mais recentes" },
  { value: "preco", label: "Menor preço" },
  { value: "estoque", label: "Maior estoque" },
];

export default function OrdenarProdutos() {
  const [ordem, setOrdem] = useState("recentes");
  const [soComEstoque, setSoComEstoque] = useState(true);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <ArrowDownUpIcon data-icon="inline-start" aria-hidden />
        {ordens.find((item) => item.value === ordem)?.label}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Ordenar produtos</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={ordem} onValueChange={setOrdem}>
            {ordens.map((item) => (
              <DropdownMenuRadioItem key={item.value} value={item.value}>
                {item.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={soComEstoque} onCheckedChange={setSoComEstoque}>
          Só com estoque
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
