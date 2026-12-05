import { Label, RadioGroup, RadioGroupItem } from "@geminexus/reactify/primitives";

const formas = [
  { value: "pix", label: "Pix" },
  { value: "cartao", label: "Cartão de crédito" },
  { value: "boleto", label: "Boleto" },
];

export default function FormaDePagamento() {
  return (
    <RadioGroup defaultValue="pix" aria-label="Forma de pagamento">
      {formas.map((forma) => (
        <Label key={forma.value} className="flex items-center gap-2">
          <RadioGroupItem value={forma.value} />
          {forma.label}
        </Label>
      ))}
    </RadioGroup>
  );
}
