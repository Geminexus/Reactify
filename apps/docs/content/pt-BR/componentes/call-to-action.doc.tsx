import { CallToAction, callToActionParts, type CallToActionProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import centrada from "../../../examples/call-to-action/centrada.example.tsx?raw";
import comEmail from "../../../examples/call-to-action/com-email.example.tsx?raw";
import cores from "../../../examples/call-to-action/cores.example.tsx?raw";
import dividida from "../../../examples/call-to-action/dividida.example.tsx?raw";
import faixa from "../../../examples/call-to-action/faixa.example.tsx?raw";
import painel from "../../../examples/call-to-action/painel.tsx?raw";

const actions = [
  { label: "Começar grátis", href: "/cadastro" },
  { label: "Falar com vendas", href: "/contato" },
];

// O Uso desenha a chamada num quadro: título em `h3` (a página do site já tem os dela).
function ChamadaDoUso(props: Pick<CallToActionProps, "layout" | "variant" | "color" | "backdrop">) {
  return (
    <CallToAction
      {...props}
      headingLevel={3}
      classNames={{ panel: "py-10" }}
      title="Pronto para fechar o mês mais cedo?"
      description="Crie a conta em dois minutos e importe o catálogo hoje."
      actions={actions}
    />
  );
}

export default defineComponentDoc({
  name: "CallToAction",
  slug: "call-to-action",
  category: "apresentacao",
  summary:
    "A faixa de chamada no fim da página: o convite, uma frase e as ações, num painel destacado ou de ponta a ponta, centrada ou dividida com uma imagem.",
  thumbnail: (
    <CallToAction
      headingLevel={3}
      color="primary"
      className="w-[36rem]"
      classNames={{ panel: "py-10" }}
      title="Pronto para fechar o mês mais cedo?"
      description="Crie a conta em dois minutos."
      actions={actions}
    />
  ),
  thumbnailScale: 0.45,
  usage: {
    component: ChamadaDoUso,
    codeProps: {
      title: '"Pronto para fechar o mês mais cedo?"',
      description: '"Crie a conta em dois minutos e importe o catálogo hoje."',
      actions:
        '[{ label: "Começar grátis", href: "/cadastro" }, { label: "Falar com vendas", href: "/contato" }]',
    },
    controls: [
      { prop: "layout", kind: "segment", options: ["centered", "split"] },
      { prop: "variant", kind: "segment", options: ["card", "plain"] },
      { prop: "color", kind: "segment", options: ["neutral", "primary", "inverse"] },
      { prop: "backdrop", kind: "segment", options: ["none", "grid", "dots", "glow"] },
    ],
  },
  api: ["CallToAction"],
  anatomy: {
    parts: callToActionParts,
    labels: {
      root: "Raiz (section)",
      container: "Contêiner de largura",
      panel: "Painel",
      backdrop: "Desenho de fundo",
      body: "Coluna de texto",
      eyebrow: "Rótulo",
      title: "Título",
      description: "Descrição",
      actions: "Ações",
      action: "Botão de ação",
      content: "Conteúdo próprio (children)",
      note: "Nota",
      media: "Mídia",
    },
    render: (classNames) => (
      <CallToAction
        headingLevel={3}
        layout="split"
        backdrop="dots"
        classNames={{ ...classNames, panel: `py-10 ${classNames.panel ?? ""}` }}
        eyebrow="Comece hoje"
        title="Pronto para começar?"
        description="Crie a conta em dois minutos."
        actions={actions}
        note="Sem cartão de crédito."
        media={<div className="h-32 rounded-lg bg-muted" />}
      >
        <span className="text-meta text-muted-foreground">Mais de 2 mil lojas.</span>
      </CallToAction>
    ),
  },
  guide: {
    props: [
      {
        title: "Centrada, com as ações do kit",
        text: "`actions` recebe uma lista de `ActionConfig`, a mesma forma da barra e do menu: a primeira sai em destaque e as outras, em contorno. Com `href`, a ação é um link de verdade; com `onSelect` que devolve promessa, o botão fica em andamento sozinho. Se preferir desenhar os botões, `actions` também aceita um nó. `eyebrow` e `note` são as linhas pequenas de cima e de baixo.",
        example: exampleRef(
          "call-to-action-centrada",
          { "centrada.tsx": centrada },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Cor da superfície",
        text: '`color` é <ApiValues of="CallToAction.color" /> (padrão <ApiDefault of="CallToAction.color" />). `neutral` é o tonal neutro do tema. Na `primary`, a faixa usa a cor da marca e o conteúdo troca os papéis de cor por ela: o texto e o contorno usam a cor de contraste, e o botão em destaque fica claro com o texto na cor da marca, sempre no par AA do tema. `inverse` põe a faixa no tema escuro, qualquer que seja o da página.',
        example: exampleRef(
          "call-to-action-cores",
          { "cores.tsx": cores },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Dividida, com imagem",
        text: '`layout="split"` põe o texto de um lado e a `media` do outro; sem `media`, são as ações que vão para o outro lado. Abaixo do breakpoint `md` do contêiner (768px), tudo empilha na ordem de leitura: veja no Celular, pela barra do exemplo.',
        example: exampleRef(
          "call-to-action-dividida",
          { "dividida.tsx": dividida, "painel.tsx": painel },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Faixa de ponta a ponta e desenho de fundo",
        text: '`variant` é <ApiValues of="CallToAction.variant" /> (padrão <ApiDefault of="CallToAction.variant" />): `card` é o painel de cantos arredondados dentro das calhas da página; `plain` tira o painel, e a cor pinta a faixa inteira (no `neutral`, fica sem fundo). `backdrop` é o mesmo desenho do `Hero`: <ApiValues of="CallToAction.backdrop" />, decorativo e só com tokens.',
        example: exampleRef(
          "call-to-action-faixa",
          { "faixa.tsx": faixa },
          { layout: "app", height: "content" },
        ),
      },
    ],
    examples: [
      {
        title: "Com campo de e-mail",
        text: "O `children` recebe o formulário no lugar das ações (ou depois delas): um campo e um botão numa linha. O rótulo do campo continua à vista; a `note` tira a última objeção.",
        example: exampleRef(
          "call-to-action-com-email",
          { "com-email.tsx": comEmail },
          { layout: "app", height: "content" },
        ),
      },
    ],
  },
  a11y: {
    notes: [
      'A raiz é uma `section` nomeada pelo título, que é um `h2` por padrão (`headingLevel`, padrão <ApiDefault of="CallToAction.headingLevel" />).',
      "Na cor `primary` e na `inverse`, texto, contorno e botões usam os pares de contraste do tema: nada depende de classe do app para passar AA.",
      "O desenho de fundo é decorativo (`aria-hidden`) e não recebe clique.",
      "A ordem de leitura é a da tela: rótulo, título, descrição, ações, conteúdo, nota e mídia.",
    ],
  },
  related: ["Hero", "Section", "Footer"],
  whenToUse:
    "Use uma vez por página, perto do fim, para repetir o convite principal.\n\n- Para abrir a página, use o **Hero**.\n- Para uma faixa de conteúdo com título e grade (recursos, preços), use a **Section**.\n- Para um aviso dentro do app, com uma ação, use o **Alert**.",
});
