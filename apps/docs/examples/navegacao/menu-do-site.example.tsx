import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
} from "@geminexus/reactify/primitives";

const produto = [
  { href: "#pedidos", label: "Pedidos", apoio: "Do carrinho à entrega." },
  { href: "#estoque", label: "Estoque", apoio: "Saldo por depósito." },
  { href: "#entregas", label: "Entregas", apoio: "Rotas e rastreio." },
];

const ajuda = [
  { href: "#guias", label: "Guias" },
  { href: "#contato", label: "Falar com a equipe" },
];

export default function MenuDoSite() {
  return (
    <div className="min-h-64">
      <NavigationMenu aria-label="Site">
        <NavigationMenuList className="justify-start gap-1">
          <NavigationMenuItem>
            <NavigationMenuTrigger>Produto</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="m-0 grid w-64 list-none gap-1 p-0">
                {produto.map((item) => (
                  <li key={item.href}>
                    <NavigationMenuLink href={item.href} className="flex-col items-start gap-0.5">
                      <span className="font-medium">{item.label}</span>
                      <span className="text-meta text-muted-foreground">{item.apoio}</span>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Ajuda</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="m-0 grid w-48 list-none gap-1 p-0">
                {ajuda.map((item) => (
                  <li key={item.href}>
                    <NavigationMenuLink href={item.href}>{item.label}</NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            {/* Um item sem painel é só um link. */}
            <NavigationMenuLink href="#planos" className="px-3 text-muted-foreground">
              Planos
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
        {/* O painel: um só para todos os itens. */}
        <NavigationMenuPositioner />
      </NavigationMenu>
    </div>
  );
}
