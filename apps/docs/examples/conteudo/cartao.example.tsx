import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@geminexus/reactify/primitives";

export default function OrderCard() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Pedido #1042</CardTitle>
        <CardDescription>Papelaria Modelo · 3 itens</CardDescription>
        <CardAction>
          <Badge variant="secondary">Em separação</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex-row items-baseline justify-between text-ui">
        <span className="text-muted-foreground">Total</span>
        <span className="font-medium tabular-nums">R$ 284,40</span>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline" size="sm">
          Imprimir etiqueta
        </Button>
        <Button size="sm">Ver pedido</Button>
      </CardFooter>
    </Card>
  );
}
