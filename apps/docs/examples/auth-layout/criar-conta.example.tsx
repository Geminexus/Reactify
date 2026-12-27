import { AuthLayout, FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { Marca } from "./marca";

const schema = z.object({
  name: z.string().min(1, "Informe o seu nome."),
  store: z.string().min(1, "Informe o nome da loja."),
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(8, "Use pelo menos 8 caracteres."),
  terms: z.literal(true, "Aceite os termos para criar a conta."),
});

export default function SignUp() {
  return (
    <AuthLayout
      size="md"
      brand={<Marca />}
      title="Criar conta"
      description="14 dias grátis. Sem cartão de crédito."
      footer={
        <>
          Já tem conta? <a href="#entrar">Entrar</a>
        </>
      }
    >
      <FormBuilder
        schema={schema}
        validateOn="blur"
        fields={[
          // Lado a lado quando a coluna comporta; um por linha no celular.
          {
            name: "name",
            type: "text",
            label: "Seu nome",
            autoComplete: "name",
            colSpan: { base: 12, sm: 6 },
          },
          { name: "store", type: "text", label: "Nome da loja", colSpan: { base: 12, sm: 6 } },
          {
            name: "email",
            type: "text",
            inputType: "email",
            autoComplete: "email",
            label: "E-mail",
          },
          {
            name: "password",
            type: "secret",
            label: "Senha",
            revealable: true,
            autoComplete: "new-password",
            hint: "Pelo menos 8 caracteres.",
          },
          {
            name: "terms",
            type: "checkbox",
            // Num elemento só: o rótulo do campo é uma linha flexível.
            label: (
              <span>
                Li e aceito os <a href="#termos">termos de uso</a>
              </span>
            ),
          },
        ]}
        submitLabel="Criar conta"
        slotProps={{ submitButton: { className: "w-full" } }}
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          toast.success(`Conta da ${values.store} criada`);
        }}
      />
    </AuthLayout>
  );
}
