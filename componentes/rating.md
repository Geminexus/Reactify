# Rating

Nota em estrelas: a pessoa escolhe, com mouse, toque ou teclado, ou a peça só mostra a nota, com fração.

```tsx
import { Rating } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` | `number` | — | A nota, controlada pelo app. Use com `onValueChange`. No `readonly` aceita fração (4.5). |
| `defaultValue` | `number` | `0` | A nota de início, sem controlar. Padrão: 0 (nenhuma). |
| `max` | `number` | `5` | Quantas estrelas. Padrão: 5. |
| `readonly` | `boolean` | `false` | Só mostra a nota, sem escolher: a média de um produto, a nota de um depoimento. A fração aparece (4.5 enche metade da quinta estrela). |
| `disabled` | `boolean` | `false` | Não aceita escolha. |
| `label` | `string` | — | O nome do grupo ("Avalie a entrega"). Sem ele, o leitor de tela ouve só a nota. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | O tamanho da estrela. Padrão: `"md"`. |
| `color` | `KitColor` | `"warning"` | Um tom do kit ou uma cor CSS. Padrão: `"warning"` (o âmbar das estrelas). |
| `name` | `string` | — | O `name` do campo, para enviar a nota num formulário nativo. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<RatingPart>` | — | Classes por parte (`ratingParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(value: number) => void` | Recebe a nota escolhida; clicar de novo na mesma estrela limpa (0). |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-readonly`: Só mostra a nota (`readonly`).
  - `data-disabled`: Desabilitado (`disabled`).
- `classNames.item`
  - `data-filled`: A estrela está cheia (até a nota, ou até o hover).
