import{n as e,t}from"./auth-layout-sy2aS--2.js";import{t as n}from"./button-CXMxEZHT.js";import{t as r}from"./testimonial-BAscp9nk.js";import{r as i,t as a}from"./define-C6gg7Qwt.js";import{t as o}from"./marca-DXz43Ngm.js";import{Nn as s}from"./base-ui-DhyQ_J3G.js";var c=`import { AuthLayout, FormBuilder, toast } from "@geminexus/reactify";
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
`,l=`import { AuthLayout, FormBuilder, toast } from "@geminexus/reactify";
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
          toast.success(\`Conta da \${values.store} criada\`);
        }}
      />
    </AuthLayout>
  );
}
`,u=`import { AuthLayout, FormBuilder, Testimonial, toast } from "@geminexus/reactify";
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
      // O padrão mostra o painel a partir de \`lg\` (1024px); aqui, a partir de
      // \`md\`, para ele aparecer na moldura Desktop do exemplo.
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
`,d=`import { AuthLayout, FormBuilder, ThemeToggle, toast } from "@geminexus/reactify";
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
          toast.success(\`Bem-vinda de volta, \${values.email}\`);
        }}
      />
    </AuthLayout>
    // #endregion
  );
}
`,f=`import { AuthLayout, Button, ButtonToggle } from "@geminexus/reactify";
import { useState } from "react";

import { Marca } from "./marca";

type Backdrop = "grid" | "dots" | "glow";

export default function Backdrops() {
  const [backdrop, setBackdrop] = useState<Backdrop>("grid");
  return (
    <AuthLayout
      backdrop={backdrop}
      brand={<Marca />}
      title="Convite para a Loja Aurora"
      description="Marina Duarte convidou você para a equipe de atendimento."
      actions={
        <ButtonToggle
          label="Desenho de fundo"
          mandatory
          value={[backdrop]}
          onValueChange={([value]) => setBackdrop(value as Backdrop)}
          items={[
            { value: "grid", label: "grid" },
            { value: "dots", label: "dots" },
            { value: "glow", label: "glow" },
          ]}
        />
      }
      footer="O convite vale até 3 de janeiro."
    >
      <Button block variant="flat" color="primary">
        Aceitar o convite
      </Button>
      <Button block variant="text">
        Recusar
      </Button>
    </AuthLayout>
  );
}
`,p=`import { StoreIcon } from "lucide-react";

/** A marca das telas de exemplo: o ícone num quadro da cor primária e o nome. */
export function Marca() {
  return (
    <>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground [&_svg]:size-4">
        <StoreIcon aria-hidden />
      </span>
      Loja Aurora
    </>
  );
}
`,m=`import { AuthLayout, Button, FormBuilder } from "@geminexus/reactify";
import { ArrowLeftIcon, MailCheckIcon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ email: z.email("Informe um e-mail válido.") });

export default function ForgotPassword() {
  // O e-mail para onde o link foi; \`null\` enquanto a pessoa não pediu.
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
`,h=`import { AuthLayout, Button, Divider, FormBuilder, toast } from "@geminexus/reactify";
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
          toast.success(\`Link enviado para \${values.email}\`);
        }}
      />
    </AuthLayout>
  );
}
`,g=s(),_=`min-h-0 rounded-xl border border-border`;function v(){return(0,g.jsx)(r,{quote:`O fechamento do mês, que levava dois dias, sai em uma tarde.`,name:`Marina Duarte`,role:`Sócia da Empório Duarte`})}function y(e){return(0,g.jsx)(t,{...e,headingLevel:2,className:_,classNames:{main:`py-10`},asideHide:!1,brand:(0,g.jsx)(o,{}),title:`Entrar`,description:`Acesse o painel de pedidos da sua loja.`,footer:(0,g.jsxs)(g.Fragment,{children:[`Não tem conta? `,(0,g.jsx)(`a`,{href:`#criar-conta`,children:`Criar uma`})]}),children:(0,g.jsx)(n,{block:!0,variant:`flat`,color:`primary`,children:`Continuar com e-mail`})})}var b=a({name:`AuthLayout`,slug:`auth-layout`,category:`casca`,summary:`A tela centrada fora do app: entrar, criar conta, recuperar senha, convite. Marca, título, formulário e a linha de troca numa coluna estreita, com painel lateral opcional.`,thumbnail:(0,g.jsx)(t,{headingLevel:3,backdrop:`grid`,className:`min-h-0 w-[30rem] rounded-xl border border-border`,classNames:{main:`py-8`},brand:(0,g.jsx)(o,{}),title:`Entrar`,description:`Acesse o painel de pedidos da sua loja.`,footer:`Não tem conta? Criar uma`,children:(0,g.jsx)(n,{block:!0,variant:`flat`,color:`primary`,children:`Continuar com e-mail`})}),thumbnailScale:.5,usage:{component:y,codeProps:{brand:`<Marca />`,title:`"Entrar"`,description:`"Acesse o painel de pedidos da sua loja."`,footer:`<>Não tem conta? <a href="/criar-conta">Criar uma</a></>`},children:`<Button block variant="flat" color="primary">Continuar com e-mail</Button>`,controls:[{prop:`variant`,kind:`segment`,options:[`card`,`plain`]},{prop:`align`,kind:`segment`,options:[`center`,`start`]},{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`]},{prop:`backdrop`,kind:`segment`,options:[`none`,`grid`,`dots`,`glow`]},{prop:`aside`,kind:`switch`,on:{value:(0,g.jsx)(v,{}),code:`<Depoimento />`}}]},api:[`AuthLayout`],anatomy:{parts:e,labels:{root:`Raiz (a tela)`,backdrop:`Desenho de fundo`,actions:`Ações do canto`,main:`Coluna do formulário (main)`,panel:`Superfície do formulário`,brand:`Marca`,header:`Cabeçalho`,title:`Título (h1)`,description:`Descrição`,content:`Conteúdo (children)`,footer:`Linha de troca`,legal:`Rodapé de termos`,aside:`Painel lateral (aside)`},render:e=>(0,g.jsx)(t,{headingLevel:2,backdrop:`dots`,variant:`card`,asideHide:!1,className:_,classNames:{...e,main:`py-10 ${e.main??``}`},brand:(0,g.jsx)(o,{}),title:`Entrar`,description:`Acesse o painel de pedidos.`,actions:(0,g.jsx)(n,{size:`sm`,variant:`text`,children:`Ajuda`}),footer:`Não tem conta? Criar uma`,legal:`Ao entrar, você aceita os termos de uso.`,aside:(0,g.jsx)(v,{}),children:(0,g.jsx)(n,{block:!0,variant:`flat`,color:`primary`,children:`Continuar`})})},guide:{props:[{title:`Entrar`,text:'O mínimo é o `title` e o formulário em `children`. `brand` põe a marca acima do título (com `brandHref`, ela é o link do app), `description` explica em uma frase, `footer` é a linha de troca para a outra tela e `legal`, o rodapé de termos. `actions` fica no canto do topo: o `ThemeToggle`, o idioma, um "Voltar ao site". Um `<a>` na descrição, no formulário (a ajuda de um campo), no `footer` e no `legal` já sai com a cor de link do tema e o contorno de foco do kit, sem classe sua. O botão de enviar ocupa a largura por `slotProps.submitButton` do `FormBuilder`.',example:i(`auth-layout-entrar`,{"entrar.tsx":d,"marca.tsx":p},{layout:`app`})},{title:`Largura e formulário longo`,text:'`size` é a largura da coluna: `"sm"`, `"md"`, `"lg"` (24, 28 e 32rem; padrão `"sm"`). Criar conta pede mais campos: com `md`, dois deles ficam lado a lado pelo `colSpan` e voltam a um por linha no celular. A tela ocupa a altura do aparelho e centra o cartão; quando o formulário passa dela, a tela inteira rola desde o topo, sem cortar o título.',example:i(`auth-layout-criar-conta`,{"criar-conta.tsx":l,"marca.tsx":p},{layout:`app`})},{title:`Painel lateral`,text:'`aside` divide a tela em duas colunas: o formulário e um painel para a marca, um depoimento ou uma imagem do produto. `asidePosition` é `"start"`, `"end"` (padrão `"end"`). O painel some pela largura da tela, no formato do `hide` do kit (`asideHide`): por padrão aparece a partir de `lg` (1024px) e, abaixo, fica só o formulário; veja no Tablet e no Celular, pela barra do exemplo. Com painel, a superfície padrão é `plain` e o `align="start"` alinha marca e título à esquerda.',example:i(`auth-layout-duas-colunas`,{"duas-colunas.tsx":u,"marca.tsx":p},{layout:`app`})},{title:`Superfície e desenho de fundo`,text:'`variant` é a superfície do formulário: `"card"`, `"plain"`. Sem `aside`, o padrão é o cartão; com ele, o formulário fica direto no fundo. `backdrop` é o desenho atrás de tudo, o mesmo do `Hero`: `"none"`, `"grid"`, `"dots"`, `"glow"` (padrão `"none"`), só com tokens do tema e fora do leitor de tela. Para uma imagem ou ilustração sua, `background` recebe o nó e ocupa a tela inteira.',example:i(`auth-layout-fundos`,{"fundos.tsx":f,"marca.tsx":p},{layout:`app`})}],examples:[{title:`Recuperar a senha, com o e-mail enviado`,text:"Duas telas no mesmo componente: o pedido e a confirmação. Depois do envio, o `title` e a `description` mudam, a `brand` vira o ícone de sucesso e o formulário dá lugar a uma ação só. Envie um e-mail para ver.",example:i(`auth-layout-recuperar-senha`,{"recuperar-senha.tsx":m},{layout:`app`})},{title:`Código de verificação`,text:"O campo `otp` do `FormBuilder` com `submitOnComplete`: preenchida a última casa, o formulário envia sozinho. A linha de troca leva o reenvio.",example:i(`auth-layout-codigo`,{"codigo.tsx":c},{layout:`app`})},{title:`Entrada pela conta da empresa e por link`,text:"O `children` é livre: botões de entrada (`Button block`), um `Divider` com rótulo e o formulário de e-mail. O espaço entre eles é o da coluna (16px), sem classe.",example:i(`auth-layout-social`,{"social.tsx":h,"marca.tsx":p},{layout:`app`})}]},a11y:{notes:["O título é o `h1` da tela (`headingLevel`, padrão `1`) e dá nome ao `<main>`, o único da página. O painel lateral é um `<aside>` e o `legal`, um `<footer>`.","A ordem de leitura e do Tab é a da tela: ações do canto, marca, título, descrição, formulário, linha de troca e termos. O painel lateral vem antes ou depois da coluna conforme o `asidePosition`.","A peça não move o foco: o primeiro campo recebe o foco pelo `autoFocus` do app, quando fizer sentido (no celular, ele abre o teclado sobre a tela).","O desenho de fundo e o `background` são decorativos (`aria-hidden`) e não recebem clique. Imagem com informação vai no `aside`, com `alt`.","Onde o painel lateral some, ele sai também do leitor de tela (`display: none`): o que só existe nele não pode ser necessário para entrar."]},related:[`FormBuilder`,`Hero`,`Page`,`Testimonial`],whenToUse:`Use para as telas fora do app: entrar, criar conta, recuperar senha, aceitar convite, confirmar código, um primeiro passo de configuração.

- Para as telas de dentro do app, com navegação, use o **AppShell** com a **Page**.
- Para um formulário curto sobre a tela atual, use o **FormDialog**.
- Para a abertura de uma página de apresentação, use o **Hero**.`});export{b as default};