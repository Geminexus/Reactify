import { describeFieldContract } from "../../../test/field-contract";
import { sliderFieldParts } from "../field-types";
import { SliderField } from "./slider-field";

describeFieldContract({
  name: "SliderField",
  slot: "slider-field",
  parts: sliderFieldParts,
  render: (probe) => (
    <SliderField
      className={probe.className}
      label="Desconto"
      hint="Em porcentagem"
      min={0}
      max={50}
      defaultValue={10}
      marks={[{ value: 0, label: "0%" }, { value: 25 }, { value: 50, label: "50%" }]}
      showValue="always"
    />
  ),
  extra: [() => <SliderField label="Faixa" range defaultValue={[10, 20]} disabled />],
});
