import { Button, Chip, Hero, heroParts, type HeroProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import boasVindas from "../../../examples/hero/boas-vindas.example.tsx?raw";
import centrado from "../../../examples/hero/centrado.example.tsx?raw";
import fundos from "../../../examples/hero/fundos.example.tsx?raw";
import ladoALado from "../../../examples/hero/lado-a-lado.example.tsx?raw";
import { SalesPanel } from "../../../examples/hero/painel";
import painel from "../../../examples/hero/painel.tsx?raw";
import soTexto from "../../../examples/hero/so-texto.example.tsx?raw";

// O Uso desenha a abertura num quadro pequeno: título em `h2` (o `h1` é o da página do site)
// e no tamanho de seção, porque o papel `hero` segue a tela, não o quadro.
function AberturaDoUso(props: Pick<HeroProps, "layout" | "backdrop" | "media">) {
  return (
    <Hero
      {...props}
      headingLevel={2}
      className="rounded-xl border border-border"
      classNames={{ container: "py-12", title: "text-section" }}
      eyebrow="Gestão para lojas"
      title="Venda mais, com menos planilha"
      description="Pedidos, estoque e faturas num só lugar."
      actions={
        <Button variant="flat" color="primary" href="/cadastro">
          Começar grátis
        </Button>
      }
    />
  );
}

export default defineComponentDoc({
  name: "Hero",
  slug: "hero",
  category: "apresentacao",
  summary:
    "A abertura de uma página de apresentação: rótulo, título grande, descrição, ações e a mídia, centrados ou lado a lado, com um desenho de fundo opcional.",
  thumbnail: (
    <Hero
      headingLevel={3}
      backdrop="grid"
      className="w-[34rem] rounded-xl border border-border"
      classNames={{ container: "py-10", title: "text-section" }}
      eyebrow={
        <Chip variant="tonal" color="primary" density="compact">
          Novo
        </Chip>
      }
      title="Venda mais, com menos planilha"
      description="Pedidos, estoque e faturas num só lugar."
      actions={
        <>
          <Button variant="flat" color="primary">
            Começar grátis
          </Button>
          <Button variant="outlined">Ver demonstração</Button>
        </>
      }
    />
  ),
  thumbnailScale: 0.45,
  usage: {
    component: AberturaDoUso,
    codeProps: {
      eyebrow: '"Gestão para lojas"',
      title: '"Venda mais, com menos planilha"',
      description: '"Pedidos, estoque e faturas num só lugar."',
      actions: '<Button variant="flat" color="primary" href="/cadastro">Começar grátis</Button>',
    },
    controls: [
      { prop: "layout", kind: "segment", options: ["center", "split"] },
      {
        prop: "backdrop",
        kind: "segment",
        options: ["none", "grid", "dots", "glow"],
        initial: "grid",
      },
      { prop: "media", kind: "switch", on: { value: <SalesPanel />, code: "<SalesPanel />" } },
    ],
  },
  api: ["Hero"],
  anatomy: {
    parts: heroParts,
    labels: {
      root: "Raiz (section)",
      backdrop: "Desenho de fundo",
      container: "Contêiner de largura",
      body: "Coluna de texto",
      eyebrow: "Rótulo",
      title: "Título (h1 a h3)",
      description: "Descrição",
      actions: "Ações",
      note: "Nota",
      media: "Mídia",
    },
    render: (classNames) => (
      <Hero
        headingLevel={2}
        layout="split"
        backdrop="dots"
        classNames={{
          ...classNames,
          container: `py-10 ${classNames.container ?? ""}`,
          title: `text-section ${classNames.title ?? ""}`,
        }}
        eyebrow="Gestão para lojas"
        title="Venda mais, com menos planilha"
        description="Pedidos, estoque e faturas num só lugar."
        actions={
          <Button variant="flat" color="primary">
            Começar grátis
          </Button>
        }
        note="14 dias grátis."
        media={<div className="h-40 rounded-lg bg-muted" />}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Centrado",
        text: '`layout` é <ApiValues of="Hero.layout" /> (padrão <ApiDefault of="Hero.layout" />). No centrado, o texto fica no meio e a `media` vem embaixo. `eyebrow` recebe um texto ou um nó (um `Chip` de novidade), `actions` leva a ação principal e, no máximo, uma secundária, e `note` é a linha pequena que tira a última objeção.',
        example: exampleRef(
          "hero-centrado",
          { "centrado.tsx": centrado, "painel.tsx": painel },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Lado a lado",
        text: '`layout="split"` põe o texto à esquerda e a mídia à direita, com a mesma largura. Quando o contêiner estreita (abaixo do breakpoint `lg` do contêiner, 1024px), a mídia desce para baixo do texto: veja no Tablet e no Celular, pela barra do exemplo.',
        example: exampleRef(
          "hero-lado-a-lado",
          { "lado-a-lado.tsx": ladoALado, "painel.tsx": painel },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Desenho de fundo",
        text: '`backdrop` é <ApiValues of="Hero.backdrop" /> (padrão <ApiDefault of="Hero.backdrop" />). Os três usam só os tokens do tema, somem para as bordas e são decorativos: ficam fora do leitor de tela. Um por página.',
        example: exampleRef("hero-fundos", { "fundos.tsx": fundos }, "wide"),
      },
      {
        title: "Só texto e largura",
        text: 'Sem `media`, o `Hero` é a abertura de uma página interna (preços, contato). `width` é a largura do conteúdo, a mesma do `Container`: <ApiValues of="Hero.width" /> (padrão <ApiDefault of="Hero.width" />).',
        example: exampleRef("hero-so-texto", { "so-texto.tsx": soTexto }, "wide"),
      },
    ],
    examples: [
      {
        title: "Boas-vindas dentro do app",
        text: "O `Hero` também abre uma tela do app: os primeiros passos de uma conta nova. O título desce para `h2` (`headingLevel`), e `classNames` reduz o respiro (`container`) e o tamanho do título (`title`) para a escala de uma tela de trabalho. A mídia é um `Card` com as etapas.",
        example: exampleRef(
          "hero-boas-vindas",
          { "boas-vindas.tsx": boasVindas },
          { layout: "app", height: "content" },
        ),
      },
    ],
  },
  a11y: {
    notes: [
      'O título é o `h1` da página por padrão (`headingLevel`, padrão <ApiDefault of="Hero.headingLevel" />). Com outro `h1` na tela (a `Page` de um app), passe 2 ou 3.',
      "O desenho de fundo é decorativo (`aria-hidden`) e não recebe clique.",
      "A ordem de leitura é a da tela: rótulo, título, descrição, ações, nota e mídia. No lado a lado empilhado, o texto vem antes da mídia.",
      "A mídia é conteúdo do app: imagem leva `alt`, e peça viva que só ilustra pode ficar fora do Tab.",
    ],
  },
  related: ["Section", "Feature", "Reveal"],
  whenToUse:
    "Use para abrir uma página de apresentação, uma página interna de marketing (preços, contato) ou a tela de boas-vindas de um app.\n\n- Para as faixas seguintes da página (recursos, preços, chamada final), use a **Section**.\n- Para o cabeçalho de uma tela de trabalho, com título e ações, use a **Page**.\n- Para uma tela sem dados, com uma ação, use o vazio do **QueryState**.",
});
