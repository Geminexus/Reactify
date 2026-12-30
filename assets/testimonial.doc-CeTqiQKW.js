import{n as e,t}from"./testimonial-BAscp9nk.js";import{t as n}from"./notebook-pen-DaDDY7pT.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`export const testimonials = [
  {
    quote:
      "Fechamos o mês dois dias antes. A conciliação das faturas, que tomava uma tarde, agora é um clique.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
    rating: 5,
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
    rating: 5,
  },
  {
    quote: "Treinei a equipe nova em uma manhã. Cada pedido mostra o próximo passo.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
    rating: 4.5,
  },
  {
    quote: "Abrimos a terceira loja sem contratar ninguém para o administrativo.",
    name: "Rafael Nogueira",
    role: "Sócio, Rede Bom Preço",
    rating: 5,
  },
  {
    quote:
      "O cliente recebe o rastreio sozinho, e o telefone da loja parou de tocar por causa de entrega.",
    name: "Bianca Farias",
    role: "Atendimento, Ateliê Girassol",
    rating: 4,
  },
  {
    quote:
      "Os relatórios chegam prontos na segunda-feira. Parei de montar planilha no domingo à noite.",
    name: "Caio Mendes",
    role: "Gerente de compras, Mercado Central",
    rating: 5,
  },
];
`,s=`import { Testimonial } from "@geminexus/reactify";
import { NotebookPenIcon } from "lucide-react";

export default function Highlight() {
  return (
    // #region destaque
    <Testimonial
      className="w-full max-w-2xl"
      variant="plain"
      size="lg"
      rating={5}
      quote="Fechamos o mês dois dias antes. A conciliação das faturas, que tomava uma tarde, agora é um clique."
      name="Marina Duarte"
      role="Financeiro, Papelaria Modelo"
      logo={
        <span className="text-ui font-semibold whitespace-nowrap">
          <NotebookPenIcon aria-hidden className="me-1.5 inline size-5 align-[-0.3em]" />
          Papelaria Modelo
        </span>
      }
    />
    // #endregion
  );
}
`,c=`import { Grid, Section, Testimonial } from "@geminexus/reactify";

import { testimonials } from "./depoimentos";

export default function InSection() {
  return (
    <Section
      tone="muted"
      align="center"
      eyebrow="Depoimentos"
      title="Quem usa, recomenda"
      description="Lojas de todos os tamanhos fecham o mês com menos trabalho."
    >
      <Grid minItemWidth={15} maxColumns={3}>
        {testimonials.slice(0, 3).map((testimonial) => (
          <Testimonial key={testimonial.name} {...testimonial} />
        ))}
      </Grid>
    </Section>
  );
}
`,l=`import { Grid, Testimonial } from "@geminexus/reactify";

import { testimonials } from "./depoimentos";

export default function Wall() {
  return (
    // A grade estica os cartões da linha à mesma altura, e a citação empurra
    // o autor para a base: os nomes ficam alinhados.
    <Grid minItemWidth={17} maxColumns={3} className="w-full">
      {testimonials.map((testimonial) => (
        <Testimonial key={testimonial.name} {...testimonial} />
      ))}
    </Grid>
  );
}
`,u=`import { Grid, Testimonial } from "@geminexus/reactify";

const variants = ["outlined", "tonal", "plain"] as const;

