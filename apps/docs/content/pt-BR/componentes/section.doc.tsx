import { Button, Section, sectionParts, type SectionProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import cabecalho from "../../../examples/section/cabecalho.example.tsx?raw";
import centrado from "../../../examples/section/centrado.example.tsx?raw";
import chamadaFinal from "../../../examples/section/chamada-final.example.tsx?raw";
import orders from "../../../examples/section/orders.ts?raw";
import pagina from "../../../examples/section/pagina.example.tsx?raw";
import pedidosRecentes from "../../../examples/section/pedidos-recentes.example.tsx?raw";
import respiroELargura from "../../../examples/section/respiro-e-largura.example.tsx?raw";
import tons from "../../../examples/section/tons.example.tsx?raw";

// O Uso desenha uma faixa com cabeçalho completo e um bloco de conteúdo.
function FaixaDeRecursos(props: Pick<SectionProps, "align" | "tone" | "spacing">) {
  return (
    <Section
      {...props}
      eyebrow="Recursos"
      title="Tudo o que a loja precisa"
      description="Pedidos, estoque e entregas na mesma tela."
      actions={
        <Button variant="flat" color="primary">
          Criar conta
        </Button>
      }
    />
  );
}

export default defineComponentDoc({
  name: "Section",
  slug: "section",
  category: "casca",
  summary:
    "Faixa de página com rótulo, título, descrição, ações e conteúdo, no respiro e na largura certos: o bloco de uma página de apresentação ou de uma página longa de app.",
  thumbnail: (
    <div className="w-96">
      <Section
        tone="muted"
        spacing="sm"
        align="center"
        eyebrow="Recursos"
        title="Tudo o que a loja precisa"
        description="Pedidos, estoque e entregas na mesma tela."
        className="rounded-lg"
      />
    </div>
  ),
  thumbnailScale: 0.6,
  usage: {
    component: FaixaDeRecursos,
    codeProps: {
      eyebrow: '"Recursos"',
      title: '"Tudo o que a loja precisa"',
      description: '"Pedidos, estoque e entregas na mesma tela."',
      actions: "<Button>Criar conta</Button>",
    },
    controls: [
      { prop: "align", kind: "segment", options: ["start", "center"] },
      { prop: "tone", kind: "segment", options: ["plain", "muted", "inverse"] },
      { prop: "spacing", kind: "segment", options: ["none", "sm", "md", "lg"], initial: "md" },
    ],
  },
  api: ["Section"],
  anatomy: {
    parts: sectionParts,
    labels: {
      root: "Raiz (a faixa)",
      container: "Contêiner da largura",
      header: "Cabeçalho",
      eyebrow: "Rótulo",
      title: "Título (h1 a h6)",
      description: "Descrição",
      actions: "Ações",
      content: "Conteúdo",
    },
    render: (classNames) => (
      <Section
        spacing="sm"
        eyebrow="Estoque"
        title="Produtos perto do fim"
        description="Itens com menos de 10 unidades."
        actions={<Button variant="outlined">Exportar</Button>}
        classNames={classNames}
      >
        <div className="rounded-md bg-muted px-3 py-6 text-center text-ui text-muted-foreground">
          Conteúdo
        </div>
      </Section>
    ),
  },
  guide: {
    props: [
      {
        title: "Cabeçalho",
        text: "`eyebrow`, `title`, `description` e `actions` são todos opcionais; sem nenhum, a seção é só a faixa com o conteúdo. Com largura (a partir de `md`, medido na própria seção), as ações ficam à direita do texto, alinhadas pela base; abaixo disso, descem para baixo dele. Troque a largura do quadro para Celular.",
        example: exampleRef(
          "section-cabecalho",
          { "cabecalho.tsx": cabecalho },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Alinhamento",
        text: '`align` é <ApiValues of="Section.align" /> (padrão <ApiDefault of="Section.align" />). Centrado, o rótulo, o título, a descrição e as ações formam uma coluna no meio; o conteúdo segue na largura toda.',
        example: exampleRef(
          "section-centrado",
          { "centrado.tsx": centrado },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Tom",
        text: '`tone` é <ApiValues of="Section.tone" /> (padrão <ApiDefault of="Section.tone" />): o fundo da página, a faixa suave que alterna com as vizinhas, ou a faixa invertida (escura no tema claro, clara no escuro).',
        example: exampleRef(
          "section-tons",
          { "tons.tsx": tons },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Respiro e largura",
        text: '`spacing` é o respiro em cima e embaixo: <ApiValues of="Section.spacing" /> (padrão <ApiDefault of="Section.spacing" />); em `md` e `lg` ele cresce quando a seção passa de 768px. `width` é a largura do conteúdo, a mesma do `Container` (padrão <ApiDefault of="Section.width" />).',
        example: exampleRef(
          "section-respiro-e-largura",
          { "respiro-e-largura.tsx": respiroELargura },
          { layout: "app", height: "content" },
        ),
      },
    ],
    examples: [
      {
        title: "Seção de uma página de app",
        text: "Título, um Ver todos nas ações e a grade de cartões no conteúdo. Com `id`, a seção vira uma região com o nome do título, e o leitor de tela salta direto a ela.",
        example: exampleRef(
          "section-pedidos-recentes",
          { "pedidos-recentes.tsx": pedidosRecentes, "orders.ts": orders },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Chamada final",
        text: "A faixa `inverse`, centrada, fecha a página com uma frase e dois botões: o principal em `flat` e o secundário em `outlined`.",
        example: exampleRef(
          "section-chamada-final",
          { "chamada-final.tsx": chamadaFinal },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Faixas de uma página de apresentação",
        text: "Três seções empilhadas, alternando o tom: a página ganha ritmo sem fio nem cartão em volta. Cada uma tem o próprio `id` e um `h2`.",
        example: exampleRef(
          "section-pagina",
          { "pagina.tsx": pagina, "orders.ts": orders },
          { layout: "app", height: "fill" },
        ),
      },
    ],
  },
  a11y: {
    notes: [
      "A raiz é um `<section>`. Com `id` e `title`, ela leva o título como nome (`aria-labelledby`) e vira uma região que o leitor de tela lista; sem `id`, passe `aria-label` ou `aria-labelledby` você mesmo.",
      'O título sai num heading de nível <ApiDefault of="Section.headingLevel" /> por padrão. Ajuste `headingLevel` à página: `1` só na faixa que abre a página, e um nível abaixo do título de onde a seção está.',
      "O rótulo (`eyebrow`) é texto comum antes do título, não um heading.",
      "Os tons trocam os papéis de cor só dentro da faixa; confira o contraste do que você põe no `inverse` (uma cor livre, uma imagem).",
    ],
  },
  related: ["Grid", "Page", "Card", "Hero"],
  whenToUse:
    "Use para dividir uma página em faixas com título: recursos, preços, depoimentos e chamada final numa página de apresentação; blocos de uma página longa de app.\n\n- Para o título e as ações da página inteira, use a **Page**.\n- Para um bloco com moldura dentro de uma tela, use o **Card**.\n- Para a faixa que abre a página, com título grande e mídia, use o **Hero**.\n- Não aninhe seções: dentro de uma, organize com **Grid**, **Row** e **Stack**.",
});
