import { AuthLayout, FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  code: z.string().length(6, "Digite os 6 dígitos do código."),
});

export default function VerifyCode() {
  return (
    <AuthLayout
      title="Confirme o seu e-mail"
      description={
        <>
          Enviamos um código de 6 dígitos para{" "}
          <strong className="text-foreground">ana@lojaaurora.com.br</strong>.
        </>
      }
      footer={
        <>
          Não recebeu? <a href="#reenviar">Enviar outro código</a>
        </>
      }
    >
      <FormBuilder
        schema={schema}
        fields={[
          {
            name: "code",
            type: "otp",
            label: "Código de verificação",
            length: 6,
            // Preenchida a última casa, o formulário envia sozinho.
            submitOnComplete: true,
          },
        ]}
        submitLabel="Confirmar"
        slotProps={{ submitButton: { className: "w-full" } }}
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          toast.success("E-mail confirmado");
        }}
      />
    </AuthLayout>
  );
}
