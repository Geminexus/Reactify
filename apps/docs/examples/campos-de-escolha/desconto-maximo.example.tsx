import { SliderField } from "@geminexus/reactify";

const marks = [
  { value: 0, label: "0%" },
  { value: 15, label: "15%" },
  { value: 30, label: "30%" },
];

export default function MaxDiscount() {
  return (
    <SliderField
      className="w-full max-w-sm"
      label="Desconto máximo no pedido"
      min={0}
      max={30}
      marks={marks}
      defaultValue={12}
      formatValue={(value) => `${value}%`}
      hint="Acima disso, o pedido vai para aprovação."
    />
  );
}
