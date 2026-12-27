import {
  AuthLayout,
  authLayoutParts,
  Button,
  Testimonial,
  type AuthLayoutProps,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import codigo from "../../../examples/auth-layout/codigo.example.tsx?raw";
import criarConta from "../../../examples/auth-layout/criar-conta.example.tsx?raw";
import duasColunas from "../../../examples/auth-layout/duas-colunas.example.tsx?raw";
import entrar from "../../../examples/auth-layout/entrar.example.tsx?raw";
import fundos from "../../../examples/auth-layout/fundos.example.tsx?raw";
import { Marca } from "../../../examples/auth-layout/marca";
import marca from "../../../examples/auth-layout/marca.tsx?raw";
import recuperarSenha from "../../../examples/auth-layout/recuperar-senha.example.tsx?raw";
import social from "../../../examples/auth-layout/social.example.tsx?raw";

// No quadro do Uso e da Anatomia a tela não ocupa a altura do aparelho, e o
// título desce para `h2` (o `h1` é o da página do site).
const inFrame = "min-h-0 rounded-xl border border-border";

function Depoimento() {
  return (
    <Testimonial
      quote="O fechamento do mês, que levava dois dias, sai em uma tarde."
      name="Marina Duarte"
      role="Sócia da Empório Duarte"
    />
  );
}

function TelaDoUso(
  props: Pick<AuthLayoutProps, "variant" | "align" | "size" | "backdrop" | "aside">,
) {
  return (
    <AuthLayout
      {...props}
      headingLevel={2}
      className={inFrame}
      classNames={{ main: "py-10" }}
      // No quadro do Uso, o painel lateral aparece em qualquer largura de tela.
      asideHide={false}
      brand={<Marca />}
      title="Entrar"
      description="Acesse o painel de pedidos da sua loja."
      footer={
        <>
          Não tem conta? <a href="#criar-conta">Criar uma</a>
        </>
      }
    >
      <Button block variant="flat" color="primary">
        Continuar com e-mail
      </Button>
    </AuthLayout>
  );
}

export default defineComponentDoc({
  name: "AuthLayout",
  slug: "auth-layout",
  category: "casca",
  summary:
    "A tela centrada fora do app: entrar, criar conta, recuperar senha, convite. Marca, título, formulário e a linha de troca numa coluna estreita, com painel lateral opcional.",
  thumbnail: (
    <AuthLayout
      headingLevel={3}
      backdrop="grid"
      className="min-h-0 w-[30rem] rounded-xl border border-border"
      classNames={{ main: "py-8" }}
      brand={<Marca />}
      title="Entrar"
      description="Acesse o painel de pedidos da sua loja."
      footer="Não tem conta? Criar uma"
    >
      <Button block variant="flat" color="primary">
        Continuar com e-mail
      </Button>
    </AuthLayout>
  ),
  thumbnailScale: 0.5,
  usage: {
    component: TelaDoUso,
    codeProps: {
      brand: "<Marca />",
      title: '"Entrar"',
      description: '"Acesse o painel de pedidos da sua loja."',
      footer: '<>Não tem conta? <a href="/criar-conta">Criar uma</a></>',
    },
    children: '<Button block variant="flat" color="primary">Continuar com e-mail</Button>',
    controls: [
      { prop: "variant", kind: "segment", options: ["card", "plain"] },
      { prop: "align", kind: "segment", options: ["center", "start"] },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"] },
      { prop: "backdrop", kind: "segment", options: ["none", "grid", "dots", "glow"] },
      { prop: "aside", kind: "switch", on: { value: <Depoimento />, code: "<Depoimento />" } },
    ],
  },
  api: ["AuthLayout"],
  anatomy: {
    parts: authLayoutParts,
    labels: {
      root: "Raiz (a tela)",
      backdrop: "Desenho de fundo",
      actions: "Ações do canto",
      main: "Coluna do formulário (main)",
      panel: "Superfície do formulário",
      brand: "Marca",
      header: "Cabeçalho",
      title: "Título (h1)",
      description: "Descrição",
      content: "Conteúdo (children)",
      footer: "Linha de troca",
      legal: "Rodapé de termos",
      aside: "Painel lateral (aside)",
    },
    render: (classNames) => (
      <AuthLayout
        headingLevel={2}
        backdrop="dots"
        variant="card"
        asideHide={false}
        className={inFrame}
        classNames={{ ...classNames, main: `py-10 ${classNames.main ?? ""}` }}
        brand={<Marca />}
        title="Entrar"
        description="Acesse o painel de pedidos."
        actions={
          <Button size="sm" variant="text">
            Ajuda
          </Button>
        }
        footer="Não tem conta? Criar uma"
        legal="Ao entrar, você aceita os termos de uso."
        aside={<Depoimento />}
      >
        <Button block variant="flat" color="primary">
          Continuar
        </Button>
      </AuthLayout>
    ),
  },
  guide: {
    props: [
      {
        title: "Entrar",
        text: 'O mínimo é o `title` e o formulário em `children`. `brand` põe a marca acima do título (com `brandHref`, ela é o link do app), `description` explica em uma frase, `footer` é a linha de troca para a outra tela e `legal`, o rodapé de termos. `actions` fica no canto do topo: o `ThemeToggle`, o idioma, um "Voltar ao site". Um `<a>` na descrição, no formulário (a ajuda de um campo), no `footer` e no `legal` já sai com a cor de link do tema e o contorno de foco do kit, sem classe sua. O botão de enviar ocupa a largura por `slotProps.submitButton` do `FormBuilder`.',
        example: exampleRef(
          "auth-layout-entrar",
          { "entrar.tsx": entrar, "marca.tsx": marca },
          { layout: "app" },
        ),
      },
      {
        title: "Largura e formulário longo",
        text: '`size` é a largura da coluna: <ApiValues of="AuthLayout.size" /> (24, 28 e 32rem; padrão <ApiDefault of="AuthLayout.size" />). Criar conta pede mais campos: com `md`, dois deles ficam lado a lado pelo `colSpan` e voltam a um por linha no celular. A tela ocupa a altura do aparelho e centra o cartão; quando o formulário passa dela, a tela inteira rola desde o topo, sem cortar o título.',
        example: exampleRef(
          "auth-layout-criar-conta",
          { "criar-conta.tsx": criarConta, "marca.tsx": marca },
          { layout: "app" },
        ),
      },
      {
        title: "Painel lateral",
        text: '`aside` divide a tela em duas colunas: o formulário e um painel para a marca, um depoimento ou uma imagem do produto. `asidePosition` é <ApiValues of="AuthLayout.asidePosition" /> (padrão <ApiDefault of="AuthLayout.asidePosition" />). O painel some pela largura da tela, no formato do `hide` do kit (`asideHide`): por padrão aparece a partir de `lg` (1024px) e, abaixo, fica só o formulário; veja no Tablet e no Celular, pela barra do exemplo. Com painel, a superfície padrão é `plain` e o `align="start"` alinha marca e título à esquerda.',
        example: exampleRef(
          "auth-layout-duas-colunas",
          { "duas-colunas.tsx": duasColunas, "marca.tsx": marca },
          { layout: "app" },
        ),
      },
      {
        title: "Superfície e desenho de fundo",
        text: '`variant` é a superfície do formulário: <ApiValues of="AuthLayout.variant" />. Sem `aside`, o padrão é o cartão; com ele, o formulário fica direto no fundo. `backdrop` é o desenho atrás de tudo, o mesmo do `Hero`: <ApiValues of="AuthLayout.backdrop" /> (padrão <ApiDefault of="AuthLayout.backdrop" />), só com tokens do tema e fora do leitor de tela. Para uma imagem ou ilustração sua, `background` recebe o nó e ocupa a tela inteira.',
        example: exampleRef(
          "auth-layout-fundos",
          { "fundos.tsx": fundos, "marca.tsx": marca },
          { layout: "app" },
        ),
      },
    ],
    examples: [
      {
        title: "Recuperar a senha, com o e-mail enviado",
        text: "Duas telas no mesmo componente: o pedido e a confirmação. Depois do envio, o `title` e a `description` mudam, a `brand` vira o ícone de sucesso e o formulário dá lugar a uma ação só. Envie um e-mail para ver.",
        example: exampleRef(
          "auth-layout-recuperar-senha",
          { "recuperar-senha.tsx": recuperarSenha },
          { layout: "app" },
        ),
      },
      {
        title: "Código de verificação",
        text: "O campo `otp` do `FormBuilder` com `submitOnComplete`: preenchida a última casa, o formulário envia sozinho. A linha de troca leva o reenvio.",
        example: exampleRef("auth-layout-codigo", { "codigo.tsx": codigo }, { layout: "app" }),
      },
      {
        title: "Entrada pela conta da empresa e por link",
        text: "O `children` é livre: botões de entrada (`Button block`), um `Divider` com rótulo e o formulário de e-mail. O espaço entre eles é o da coluna (16px), sem classe.",
        example: exampleRef(
          "auth-layout-social",
          { "social.tsx": social, "marca.tsx": marca },
          { layout: "app" },
        ),
      },
    ],
  },
  a11y: {
    notes: [
      'O título é o `h1` da tela (`headingLevel`, padrão <ApiDefault of="AuthLayout.headingLevel" />) e dá nome ao `<main>`, o único da página. O painel lateral é um `<aside>` e o `legal`, um `<footer>`.',
      "A ordem de leitura e do Tab é a da tela: ações do canto, marca, título, descrição, formulário, linha de troca e termos. O painel lateral vem antes ou depois da coluna conforme o `asidePosition`.",
      "A peça não move o foco: o primeiro campo recebe o foco pelo `autoFocus` do app, quando fizer sentido (no celular, ele abre o teclado sobre a tela).",
      "O desenho de fundo e o `background` são decorativos (`aria-hidden`) e não recebem clique. Imagem com informação vai no `aside`, com `alt`.",
      "Onde o painel lateral some, ele sai também do leitor de tela (`display: none`): o que só existe nele não pode ser necessário para entrar.",
    ],
  },
  related: ["FormBuilder", "Hero", "Page", "Testimonial"],
  whenToUse:
    "Use para as telas fora do app: entrar, criar conta, recuperar senha, aceitar convite, confirmar código, um primeiro passo de configuração.\n\n- Para as telas de dentro do app, com navegação, use o **AppShell** com a **Page**.\n- Para um formulário curto sobre a tela atual, use o **FormDialog**.\n- Para a abertura de uma página de apresentação, use o **Hero**.",
});
