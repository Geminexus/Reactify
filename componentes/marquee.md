# Marquee

Faixa que anda sozinha, em laço: logos de clientes, selos, depoimentos curtos. Para no hover e no foco, e não anda no movimento reduzido.

```tsx
import { Marquee } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | Os itens da faixa (logos, depoimentos curtos, selos). |
| `duration` | `number` | `40` | Quanto uma volta completa leva, em segundos. Padrão: 40. |
| `direction` | `"left" \| "right"` | `"left"` | Para onde a faixa anda. Padrão: `"left"`. |
| `pauseOnHover` | `boolean` | `true` | Para enquanto o mouse ou o foco estão em cima. Padrão: `true`. |
| `fade` | `boolean` | `true` | Esmaece as duas pontas, para os itens entrarem e saírem aos poucos. Padrão: `true`. |
| `align` | `"center" \| "stretch"` | `"center"` | O alinhamento dos itens na altura da faixa: `center`, ou `stretch` para cartões de mesma altura. Padrão: `"center"`. |
| `gap` | `number` | `3` | O espaço entre os itens, em rem. Padrão: 3. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<MarqueePart>` | — | Classes por parte (`marqueeParts`): `track` (a faixa que anda) e `item`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-direction` (`"left" | "right"`): O sentido (`direction`).
  - `data-pause-on-hover`: Para com o mouse ou o foco em cima (`pauseOnHover`).
- `classNames.track`
- `classNames.item`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [MarqueePart](https://geminexus.github.io/Reactify/api/tipos/MarqueePart.md).

## Anatomia

- `className`: Raiz
- `classNames.track`: Faixa que anda (duas cópias)
- `classNames.item`: Item

## Guia

### Props

#### Faixa de marcas

Os filhos são os itens; a peça os desenha duas vezes para o laço não ter emenda. A faixa ocupa a largura do contêiner, e as pontas esmaecem (`fade`) para os itens entrarem e saírem aos poucos.

```tsx title="faixa-de-marcas.tsx"
import { Marquee, Stack } from "@geminexus/reactify";

import { Brand, brands } from "./marcas";

function Brands() {
  return (
    <Stack gap="md" className="w-full">
      <p className="text-center text-meta text-muted-foreground">
        Mais de 2.400 lojas vendem com a gente
      </p>
      <Marquee aria-label="Lojas clientes">
        {brands.map((brand) => (
          <Brand key={brand.name} {...brand} />
        ))}
      </Marquee>
    </Stack>
  );
}
```

```tsx title="marcas.tsx"
import {
  CakeSliceIcon,
  FlowerIcon,
  HammerIcon,
  MountainIcon,
  NotebookPenIcon,
  ShirtIcon,
  ShoppingBasketIcon,
  SproutIcon,
} from "lucide-react";
import type { ReactNode } from "react";

/** As lojas clientes: sem arquivo de imagem, a "marca" é um ícone e o nome. */
export const brands: { name: string; icon: ReactNode }[] = [
  { name: "Papelaria Modelo", icon: <NotebookPenIcon aria-hidden /> },
  { name: "Casa das Ferragens", icon: <HammerIcon aria-hidden /> },
  { name: "Empório Serra Azul", icon: <MountainIcon aria-hidden /> },
  { name: "Rede Bom Preço", icon: <ShoppingBasketIcon aria-hidden /> },
  { name: "Ateliê Girassol", icon: <FlowerIcon aria-hidden /> },
  { name: "Doceria Aurora", icon: <CakeSliceIcon aria-hidden /> },
  { name: "Malharia Litoral", icon: <ShirtIcon aria-hidden /> },
  { name: "Viveiro Boa Terra", icon: <SproutIcon aria-hidden /> },
];

export function Brand({ name, icon }: { name: string; icon: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-title whitespace-nowrap text-muted-foreground [&_svg]:size-5">
      {icon}
      {name}
    </span>
  );
}
```

#### Sentido, tempo e espaço

`direction` é `"left"`, `"right"` (padrão `"left"`). `duration` é o tempo de uma volta completa, em segundos (padrão `40`): mais itens pedem mais tempo para a mesma velocidade. `gap` é o espaço entre os itens, em rem (padrão `3`).

```tsx title="sentido-e-tempo.tsx"
import { Chip, Marquee, Stack } from "@geminexus/reactify";

const categories = [
  "Papelaria",
  "Ferragens",
  "Moda",
  "Mercado",
  "Floricultura",
  "Confeitaria",
  "Pet shop",
  "Farmácia",
  "Livraria",
  "Brinquedos",
];

