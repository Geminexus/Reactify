import { describeFieldContract } from "../../../test/field-contract";
import { otpFieldParts } from "../field-types";
import { OtpField } from "./otp-field";

describeFieldContract({
  name: "OtpField",
  slot: "otp-field",
  parts: otpFieldParts,
  render: (probe) => (
    <OtpField
      className={probe.className}
      label="Código"
      length={6}
      defaultValue="123"
      error="Código incompleto"
      loading
    />
  ),
  extra: [() => <OtpField label="Código" length={4} masked readonly variant="filled" />],
});
