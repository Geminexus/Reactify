import { Testimonial, testimonialParts, type TestimonialProps } from "@geminexus/reactify";
import { NotebookPenIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import depoimentos from "../../../examples/testimonial/depoimentos.ts?raw";
import destaque from "../../../examples/testimonial/destaque.example.tsx?raw";
import emSecao from "../../../examples/testimonial/em-secao.example.tsx?raw";
import mural from "../../../examples/testimonial/mural.example.tsx?raw";
import variantes from "../../../examples/testimonial/variantes.example.tsx?raw";

// O Uso desenha o depoimento numa largura de leitura.
function DepoimentoDoUso(props: Pick<TestimonialProps, "variant" | "size" | "rating">) {
  return (
    <div className="w-full max-w-md">
      <Testimonial
        {...props}
        quote="Fechamos o mês dois dias antes."
        name="Marina Duarte"
        role="Financeiro, Papelaria Modelo"
      />
    </div>
  );
}

export default defineComponentDoc({
  name: "Testimonial",
  slug: "testimonial",
  category: "apresentacao",
  summary:
    "Depoimento de um cliente: a citação, quem disse (foto, nome, cargo) e, se quiser, a nota em estrelas e a marca da empresa.",
  thumbnail: (
    <div className="w-80">
      <Testimonial
        rating={5}
        quote="Fechamos o mês dois dias antes. A conciliação agora é um clique."
        name="Marina Duarte"
        role="Financeiro, Papelaria Modelo"
      />
    </div>
  ),
  thumbnailScale: 0.6,
  usage: {
    component: DepoimentoDoUso,
    codeProps: {
      quote: '"Fechamos o mês dois dias antes."',
      name: '"Marina Duarte"',
      role: '"Financeiro, Papelaria Modelo"',
    },
    controls: [
      { prop: "variant", kind: "segment", options: ["outlined", "tonal", "plain"] },
      { prop: "size", kind: "segment", options: ["md", "lg"] },
      { prop: "rating", kind: "switch", on: { value: 5, code: "5" } },
    ],
  },
  api: ["Testimonial"],
  anatomy: {
    parts: testimonialParts,
    labels: {
      root: "Raiz (figure)",
      rating: "Nota",
      quote: "Citação (blockquote)",
      author: "Autor (figcaption)",
      avatar: "Foto ou iniciais",
      name: "Nome",
      role: "Cargo e empresa",
      logo: "Marca da empresa",
    },
    render: (classNames) => (
      <div className="w-96 max-w-full">
        <Testimonial
          classNames={classNames}
          rating={5}
          quote="Fechamos o mês dois dias antes."
          name="Marina Duarte"
          role="Financeiro, Papelaria Modelo"
          logo={<NotebookPenIcon aria-hidden className="size-5" />}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Estilo",
        text: '`variant` é <ApiValues of="Testimonial.variant" /> (padrão <ApiDefault of="Testimonial.variant" />): com fio, com fundo suave ou sem moldura. As aspas são da peça: escreva a `quote` sem elas. Sem `avatar`, o autor aparece com as iniciais do nome.',
        example: exampleRef("testimonial-variantes", { "variantes.tsx": variantes }, "wide"),
      },
      {
        title: "Depoimento de destaque",
        text: '`size="lg"` aumenta a citação, para o depoimento único de uma seção; combina com `variant="plain"`. `rating` põe a nota em estrelas acima da citação (aceita fração, como 4.5), e `logo` leva a marca da empresa para a ponta da linha do autor.',
        example: exampleRef("testimonial-destaque", { "destaque.tsx": destaque }, "wide"),
      },
    ],
    examples: [
      {
        title: "Mural de depoimentos",
        text: "Seis depoimentos numa `Grid`. Os cartões da mesma linha ficam com a mesma altura, e a citação empurra o autor para a base: os nomes alinham, mesmo com citações de tamanhos diferentes.",
        example: exampleRef(
          "testimonial-mural",
          { "mural.tsx": mural, "depoimentos.ts": depoimentos },
          "wide",
        ),
      },
      {
        title: "Seção de depoimentos",
        text: 'Dentro de uma `Section` com `tone="muted"`, os cartões `outlined` (fundo de cartão) se destacam da faixa sem sombra nenhuma.',
        example: exampleRef(
          "testimonial-em-secao",
          { "em-secao.tsx": emSecao, "depoimentos.ts": depoimentos },
          { layout: "app", height: "content" },
        ),
      },
    ],
  },
  a11y: {
    notes: [
      "A peça é uma `figure`: a citação vai num `blockquote`, e o autor, na legenda (`figcaption`). O leitor de tela liga quem disse ao que foi dito.",
      "As aspas são desenhadas por CSS; não as repita no texto.",
      "A nota é um `Rating` somente leitura: uma imagem cujo nome é a nota em texto, não um controle.",
      "A `logo` é conteúdo do app: imagem leva `alt` com o nome da empresa, ou fica decorativa quando o `role` já o diz.",
    ],
  },
  related: ["Rating", "Avatar", "Marquee"],
  whenToUse:
    "Use para mostrar o que um cliente disse: a seção de depoimentos de uma página de apresentação, a prova ao lado de um formulário de cadastro, o estudo de caso.\n\n- Para uma avaliação de produto com nota, data e resposta da loja, monte com a **List** e o **Rating**.\n- Para um trecho citado num texto, use o `blockquote` do **Markdown**.\n- Depoimento de verdade tem nome e empresa: sem autor, não convence.",
});
