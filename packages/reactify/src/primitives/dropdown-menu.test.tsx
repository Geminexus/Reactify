import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

// O `DropdownMenuLinkItem` é do kit e repete a classe do `DropdownMenuItem` da
// cópia do shadcn, que não a exporta. Este teste falha no sync que mudar o item
// da cópia sem portar a mudança para o item que navega.
describe("DropdownMenuLinkItem", () => {
  it("tem as mesmas classes do DropdownMenuItem da cópia", () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Ações do pedido</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Duplicar pedido</DropdownMenuItem>
          <DropdownMenuLinkItem href="/pedidos/42">Abrir pedido</DropdownMenuLinkItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    const item = screen.getByText("Duplicar pedido");
    const link = screen.getByText("Abrir pedido");
    expect(link.tagName).toBe("A");
    expect(link.className).toBe(item.className);
  });
});