- `classNames.icon`
- `classNames.fill`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [RatingPart](https://geminexus.github.io/Reactify/api/tipos/RatingPart.md).

## Anatomia

- `className`: Raiz
- `classNames.item`: Estrela (a opção)
- `classNames.icon`: Ícone
- `classNames.fill`: Parte cheia

## Guia

### Props

#### Escolher e limpar

Sem `readonly`, a pessoa escolhe a nota: `value` com `onValueChange` controla, e `defaultValue` (padrão `0`, nenhuma) dá a nota de início sem controlar. Clicar de novo na estrela da nota limpa, e o `onValueChange` recebe `0`.

```tsx title="controlado.tsx"
import { Button, Rating } from "@geminexus/reactify";
import { useState } from "react";

function ControlledRating() {
  const [score, setScore] = useState(3);
  return (
    <div className="flex flex-col items-start gap-3">
      {/* Clicar de novo na estrela da nota limpa: o `onValueChange` recebe 0. */}
      <Rating label="Nota do atendimento" value={score} onValueChange={setScore} />
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-ui text-muted-foreground tabular-nums">
          {score === 0 ? "Sem nota" : `Nota: ${score} de 5`}
        </span>
        <Button variant="text" size="sm" onClick={() => setScore(0)}>
          Limpar
        </Button>
      </div>
    </div>
  );
}
```

#### Só leitura, com fração

Com `readonly`, a peça só mostra: a média de um produto, a nota de um depoimento. O `value` aceita fração, e a estrela enche na proporção. Para o leitor de tela é uma imagem com o texto da nota, formatado pelo `locale` do `KitProvider`.

```tsx title="so-leitura.tsx"
import { Rating, useFormat } from "@geminexus/reactify";

const scores = [5, 4.5, 3.7, 1.2];

function ReadonlyRating() {
  const { formatNumber } = useFormat();
  return (
    <ul className="flex flex-col gap-3">
      {scores.map((score) => (
        <li key={score} className="flex items-center gap-3">
          {/* A fração enche só parte da estrela; o leitor de tela ouve "3,7 de 5". */}
          <Rating readonly value={score} />
          <span className="text-ui text-muted-foreground tabular-nums">
            {formatNumber("decimal", score, { fractionDigits: 1 })}
          </span>
        </li>
      ))}
    </ul>
  );
}
```

#### Tamanho, cor e escala

`size` é `"sm"`, `"md"`, `"lg"` (padrão `"md"`). `color` aceita um tom do kit ou uma cor CSS (padrão `"warning"`, o âmbar das estrelas). `max` é a quantidade de estrelas (padrão `5`).

```tsx title="tamanho-e-cor.tsx"
import { Rating } from "@geminexus/reactify";

function SizeAndColor() {
  return (
    <div className="flex flex-col gap-4">
      <Rating size="sm" defaultValue={4} label="Nota, pequena" />
      <Rating size="md" defaultValue={4} label="Nota, média" />
      <Rating size="lg" defaultValue={4} label="Nota, grande" />
      {/* Um tom do kit ou uma cor CSS; `max` muda a escala. */}
      <Rating color="primary" defaultValue={3} label="Nota no tom primário" />
      <Rating
        color="oklch(0.62 0.2 15)"
        defaultValue={7}
        max={10}
        size="sm"
        label="Nota de 1 a 10"
      />
    </div>
  );
}
```

#### Formulário nativo e desabilitado

Com `name`, a nota vai num campo oculto e segue no envio do formulário. `disabled` mantém a nota à vista e não aceita escolha.

```tsx title="formulario.tsx"
import { Button, Rating } from "@geminexus/reactify";
import { useState, type FormEvent } from "react";

function NativeForm() {
  const [sent, setSent] = useState<string>();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A nota chega pelo `name`, como qualquer campo do formulário.
    setSent(String(new FormData(event.currentTarget).get("atendimento")));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-ui font-semibold">Atendimento</span>
        <Rating name="atendimento" label="Atendimento" defaultValue={4} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-ui font-semibold text-muted-foreground">Embalagem</span>
        <Rating disabled defaultValue={5} label="Embalagem" />
        <span className="text-meta text-muted-foreground">Avaliada na entrega anterior.</span>
      </div>
      <Button type="submit" variant="flat" color="primary">
        Enviar
      </Button>
      <p className="text-meta text-muted-foreground" aria-live="polite">
        {sent === undefined ? "Nada enviado ainda." : `Enviado: atendimento=${sent}`}
      </p>
    </form>
  );
}
```

### Exemplos

#### Avaliar uma entrega

A nota grande, a legenda que acompanha a escolha e um comentário opcional. O botão só libera com uma nota, e diz o motivo enquanto está desabilitado.

```tsx title="avaliar-entrega.tsx"
import { Button, Card, Rating, TextareaField } from "@geminexus/reactify";
import { useState } from "react";

const captions = ["", "Muito ruim", "Ruim", "Regular", "Boa", "Excelente"];

function RateDelivery() {
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState<string>();
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <Card title="Obrigado pela avaliação" className="w-full max-w-md">
        <Rating readonly value={score} label="Sua nota para a entrega" />
        <p className="text-body text-muted-foreground">
          A nota do pedido #4827 foi registrada e ajuda a escolher as transportadoras.
        </p>
      </Card>
    );
  }

  return (
    <Card
      title="Como foi a entrega?"
      subtitle="Pedido #4827, entregue na sexta-feira pela Rota Sul"
      className="w-full max-w-md"
      actions={
        <Button
          variant="flat"
          color="primary"
          disabled={score === 0 ? "Escolha uma nota para enviar." : false}
          onClick={() => setSent(true)}
        >
          Enviar avaliação
        </Button>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <Rating label="Nota da entrega" size="lg" value={score} onValueChange={setScore} />
        <span className="text-ui text-muted-foreground">{captions[score]}</span>
      </div>
      <TextareaField
        label="Comentário"
        hint="Opcional. O que deu certo e o que pode melhorar?"
        value={comment}
        onChange={setComment}
        rows={3}
      />
    </Card>
  );
}
```

#### Média de um produto

A média em número grande, as estrelas com a fração e a contagem de avaliações embaixo; as barras mostram quantas avaliações cada nota recebeu.

```tsx title="media-do-produto.tsx"
import { Card, Rating, useFormat } from "@geminexus/reactify";

// Quantas avaliações cada nota recebeu, da maior para a menor.
const distribution = [
  { stars: 5, count: 212 },
  { stars: 4, count: 74 },
  { stars: 3, count: 21 },
  { stars: 2, count: 8 },
  { stars: 1, count: 5 },
];
const total = distribution.reduce((sum, row) => sum + row.count, 0);
const average = distribution.reduce((sum, row) => sum + row.stars * row.count, 0) / total;

function ProductAverage() {
  const { formatNumber, formatPlural } = useFormat();
  return (
    <Card title="Avaliações" subtitle="Luminária de mesa articulada" className="w-full max-w-md">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-display tabular-nums">
          {formatNumber("decimal", average, { fractionDigits: 1 })}
        </span>
        <div className="flex flex-col gap-1">
          <Rating readonly value={average} label="Média das avaliações" />
          <span className="text-meta text-muted-foreground">
            {formatPlural(total, { one: "# avaliação", other: "# avaliações" })}
          </span>
        </div>
      </div>
      <ul className="flex flex-col gap-2">
        {distribution.map((row) => (
          <li key={row.stars} className="flex items-center gap-3 text-meta tabular-nums">
            <span className="w-4 shrink-0 text-end">{row.stars}</span>
            <span aria-hidden className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-state-warning-foreground"
                style={{ width: `${(row.count / total) * 100}%` }}
              />
            </span>
            <span className="w-8 shrink-0 text-end text-muted-foreground">{row.count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

#### Avaliações de clientes

Em lista, a nota de cada avaliação fica pequena (`size="sm"`) entre o nome e o texto.

```tsx title="avaliacoes-de-clientes.tsx"
import { Avatar, Card, Rating } from "@geminexus/reactify";

const reviews = [
  {
    id: "r1",
    author: "Marina Duarte",
    date: "18 de março",
    score: 5,
    text: "Chegou dois dias antes do prazo e muito bem embalada. A luz é forte sem ofuscar.",
  },
  {
    id: "r2",
    author: "Paulo Henrique Antunes",
    date: "9 de março",
    score: 4,
    text: "Produto ótimo. Tirei uma estrela porque o cabo poderia ser mais comprido.",
  },
  {
    id: "r3",
    author: "Livraria do Bairro",
    date: "27 de fevereiro",
    score: 2,
    text: "A cúpula veio trincada. A troca foi rápida, mas perdi uma semana.",
  },
];

function CustomerReviews() {
  return (
    <Card
      title="O que os clientes dizem"
      subtitle="3 de 320 avaliações"
      className="w-full max-w-lg"
    >
      <ul className="flex flex-col gap-5">
        {reviews.map((review) => (
          <li key={review.id} className="flex items-start gap-3">
            {/* O nome está escrito ao lado: o avatar é decorativo. */}
            <Avatar name={review.author} size="sm" alt="" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-ui font-semibold">{review.author}</span>
                <span className="text-meta text-muted-foreground">{review.date}</span>
              </div>
              <Rating readonly size="sm" value={review.score} />
              <p className="text-body text-pretty text-muted-foreground">{review.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Entra no grupo, na estrela da nota (ou na primeira, sem nota), e sai dele. |
| `→` `↑` | Aumenta a nota em uma estrela. |
| `←` `↓` | Diminui a nota em uma estrela; da primeira, limpa. |
| `Home` `End` | Vai à menor e à maior nota. |
| `Enter` `Espaço` | Escolhe a estrela em foco; na estrela da nota, limpa. |

- Interativo, é um grupo de opções (`radiogroup`), com uma parada de Tab; cada estrela é uma opção com o nome da contagem (“4 estrelas”).
- O `label` é o nome do grupo (“Avalie a entrega”). Sem ele, o grupo usa um nome genérico das `messages`: passe sempre que houver mais de uma nota na tela.
- Com `readonly`, a peça é uma imagem (`role="img"`) com o texto da nota (“4,5 de 5”), precedido do `label` quando há; não recebe foco.
- A cor não é o único sinal: a estrela cheia e a vazia diferem pelo preenchimento. Quando a nota decide algo, mostre também o número.

## Quando usar e quando não usar

Use para uma nota numa escala curta: avaliar uma entrega, um atendimento, um produto; ou para mostrar a média das avaliações.

- Para uma escala longa ou contínua (0 a 100), use o **SliderField**.
- Para escolher entre opções com nome (Ruim, Regular, Boa), use o **RadioField**.
- Para gostei ou não gostei, use dois botões ou o **ButtonToggle**.

## Veja também

- [SliderField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#slider-field)
- [RadioField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#radio-field)
- [Testimonial](https://geminexus.github.io/Reactify/componentes/testimonial.md)
