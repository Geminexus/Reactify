import { Label, Switch } from "@geminexus/reactify/primitives";

export default function AvisoDeSaida() {
  return (
    <Label className="flex items-center gap-2">
      <Switch defaultChecked />
      Avisar o cliente quando o pedido sair
    </Label>
  );
}
