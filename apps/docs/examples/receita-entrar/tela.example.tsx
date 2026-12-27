import {
  AuthLayout,
  FormBuilder,
  FormSubmitError,
  Testimonial,
  ThemeToggle,
  toast,
} from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";
import { z } from "zod";

// #region schema
const schema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
  remember: z.boolean().optional(),
});
// #endregion

// O "servidor" do exemplo: só esta senha entra.
async function signIn(values: z.infer<typeof schema>) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (values.password !== "aurora123") {
    // #region erro
    throw new FormSubmitError({
      fieldErrors: { password: "E-mail ou senha não conferem." },
    });
    // #endregion
  }
}

function Brand() {
  return (
    <>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground [&_svg]:size-4">
        <StoreIcon aria-hidden />
      </span>
      Loja Aurora
    </>
  );
}

function SignInForm() {
  return (
    // #region formulario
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
          hint: (
            <>
              No exemplo, a senha é <code>aurora123</code>. <a href="#recuperar">Esqueci a senha</a>
            </>
          ),
        },
        { name: "remember", type: "checkbox", label: "Manter conectado neste aparelho" },
      ]}
      submitLabel="Entrar"
      slotProps={{ submitButton: { className: "w-full" } }}
      onSubmit={async (values) => {
        await signIn(values);
        toast.success("Bem-vinda de volta");
      }}
    />
    // #endregion
  );
}

export default function SignInScreen() {
  return (
    // #region tela
    <AuthLayout
      align="start"
      brand={<Brand />}
      brandHref="#inicio"
      title="Entrar"
      description="Acesse o painel de pedidos da sua loja."
      actions={<ThemeToggle />}
      asideHide={{ base: true, md: false }}
      aside={
        <Testimonial
          size="lg"
          rating={5}
          quote="Em duas semanas a gente parou de conferir pedido em planilha. O fechamento do mês, que levava dois dias, sai em uma tarde."
          name="Marina Duarte"
          role="Sócia da Empório Duarte"
        />
      }
      footer={
        <>
          Não tem conta? <a href="#criar-conta">Criar uma</a>
        </>
      }
      legal={
        <>
          Ao entrar, você aceita os <a href="#termos">termos de uso</a>.
        </>
      }
    >
      <SignInForm />
    </AuthLayout>
    // #endregion
  );
}
