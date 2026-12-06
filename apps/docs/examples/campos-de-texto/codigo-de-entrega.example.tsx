import { OtpField, toast } from "@geminexus/reactify";

// O código que o cliente recebe por SMS confirma a entrega.
export default function DeliveryCode() {
  return (
    <OtpField
      label="Código de confirmação da entrega"
      length={6}
      hint="O cliente recebeu o código por SMS."
      onComplete={(code) => {
        toast.success(`Entrega confirmada com o código ${code}`);
      }}
    />
  );
}
