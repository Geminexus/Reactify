# AuthLayout

A tela centrada fora do app: entrar, criar conta, recuperar senha, convite. Marca, título, formulário e a linha de troca numa coluna estreita, com painel lateral opcional.

```tsx
import { AuthLayout } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` (obrigatória) | `ReactNode` | — | O título da tela ("Entrar", "Criar conta"): o `h1` da página (`headingLevel`). |
| `description` | `ReactNode` | — | Uma frase de apoio abaixo do título. |
| `children` | `ReactNode` | — | O formulário: um `FormBuilder`, campos soltos, botões de entrada social. |
| `brand` | `ReactNode` | — | A marca (logo e nome), acima do título. |
| `brandHref` | `string` | — | Destino da marca (a página inicial do site): com ele, a marca é um link do app, pelo `linkRenderer` do `KitProvider`. |
| `footer` | `ReactNode` | — | A linha de troca abaixo do formulário ("Não tem conta? Criar uma"). |
| `legal` | `ReactNode` | — | O rodapé da tela: termos de uso, privacidade, ajuda. |
| `actions` | `ReactNode` | — | O canto do topo: `ThemeToggle`, seletor de idioma, "Voltar ao site". |
| `aside` | `ReactNode` | — | O painel lateral: a marca em destaque, um depoimento, uma imagem do produto. Com ele, a tela vira duas colunas; onde o `asideHide` o esconde (no celular e no tablet, por padrão), fica só o formulário. |
| `asidePosition` | `"start" \| "end"` | `"end"` | O lado do painel lateral. Padrão: `"end"`. |
| `asideHide` (aceita breakpoint) | `HideValue` | `{ base: true, lg: false }` | Quando o painel lateral some, no formato do `hide` do kit, pela largura da tela. Padrão: `{ base: true, lg: false }` (aparece a partir de `lg`). @example asideHide="mobile" |
| `variant` | `"card" \| "plain"` | — | A superfície do formulário: `card` (cartão com borda e sombra) ou `plain` (direto no fundo da tela). Padrão: `card` sem painel lateral e `plain` com ele (a coluna já delimita o formulário). |
| `size` | `AuthLayoutSize` | `"sm"` | A largura da coluna do formulário: 24, 28 ou 32rem. Padrão: `"sm"`. |
| `align` | `"center" \| "start"` | `"center"` | O alinhamento da marca, do título, da linha de troca e do rodapé. Padrão: `"center"`. |
| `backdrop` | `"none" \| "grid" \| "dots" \| "glow"` | `"none"` | O desenho de fundo, que some para as bordas, como no `Hero`: `grid`, `dots` ou `glow`. Decorativo. Padrão: `"none"`. |
| `headingLevel` | `1 \| 2 \| 3` | `1` | O nível do título. Padrão: 1 (o título da página). |
| `background` | `ReactNode` | — | Um fundo próprio atrás de tudo (uma imagem, uma ilustração), no lugar do `backdrop`. Decorativo: fica fora da leitura e do foco. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<AuthLayoutPart>` | — | Classes por parte (`authLayoutParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-variant` (`"card" | "plain"`): A superfície do formulário em vigor (`variant`).
  - `data-align` (`"center" | "start"`): O alinhamento da marca, do título e do rodapé (`align`).
  - `data-aside` (`"start" | "end"`): Há painel lateral (`aside`), e de que lado (`asidePosition`).
  - `data-backdrop` (`"none" | "grid" | "dots" | "glow"`): O desenho de fundo (`backdrop`).
- `classNames.backdrop`
- `classNames.actions`
- `classNames.main`
- `classNames.panel`
- `classNames.brand`
- `classNames.header`
- `classNames.title`
- `classNames.description`
- `classNames.content`
- `classNames.footer`
- `classNames.legal`
- `classNames.aside`

Tipos do kit citados: [AuthLayoutPart](https://geminexus.github.io/Reactify/api/tipos/AuthLayoutPart.md), [AuthLayoutSize](https://geminexus.github.io/Reactify/api/tipos/AuthLayoutSize.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

## Anatomia

- `className`: Raiz
- `classNames.backdrop`: Desenho de fundo
- `classNames.actions`: Ações do canto
- `classNames.main`: Coluna do formulário (main)
- `classNames.panel`: Superfície do formulário
- `classNames.brand`: Marca
- `classNames.header`: Cabeçalho
- `classNames.title`: Título (h1)
- `classNames.description`: Descrição
- `classNames.content`: Conteúdo (children)
- `classNames.footer`: Linha de troca
- `classNames.legal`: Rodapé de termos
- `classNames.aside`: Painel lateral (aside)

## Guia

### Props

#### Entrar

O mínimo é o `title` e o formulário em `children`. `brand` põe a marca acima do título (com `brandHref`, ela é o link do app), `description` explica em uma frase, `footer` é a linha de troca para a outra tela e `legal`, o rodapé de termos. `actions` fica no canto do topo: o `ThemeToggle`, o idioma, um "Voltar ao site". Um `<a>` na descrição, no formulário (a ajuda de um campo), no `footer` e no `legal` já sai com a cor de link do tema e o contorno de foco do kit, sem classe sua. O botão de enviar ocupa a largura por `slotProps.submitButton` do `FormBuilder`.

```tsx title="entrar.tsx"
import { AuthLayout, FormBuilder, ThemeToggle, toast } from "@geminexus/reactify";
import { z } from "zod";

import { Marca } from "./marca";

const schema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
  remember: z.boolean().optional(),
});

