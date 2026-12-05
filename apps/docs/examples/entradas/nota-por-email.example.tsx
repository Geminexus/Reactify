import { Checkbox, Label } from "@geminexus/reactify/primitives";

export default function NotaPorEmail() {
  return (
    <Label className="flex items-center gap-2">
      <Checkbox defaultChecked />
      Enviar a nota fiscal por e-mail
    </Label>
  );
}