export default function Variants() {
  return (
    <Grid minItemWidth={15} gap="lg" className="w-full">
      {variants.map((variant) => (
        <Testimonial
          key={variant}
          variant={variant}
          quote="O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira."
          name="Otávio Lima"
          role="Dono, Casa das Ferragens"
        />
      ))}
    </Grid>
  );
}
`,d=a();function f(e){return(0,d.jsx)(`div`,{className:`w-full max-w-md`,children:(0,d.jsx)(t,{...e,quote:`Fechamos o mês dois dias antes.`,name:`Marina Duarte`,role:`Financeiro, Papelaria Modelo`})})}var p=i({name:`Testimonial`,slug:`testimonial`,category:`apresentacao`,summary:`Depoimento de um cliente: a citação, quem disse (foto, nome, cargo) e, se quiser, a nota em estrelas e a marca da empresa.`,thumbnail:(0,d.jsx)(`div`,{className:`w-80`,children:(0,d.jsx)(t,{rating:5,quote:`Fechamos o mês dois dias antes. A conciliação agora é um clique.`,name:`Marina Duarte`,role:`Financeiro, Papelaria Modelo`})}),thumbnailScale:.6,usage:{component:f,codeProps:{quote:`"Fechamos o mês dois dias antes."`,name:`"Marina Duarte"`,role:`"Financeiro, Papelaria Modelo"`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`tonal`,`plain`]},{prop:`size`,kind:`segment`,options:[`md`,`lg`]},{prop:`rating`,kind:`switch`,on:{value:5,code:`5`}}]},api:[`Testimonial`],anatomy:{parts:e,labels:{root:`Raiz (figure)`,rating:`Nota`,quote:`Citação (blockquote)`,author:`Autor (figcaption)`,avatar:`Foto ou iniciais`,name:`Nome`,role:`Cargo e empresa`,logo:`Marca da empresa`},render:e=>(0,d.jsx)(`div`,{className:`w-96 max-w-full`,children:(0,d.jsx)(t,{classNames:e,rating:5,quote:`Fechamos o mês dois dias antes.`,name:`Marina Duarte`,role:`Financeiro, Papelaria Modelo`,logo:(0,d.jsx)(n,{"aria-hidden":!0,className:`size-5`})})})},guide:{props:[{title:`Estilo`,text:'`variant` é `"plain"`, `"outlined"`, `"tonal"` (padrão `"outlined"`): com fio, com fundo suave ou sem moldura. As aspas são da peça: escreva a `quote` sem elas. Sem `avatar`, o autor aparece com as iniciais do nome.',example:r(`testimonial-variantes`,{"variantes.tsx":u},`wide`)},{title:`Depoimento de destaque`,text:'`size="lg"` aumenta a citação, para o depoimento único de uma seção; combina com `variant="plain"`. `rating` põe a nota em estrelas acima da citação (aceita fração, como 4.5), e `logo` leva a marca da empresa para a ponta da linha do autor.',example:r(`testimonial-destaque`,{"destaque.tsx":s},`wide`)}],examples:[{title:`Mural de depoimentos`,text:"Seis depoimentos numa `Grid`. Os cartões da mesma linha ficam com a mesma altura, e a citação empurra o autor para a base: os nomes alinham, mesmo com citações de tamanhos diferentes.",example:r(`testimonial-mural`,{"mural.tsx":l,"depoimentos.ts":o},`wide`)},{title:`Seção de depoimentos`,text:'Dentro de uma `Section` com `tone="muted"`, os cartões `outlined` (fundo de cartão) se destacam da faixa sem sombra nenhuma.',example:r(`testimonial-em-secao`,{"em-secao.tsx":c,"depoimentos.ts":o},{layout:`app`,height:`content`})}]},a11y:{notes:["A peça é uma `figure`: a citação vai num `blockquote`, e o autor, na legenda (`figcaption`). O leitor de tela liga quem disse ao que foi dito.",`As aspas são desenhadas por CSS; não as repita no texto.`,"A nota é um `Rating` somente leitura: uma imagem cujo nome é a nota em texto, não um controle.","A `logo` é conteúdo do app: imagem leva `alt` com o nome da empresa, ou fica decorativa quando o `role` já o diz."]},related:[`Rating`,`Avatar`,`Marquee`],whenToUse:`Use para mostrar o que um cliente disse: a seção de depoimentos de uma página de apresentação, a prova ao lado de um formulário de cadastro, o estudo de caso.

- Para uma avaliação de produto com nota, data e resposta da loja, monte com a **List** e o **Rating**.
- Para um trecho citado num texto, use o \`blockquote\` do **Markdown**.
- Depoimento de verdade tem nome e empresa: sem autor, não convence.`});export{p as default};