function SignIn() {
  return (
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
  );
}
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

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
```

#### Largura e formulário longo

`size` é a largura da coluna: `"sm"`, `"md"`, `"lg"` (24, 28 e 32rem; padrão `"sm"`). Criar conta pede mais campos: com `md`, dois deles ficam lado a lado pelo `colSpan` e voltam a um por linha no celular. A tela ocupa a altura do aparelho e centra o cartão; quando o formulário passa dela, a tela inteira rola desde o topo, sem cortar o título.

```tsx title="criar-conta.tsx"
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

function SignUp() {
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
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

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
```

#### Painel lateral

`aside` divide a tela em duas colunas: o formulário e um painel para a marca, um depoimento ou uma imagem do produto. `asidePosition` é `"start"`, `"end"` (padrão `"end"`). O painel some pela largura da tela, no formato do `hide` do kit (`asideHide`): por padrão aparece a partir de `lg` (1024px) e, abaixo, fica só o formulário; veja no Tablet e no Celular, pela barra do exemplo. Com painel, a superfície padrão é `plain` e o `align="start"` alinha marca e título à esquerda.

```tsx title="duas-colunas.tsx"
import { AuthLayout, FormBuilder, Testimonial, toast } from "@geminexus/reactify";
import { z } from "zod";

import { Marca } from "./marca";

const schema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

function SplitSignIn() {
  return (
    <AuthLayout
      align="start"
      brand={<Marca />}
      title="Entrar"
      description="Acesse o painel de pedidos da sua loja."
      // O padrão mostra o painel a partir de `lg` (1024px); aqui, a partir de
      // `md`, para ele aparecer na moldura Desktop do exemplo.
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
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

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
```

#### Superfície e desenho de fundo

`variant` é a superfície do formulário: `"card"`, `"plain"`. Sem `aside`, o padrão é o cartão; com ele, o formulário fica direto no fundo. `backdrop` é o desenho atrás de tudo, o mesmo do `Hero`: `"none"`, `"grid"`, `"dots"`, `"glow"` (padrão `"none"`), só com tokens do tema e fora do leitor de tela. Para uma imagem ou ilustração sua, `background` recebe o nó e ocupa a tela inteira.

```tsx title="fundos.tsx"
import { AuthLayout, Button, ButtonToggle } from "@geminexus/reactify";
import { useState } from "react";

import { Marca } from "./marca";

type Backdrop = "grid" | "dots" | "glow";

function Backdrops() {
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
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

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
```

### Exemplos

#### Recuperar a senha, com o e-mail enviado

Duas telas no mesmo componente: o pedido e a confirmação. Depois do envio, o `title` e a `description` mudam, a `brand` vira o ícone de sucesso e o formulário dá lugar a uma ação só. Envie um e-mail para ver.

```tsx title="recuperar-senha.tsx"
import { AuthLayout, Button, FormBuilder } from "@geminexus/reactify";
import { ArrowLeftIcon, MailCheckIcon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

const schema = z.object({ email: z.email("Informe um e-mail válido.") });

function ForgotPassword() {
  // O e-mail para onde o link foi; `null` enquanto a pessoa não pediu.
  const [sentTo, setSentTo] = useState<string | null>(null);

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
```

#### Código de verificação

O campo `otp` do `FormBuilder` com `submitOnComplete`: preenchida a última casa, o formulário envia sozinho. A linha de troca leva o reenvio.

```tsx title="codigo.tsx"
import { AuthLayout, FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  code: z.string().length(6, "Digite os 6 dígitos do código."),
});

function VerifyCode() {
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
```

#### Entrada pela conta da empresa e por link

O `children` é livre: botões de entrada (`Button block`), um `Divider` com rótulo e o formulário de e-mail. O espaço entre eles é o da coluna (16px), sem classe.

```tsx title="social.tsx"
import { AuthLayout, Button, Divider, FormBuilder, toast } from "@geminexus/reactify";
import { Building2Icon, KeyRoundIcon } from "lucide-react";
import { z } from "zod";

import { Marca } from "./marca";

const schema = z.object({ email: z.email("Informe um e-mail válido.") });

function SocialSignIn() {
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
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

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
```

## Acessibilidade

- O título é o `h1` da tela (`headingLevel`, padrão `1`) e dá nome ao `<main>`, o único da página. O painel lateral é um `<aside>` e o `legal`, um `<footer>`.
- A ordem de leitura e do Tab é a da tela: ações do canto, marca, título, descrição, formulário, linha de troca e termos. O painel lateral vem antes ou depois da coluna conforme o `asidePosition`.
- A peça não move o foco: o primeiro campo recebe o foco pelo `autoFocus` do app, quando fizer sentido (no celular, ele abre o teclado sobre a tela).
- O desenho de fundo e o `background` são decorativos (`aria-hidden`) e não recebem clique. Imagem com informação vai no `aside`, com `alt`.
- Onde o painel lateral some, ele sai também do leitor de tela (`display: none`): o que só existe nele não pode ser necessário para entrar.

## Quando usar e quando não usar

Use para as telas fora do app: entrar, criar conta, recuperar senha, aceitar convite, confirmar código, um primeiro passo de configuração.

- Para as telas de dentro do app, com navegação, use o **AppShell** com a **Page**.
- Para um formulário curto sobre a tela atual, use o **FormDialog**.
- Para a abertura de uma página de apresentação, use o **Hero**.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [Hero](https://geminexus.github.io/Reactify/componentes/hero.md)
- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
- [Testimonial](https://geminexus.github.io/Reactify/componentes/testimonial.md)
