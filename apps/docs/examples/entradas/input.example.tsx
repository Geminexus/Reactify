import { Input, Label } from "@geminexus/reactify/primitives";

export default function CouponCode() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="codigo-do-cupom">Código do cupom</Label>
      <Input
        id="codigo-do-cupom"
        autoComplete="off"
        spellCheck={false}
        placeholder="FRETEGRATIS"
        className="uppercase"
      />
    </div>
  );
}
