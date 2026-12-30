# Tela de entrar

A tela de entrar fora do app, com marca, formulário validado, erro do servidor no campo e painel lateral.

A tela que vem antes do app: e-mail, senha e o caminho para quem esqueceu a senha ou ainda não tem conta. Envie vazio para ver as mensagens, uma senha errada para ver o erro do servidor no campo e `aurora123` para entrar.

### Entrar

```tsx title="tela.tsx"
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

const schema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
  remember: z.boolean().optional(),
});

// O "servidor" do exemplo: só esta senha entra.
async function signIn(values: z.infer<typeof schema>) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (values.password !== "aurora123") {
    throw new FormSubmitError({
      fieldErrors: { password: "E-mail ou senha não conferem." },
    });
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
  );
}

function SignInScreen() {
  return (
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
  );
}
```

**Onde a tela muda.** O painel lateral aparece a partir de `md` (768px) neste exemplo (`asideHide`); o padrão da peça é `lg` (1024px). Abaixo disso fica só a coluna do formulário, centrada na altura da tela, com 16px de margem. A coluna tem 24rem (`size="sm"`) em qualquer largura.

## 1. A tela

O `AuthLayout` fica fora do `AppShell`: é a rota de entrar inteira. O `title` é o `h1` e dá nome ao `<main>`; `brand`, `description`, `footer` e `legal` são os textos em volta do formulário, e `actions` é o canto do topo. Um `<a>` (ou o link do seu roteador) dentro deles já sai com a cor de link do tema.

```tsx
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
```

## 2. O formulário

O schema Zod valida e dá as mensagens. A senha é o campo `secret` com `revealable` (o botão de mostrar), e o `autoComplete` de cada campo deixa o gerenciador de senhas preencher. O link "Esqueci a senha" vai no `hint` da senha, ao lado do campo a que ele se refere.

```tsx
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
```

## 3. O erro do servidor

Enquanto o `onSubmit` não termina, o botão fica em andamento sozinho. Quando o servidor recusa, o `onSubmit` lança um `FormSubmitError`: a mensagem aparece no campo, o foco vai para ele e o leitor de tela a anuncia. Não diga qual dos dois está errado, o e-mail ou a senha.

```tsx
throw new FormSubmitError({
  fieldErrors: { password: "E-mail ou senha não conferem." },
});
```

## Próximos passos

Criar conta, recuperar a senha com a confirmação de e-mail enviado e o código de verificação estão na página do [AuthLayout](https://geminexus.github.io/Reactify/componentes/auth-layout.md).
