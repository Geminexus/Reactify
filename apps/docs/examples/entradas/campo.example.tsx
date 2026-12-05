import { Field, FieldDescription, FieldLabel, Input } from "@geminexus/reactify/primitives";

export default function CodigoDoProduto() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="codigo-do-produto">Código do produto</FieldLabel>
      <Input id="codigo-do-produto" placeholder="PRD-0042" />
      <FieldDescription>Aparece na etiqueta da caixa.</FieldDescription>
    </Field>
  );
}
