import { AuthLayout, FormBuilder, ThemeToggle, toast } from "@geminexus/reactify";
import { z } from "zod";

import { Marca } from "./marca";

const schema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
  remember: z.boolean().optional(),
});

export default function SignIn() {
  return (
    // #region tela
    <AuthLayout
      brand={<Marca />}
      brandHref="#inicio"
      title="Entrar"
      description="Acesse o painel de pedidos da sua loja."
      actions={<ThemeToggle />}
      footer={
        <>
          Não tem conta? <a href="#criar-conta">Criar uma</a>
        </>
      }
      legal={
        <>
          Ao entrar, você aceita os <a href="#termos">termos de uso</a> e a{" "}
          <a href="#privacidade">política de privacidade</a>.
        </>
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
            placeholder: "voce@loja.com.br",
          },
          {
            name: "password",
            type: "secret",
            label: "Senha",
            revealable: true,
            autoComplete: "current-password",
            hint: <a href="#recuperar">Esqueci a senha</a>,
          },
          { name: "remember", type: "checkbox", label: "Manter conectado neste aparelho" },
        ]}
        submitLabel="Entrar"
        slotProps={{ submitButton: { className: "w-full" } }}
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          toast.success(`Bem-vinda de volta, ${values.email}`);
        }}
      />
    </AuthLayout>
    // #endregion
  );
}
