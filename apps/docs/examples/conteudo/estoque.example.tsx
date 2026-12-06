import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@geminexus/reactify/primitives";
import { NotebookIcon, PenLineIcon, PrinterIcon } from "lucide-react";

const products = [
  { id: "PRD-0042", name: "Caderno universitário", stock: 12, icon: NotebookIcon },
  { id: "PRD-0107", name: "Caneta esferográfica azul (caixa com 50)", stock: 3, icon: PenLineIcon },
  { id: "PRD-0215", name: "Papel A4 (500 folhas)", stock: 48, icon: PrinterIcon },
];

export default function LowStock() {
  return (
    <ItemGroup className="w-full max-w-md gap-2">
      {products.map((product) => (
        // O `ItemGroup` é uma lista: cada `Item` entra como item dela.
        <Item key={product.id} role="listitem" variant="outline">
          <ItemMedia variant="icon">
            <product.icon aria-hidden />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{product.name}</ItemTitle>
            <ItemDescription>
              {product.id} · <span className="tabular-nums">{product.stock}</span> em estoque
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              Repor
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
