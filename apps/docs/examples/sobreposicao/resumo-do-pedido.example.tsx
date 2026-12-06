import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@geminexus/reactify/primitives";

const itens = [
  { produto: "Caderno espiral A4", quantidade: 4, total: "R$ 95,60" },
  { produto: "Caneta gel azul (caixa)", quantidade: 2, total: "R$ 63,80" },
  { produto: "Grampeador de mesa", quantidade: 1, total: "R$ 125,00" },
];

export default function ResumoDoPedido() {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant="outline" />}>Resumo do pedido</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Pedido 1042</DrawerTitle>
          <DrawerDescription>
            3 itens · R$ 284,40. Arraste para baixo para fechar.
          </DrawerDescription>
        </DrawerHeader>
        <ul className="grid gap-2 px-4 text-sm">
          {itens.map((item) => (
            <li key={item.produto} className="flex justify-between gap-4">
              <span>
                {item.quantidade}× {item.produto}
              </span>
              <span className="tabular-nums">{item.total}</span>
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Fechar</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
