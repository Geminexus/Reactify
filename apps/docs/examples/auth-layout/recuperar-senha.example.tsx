import { AuthLayout, Button, FormBuilder } from "@geminexus/reactify";
import { ArrowLeftIcon, MailCheckIcon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ email: z.email("Informe um e-mail válido.") });

export default function ForgotPassword() {
  // O e-mail para onde o link foi; `null` enquanto a pessoa não pediu.
  const [sentTo, setSentTo] = useState<string | null>(null);

  // #region enviado
  if (sentTo !== null) {
    return (
      <AuthLayout
        brand={
          <span className="flex size-12 items-center justify-center rounded-full bg-state-success text-state-success-foreground [&_svg]:size-6">
            <MailCheckIcon aria-hidden />
          </span>
        }
        title="Confira o seu e-mail"
        description={
          <>
            Enviamos um link para <strong className="text-foreground">{sentTo}</strong>. Ele vale
            por 30 minutos.
          </>
        }
        footer={
          <>
            Não chegou? <a href="#reenviar">Enviar de novo</a>
          </>
        }
      >
        <Button block variant="outlined" onClick={() => setSentTo(null)}>
          Usar outro e-mail
        </Button>
      </AuthLayout>
    );
  }
  // #endregion

  return (
    <AuthLayout
      title="Recuperar a senha"
      description="Informe o e-mail da conta e enviaremos um link para criar uma senha nova."
      footer={
        <Button variant="text" href="#entrar" prependIcon={<ArrowLeftIcon aria-hidden />}>
          Voltar para entrar
        </Button>
      }
    >
      <FormBuilder
        schema={schema}
        fields={[
          {
            name: "email",
            type: "text",
            inputType: "email",
            autoComplete: "email",
            label: "E-mail",
          },
        ]}
        submitLabel="Enviar o link"
        slotProps={{ submitButton: { className: "w-full" } }}
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          setSentTo(values.email);
        }}
      />
    </AuthLayout>
  );
}
