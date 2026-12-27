import { AuthLayout, FormBuilder, Testimonial, toast } from "@geminexus/reactify";
import { z } from "zod";

import { Marca } from "./marca";

const schema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

export default function SplitSignIn() {
  return (
    <AuthLayout
      align="start"
      brand={<Marca />}
      title="Entrar"
      description="Acesse o painel de pedidos da sua loja."
      // O padrão mostra o painel a partir de `lg` (1024px); aqui, a partir de
      // `md`, para ele aparecer na moldura Desktop do exemplo.
      asideHide={{ base: true, md: false }}
      // #region aside
      aside={
        <Testimonial
          size="lg"
          rating={5}
          quote="Em duas semanas a gente parou de conferir pedido em planilha. O fechamento do mês, que levava dois dias, sai em uma tarde."
          name="Marina Duarte"
          role="Sócia da Empório Duarte"
        />
      }
      // #endregion
      footer={
        <>
          Não tem conta? <a href="#criar-conta">Criar uma</a>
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
          },
          {
            name: "password",
            type: "secret",
            label: "Senha",
            revealable: true,
            autoComplete: "current-password",
          },
        ]}
        submitLabel="Entrar"
        slotProps={{ submitButton: { className: "w-full" } }}
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          toast.success("Bem-vinda de volta");
        }}
      />
    </AuthLayout>
  );
}
