import { describeFieldContract } from "../../../test/field-contract";
import { otpFieldParts, otpFieldStates } from "../field-types";
import { OtpField } from "./otp-field";

describeFieldContract({
  name: "OtpField",
  slot: "otp-field",
  parts: otpFieldParts,
  states: otpFieldStates,
  // O input de cada casa (a parte visível é a casa, `cell`).
  internalSlots: ["otp-field-input"],
  // A marca do controle dentro da casa (foco e anel da moldura).
  internalAttrs: ["data-field-control"],
  render: (probe) => (
    <OtpField
      {...probe}
      label="Código"
      length={6}
      defaultValue="123"
      error="Código incompleto"
      loading
    />
  ),
  extra: [() => <OtpField label="Código" length={4} masked readonly variant="filled" />],
});
