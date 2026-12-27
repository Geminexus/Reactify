import { AuthLayout, Button, Divider, FormBuilder, toast } from "@geminexus/reactify";
import { Building2Icon, KeyRoundIcon } from "lucide-react";
import { z } from "zod";

import { Marca } from "./marca";

const schema = z.object({ email: z.email("Informe um e-mail válido.") });

export default function SocialSignIn() {
  return (
    <AuthLayout
      backdrop="glow"
      brand={<Marca />}
      title="Entrar na Loja Aurora"
      description="Use a conta da empresa ou receba um link de acesso por e-mail."
      legal={
        <>
          Problemas para entrar? <a href="#ajuda">Fale com o suporte</a>
        </>
      }
    >
      {/* #region provedores */}
      <Button
        block
        variant="outlined"
        prependIcon={<Building2Icon aria-hidden />}
        onClick={() => toast("Abrindo o acesso da empresa")}
      >
        Continuar com a conta da empresa
      </Button>
      <Button
        block
        variant="outlined"
        prependIcon={<KeyRoundIcon aria-hidden />}
        onClick={() => toast("Aproxime a chave de acesso")}
      >
        Continuar com chave de acesso
      </Button>
      <Divider label="ou" spacing="sm" />
      {/* #endregion */}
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
        submitLabel="Enviar link de acesso"
        slotProps={{ submitButton: { className: "w-full" } }}
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          toast.success(`Link enviado para ${values.email}`);
        }}
      />
    </AuthLayout>
  );
}
