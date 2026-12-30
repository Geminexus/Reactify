import{a as e}from"./components-CsAIZYM2.js";import{Nn as t}from"./base-ui-DhyQ_J3G.js";import{n}from"./lib-CfRc5yw9.js";import{r}from"./define-C6gg7Qwt.js";import{t as i}from"./doc-example-D3e4eLkC.js";var a=t(),o=`import {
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
`,s={toc:[{id:`entrar`,title:`Entrar`,level:3},{id:`1-a-tela`,title:`1. A tela`,level:2},{id:`2-o-formulário`,title:`2. O formulário`,level:2},{id:`3-o-erro-do-servidor`,title:`3. O erro do servidor`,level:2},{id:`próximos-passos`,title:`Próximos passos`,level:2}]};function c(e){let t={a:`a`,code:`code`,h2:`h2`,p:`p`,pre:`pre`,strong:`strong`,...n(),...e.components};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsxs)(t.p,{children:[`A tela que vem antes do app: e-mail, senha e o caminho para quem esqueceu a senha ou ainda não tem conta. Envie vazio para ver as mensagens, uma senha errada para ver o erro do servidor no campo e `,(0,a.jsx)(t.code,{children:`aurora123`}),` para entrar.`]}),`
`,(0,a.jsx)(i,{title:`Entrar`,example:r(`receita-entrar-tela`,{"tela.tsx":o},{layout:`app`}),id:`entrar`}),`
`,(0,a.jsxs)(t.p,{children:[(0,a.jsx)(t.strong,{children:`Onde a tela muda.`}),` O painel lateral aparece a partir de `,(0,a.jsx)(t.code,{children:`md`}),` (768px) neste exemplo (`,(0,a.jsx)(t.code,{children:`asideHide`}),`); o padrão da peça é `,(0,a.jsx)(t.code,{children:`lg`}),` (1024px). Abaixo disso fica só a coluna do formulário, centrada na altura da tela, com 16px de margem. A coluna tem 24rem (`,(0,a.jsx)(t.code,{children:`size="sm"`}),`) em qualquer largura.`]}),`
`,(0,a.jsx)(t.h2,{id:`1-a-tela`,children:`1. A tela`}),`
`,(0,a.jsxs)(t.p,{children:[`O `,(0,a.jsx)(t.code,{children:`AuthLayout`}),` fica fora do `,(0,a.jsx)(t.code,{children:`AppShell`}),`: é a rota de entrar inteira. O `,(0,a.jsx)(t.code,{children:`title`}),` é o `,(0,a.jsx)(t.code,{children:`h1`}),` e dá nome ao `,(0,a.jsx)(t.code,{children:`<main>`}),`; `,(0,a.jsx)(t.code,{children:`brand`}),`, `,(0,a.jsx)(t.code,{children:`description`}),`, `,(0,a.jsx)(t.code,{children:`footer`}),` e `,(0,a.jsx)(t.code,{children:`legal`}),` são os textos em volta do formulário, e `,(0,a.jsx)(t.code,{children:`actions`}),` é o canto do topo. Um `,(0,a.jsx)(t.code,{children:`<a>`}),` (ou o link do seu roteador) dentro deles já sai com a cor de link do tema.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`<AuthLayout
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
`})}),`
`,(0,a.jsx)(t.h2,{id:`2-o-formulário`,children:`2. O formulário`}),`
`,(0,a.jsxs)(t.p,{children:[`O schema Zod valida e dá as mensagens. A senha é o campo `,(0,a.jsx)(t.code,{children:`secret`}),` com `,(0,a.jsx)(t.code,{children:`revealable`}),` (o botão de mostrar), e o `,(0,a.jsx)(t.code,{children:`autoComplete`}),` de cada campo deixa o gerenciador de senhas preencher. O link "Esqueci a senha" vai no `,(0,a.jsx)(t.code,{children:`hint`}),` da senha, ao lado do campo a que ele se refere.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`<FormBuilder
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
`})}),`
`,(0,a.jsx)(t.h2,{id:`3-o-erro-do-servidor`,children:`3. O erro do servidor`}),`
`,(0,a.jsxs)(t.p,{children:[`Enquanto o `,(0,a.jsx)(t.code,{children:`onSubmit`}),` não termina, o botão fica em andamento sozinho. Quando o servidor recusa, o `,(0,a.jsx)(t.code,{children:`onSubmit`}),` lança um `,(0,a.jsx)(t.code,{children:`FormSubmitError`}),`: a mensagem aparece no campo, o foco vai para ele e o leitor de tela a anuncia. Não diga qual dos dois está errado, o e-mail ou a senha.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`throw new FormSubmitError({
  fieldErrors: { password: "E-mail ou senha não conferem." },
});
`})}),`
`,(0,a.jsx)(t.h2,{id:`próximos-passos`,children:`Próximos passos`}),`
`,(0,a.jsxs)(t.p,{children:[`Criar conta, recuperar a senha com a confirmação de e-mail enviado e o código de verificação estão na página do `,(0,a.jsx)(t.a,{href:`/componentes/auth-layout`,children:`AuthLayout`}),`.`]})]})}var l=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,a.jsx)(t,{...e,children:(0,a.jsx)(c,{...e})}):c(e)});export{l as default,s as handle};