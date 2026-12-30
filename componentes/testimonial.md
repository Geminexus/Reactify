# Testimonial

Depoimento de um cliente: a citação, quem disse (foto, nome, cargo) e, se quiser, a nota em estrelas e a marca da empresa.

```tsx
import { Testimonial } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `quote` (obrigatória) | `ReactNode` | — | O que a pessoa disse, sem as aspas (a peça as desenha). |
| `name` (obrigatória) | `string` | — | Quem disse. |
| `role` | `ReactNode` | — | O cargo e a empresa ("Gerente de compras, Mercado Bom Preço"). |
| `avatar` | `string` | — | A foto de quem disse; sem ela, as iniciais do nome. |
| `rating` | `number` | — | A nota, de 0 a 5, em estrelas acima da citação. |
| `logo` | `ReactNode` | — | A marca da empresa, na ponta da linha do autor. |
| `variant` | `"plain" \| "outlined" \| "tonal"` | `"outlined"` | O estilo: sem moldura, com fio ou com fundo suave. Padrão: `"outlined"`. |
| `size` | `"md" \| "lg"` | `"md"` | O tamanho da citação: `md` (numa grade) ou `lg` (o depoimento de destaque). Padrão: `"md"`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<TestimonialPart>` | — | Classes por parte (`testimonialParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-variant` (`"plain" | "outlined" | "tonal"`): O estilo em vigor (`variant`).
  - `data-size` (`"md" | "lg"`): O tamanho da citação (`size`).
- `classNames.quote`
- `classNames.author`
- `classNames.avatar`
- `classNames.name`
- `classNames.role`
- `classNames.rating`
- `classNames.logo`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [TestimonialPart](https://geminexus.github.io/Reactify/api/tipos/TestimonialPart.md).

## Anatomia

- `className`: Raiz
- `classNames.quote`: Citação (blockquote)
- `classNames.author`: Autor (figcaption)
- `classNames.avatar`: Foto ou iniciais
- `classNames.name`: Nome
- `classNames.role`: Cargo e empresa
- `classNames.rating`: Nota
- `classNames.logo`: Marca da empresa

## Guia

### Props

#### Estilo

`variant` é `"plain"`, `"outlined"`, `"tonal"` (padrão `"outlined"`): com fio, com fundo suave ou sem moldura. As aspas são da peça: escreva a `quote` sem elas. Sem `avatar`, o autor aparece com as iniciais do nome.

```tsx title="variantes.tsx"
import { Grid, Testimonial } from "@geminexus/reactify";

const variants = ["outlined", "tonal", "plain"] as const;

function Variants() {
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
```

#### Depoimento de destaque

`size="lg"` aumenta a citação, para o depoimento único de uma seção; combina com `variant="plain"`. `rating` põe a nota em estrelas acima da citação (aceita fração, como 4.5), e `logo` leva a marca da empresa para a ponta da linha do autor.

```tsx title="destaque.tsx"
import { Testimonial } from "@geminexus/reactify";
import { NotebookPenIcon } from "lucide-react";

function Highlight() {
  return (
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
  );
}
```

### Exemplos

#### Mural de depoimentos

Seis depoimentos numa `Grid`. Os cartões da mesma linha ficam com a mesma altura, e a citação empurra o autor para a base: os nomes alinham, mesmo com citações de tamanhos diferentes.

```tsx title="mural.tsx"
import { Grid, Testimonial } from "@geminexus/reactify";

import { testimonials } from "./depoimentos";

function Wall() {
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
```

```ts title="depoimentos.ts"
export const testimonials = [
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
```

#### Seção de depoimentos

Dentro de uma `Section` com `tone="muted"`, os cartões `outlined` (fundo de cartão) se destacam da faixa sem sombra nenhuma.

```tsx title="em-secao.tsx"
import { Grid, Section, Testimonial } from "@geminexus/reactify";

import { testimonials } from "./depoimentos";

function InSection() {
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
```

```ts title="depoimentos.ts"
export const testimonials = [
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
```

## Acessibilidade

- A peça é uma `figure`: a citação vai num `blockquote`, e o autor, na legenda (`figcaption`). O leitor de tela liga quem disse ao que foi dito.
- As aspas são desenhadas por CSS; não as repita no texto.
- A nota é um `Rating` somente leitura: uma imagem cujo nome é a nota em texto, não um controle.
- A `logo` é conteúdo do app: imagem leva `alt` com o nome da empresa, ou fica decorativa quando o `role` já o diz.

## Quando usar e quando não usar

Use para mostrar o que um cliente disse: a seção de depoimentos de uma página de apresentação, a prova ao lado de um formulário de cadastro, o estudo de caso.

- Para uma avaliação de produto com nota, data e resposta da loja, monte com a **List** e o **Rating**.
- Para um trecho citado num texto, use o `blockquote` do **Markdown**.
- Depoimento de verdade tem nome e empresa: sem autor, não convence.

## Veja também

- [Rating](https://geminexus.github.io/Reactify/componentes/rating.md)
- [Avatar](https://geminexus.github.io/Reactify/componentes/avatar.md)
- [Marquee](https://geminexus.github.io/Reactify/componentes/marquee.md)