function DirectionAndDuration() {
  return (
    <Stack gap="sm" className="w-full">
      {/* Duas faixas em sentidos opostos, a de baixo mais lenta. */}
      <Marquee duration={30} gap={0.75} aria-label="Segmentos atendidos">
        {categories.map((category) => (
          <Chip key={category} variant="outlined">
            {category}
          </Chip>
        ))}
      </Marquee>
      <Marquee duration={45} gap={0.75} direction="right" aria-hidden>
        {[...categories].reverse().map((category) => (
          <Chip key={category} variant="tonal">
            {category}
          </Chip>
        ))}
      </Marquee>
    </Stack>
  );
}
```

#### Sem esmaecer e sem parar

Por padrão a faixa para com o mouse ou o foco em cima (`pauseOnHover`, padrão `true`). Numa barra de avisos de ponta a ponta, sem nada clicável, `fade={false}` e `pauseOnHover={false}` deixam a faixa cheia e contínua.

```tsx title="sem-esmaecer.tsx"
import { Marquee } from "@geminexus/reactify";
import { ShieldCheckIcon, TruckIcon, UndoIcon, WalletIcon } from "lucide-react";

const perks = [
  { icon: <TruckIcon aria-hidden />, text: "Frete grátis acima de R$ 199" },
  { icon: <UndoIcon aria-hidden />, text: "Troca em até 30 dias" },
  { icon: <WalletIcon aria-hidden />, text: "Até 6 vezes sem juros" },
  { icon: <ShieldCheckIcon aria-hidden />, text: "Compra protegida" },
];

function NoticeBar() {
  return (
    // A faixa de avisos da loja: de ponta a ponta, sem esmaecer e sem parar.
    <Marquee
      fade={false}
      pauseOnHover={false}
      duration={25}
      gap={4}
      className="rounded-lg bg-primary py-2.5 text-primary-foreground"
    >
      {perks.map((perk) => (
        <span
          key={perk.text}
          className="flex items-center gap-2 text-ui font-medium whitespace-nowrap [&_svg]:size-4"
        >
          {perk.icon}
          {perk.text}
        </span>
      ))}
    </Marquee>
  );
}
```

### Exemplos

#### Depoimentos curtos

Qualquer peça cabe como item: aqui, `Testimonial` com largura fixa. Cartões com texto pedem uma volta lenta, e o mouse em cima para a faixa para dar tempo de ler.

```tsx title="depoimentos.tsx"
import { Marquee, Testimonial } from "@geminexus/reactify";

const testimonials = [
  {
    quote: "Fechamos o mês dois dias antes.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto em falta.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
  },
  {
    quote: "Treinei a equipe nova em uma manhã.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
  },
  {
    quote: "Abrimos a terceira loja sem aumentar o administrativo.",
    name: "Rafael Nogueira",
    role: "Sócio, Rede Bom Preço",
  },
];

function TestimonialStrip() {
  return (
    // Cartões largos pedem uma volta mais lenta; o mouse em cima para a faixa
    // para dar tempo de ler.
    <Marquee
      duration={60}
      gap={1}
      aria-label="Depoimentos de clientes"
      // Os cartões da faixa ficam com a mesma altura.
      classNames={{ track: "items-stretch", item: "flex" }}
    >
      {testimonials.map((testimonial) => (
        <Testimonial key={testimonial.name} {...testimonial} className="w-80" />
      ))}
    </Marquee>
  );
}
```

## Acessibilidade

- A segunda cópia da lista é só desenho: fica fora do leitor de tela e do Tab (`aria-hidden` e `inert`). Cada item é lido uma vez.
- No movimento reduzido (`prefers-reduced-motion`) a faixa não anda: vira uma fileira que rola com o dedo ou o teclado, sem a cópia e sem o esmaecimento.
- Com `pauseOnHover`, a faixa para enquanto o mouse está em cima ou o foco está dentro dela. Sem ele não há como parar: não ponha ali texto que precise ser lido.
- Os itens são uma lista (`ul`); dê nome à faixa com `aria-label` quando ela não tiver um título visível por perto.

## Quando usar e quando não usar

Use como enfeite que dá prova social ou ritmo: a faixa de marcas de clientes, selos, depoimentos curtos.

- Nada que a pessoa precise ler ou clicar com pressa vai aqui: o conteúdo passa.
- Para uma fileira que a pessoa rola no ritmo dela (produtos, cartões), use a **ScrollRow**.
- Uma faixa por tela: duas andando ao mesmo tempo disputam a atenção.

## Veja também

- [Testimonial](https://geminexus.github.io/Reactify/componentes/testimonial.md)
- [Section](https://geminexus.github.io/Reactify/componentes/section.md)
- [ScrollRow](https://geminexus.github.io/Reactify/componentes/scroll-row.md)
