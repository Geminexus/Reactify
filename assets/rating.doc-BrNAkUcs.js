import{n as e,t}from"./rating-8VQIPO3w.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`import { Avatar, Card, Rating } from "@geminexus/reactify";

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

export default function CustomerReviews() {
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
`,o=`import { Button, Card, Rating, TextareaField } from "@geminexus/reactify";
import { useState } from "react";

const captions = ["", "Muito ruim", "Ruim", "Regular", "Boa", "Excelente"];

export default function RateDelivery() {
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
      {/* #region nota */}
      <div className="flex flex-wrap items-center gap-3">
        <Rating label="Nota da entrega" size="lg" value={score} onValueChange={setScore} />
        <span className="text-ui text-muted-foreground">{captions[score]}</span>
      </div>
      {/* #endregion */}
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
`,s=`import { Button, Rating } from "@geminexus/reactify";
import { useState } from "react";

export default function ControlledRating() {
  const [score, setScore] = useState(3);
  return (
    <div className="flex flex-col items-start gap-3">
      {/* #region controlado */}
      {/* Clicar de novo na estrela da nota limpa: o \`onValueChange\` recebe 0. */}
      <Rating label="Nota do atendimento" value={score} onValueChange={setScore} />
      {/* #endregion */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-ui text-muted-foreground tabular-nums">
          {score === 0 ? "Sem nota" : \`Nota: \${score} de 5\`}
        </span>
        <Button variant="text" size="sm" onClick={() => setScore(0)}>
          Limpar
        </Button>
      </div>
    </div>
  );
}
`,c=`import { Button, Rating } from "@geminexus/reactify";
import { useState, type FormEvent } from "react";

export default function NativeForm() {
  const [sent, setSent] = useState<string>();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // A nota chega pelo \`name\`, como qualquer campo do formulário.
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
        {sent === undefined ? "Nada enviado ainda." : \`Enviado: atendimento=\${sent}\`}
      </p>
    </form>
  );
}
`,l=`import { Card, Rating, useFormat } from "@geminexus/reactify";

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

export default function ProductAverage() {
  const { formatNumber, formatPlural } = useFormat();
  return (
    <Card title="Avaliações" subtitle="Luminária de mesa articulada" className="w-full max-w-md">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-display tabular-nums">
          {formatNumber("decimal", average, { fractionDigits: 1 })}
        </span>
        <div className="flex flex-col gap-1">
          {/* #region media */}
          <Rating readonly value={average} label="Média das avaliações" />
          {/* #endregion */}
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
                style={{ width: \`\${(row.count / total) * 100}%\` }}
              />
            </span>
            <span className="w-8 shrink-0 text-end text-muted-foreground">{row.count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
`,u=`import { Rating, useFormat } from "@geminexus/reactify";

const scores = [5, 4.5, 3.7, 1.2];

export default function ReadonlyRating() {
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
`,d=`import { Rating } from "@geminexus/reactify";

export default function SizeAndColor() {
  return (
    <div className="flex flex-col gap-4">
      <Rating size="sm" defaultValue={4} label="Nota, pequena" />
      <Rating size="md" defaultValue={4} label="Nota, média" />
      <Rating size="lg" defaultValue={4} label="Nota, grande" />
      {/* Um tom do kit ou uma cor CSS; \`max\` muda a escala. */}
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
`,f=i();function p({readonly:e,...n}){return e?(0,f.jsx)(t,{...n,readonly:!0,value:4.5,label:`Nota da entrega`}):(0,f.jsx)(t,{...n,defaultValue:4,label:`Nota da entrega`})}var m=r({name:`Rating`,slug:`rating`,category:`selecao`,summary:`Nota em estrelas: a pessoa escolhe, com mouse, toque ou teclado, ou a peça só mostra a nota, com fração.`,thumbnail:(0,f.jsxs)(`div`,{className:`flex flex-col items-center gap-2`,children:[(0,f.jsx)(t,{readonly:!0,size:`lg`,value:4.5}),(0,f.jsx)(`span`,{className:`text-meta text-muted-foreground`,children:`4,5 de 5, em 320 avaliações`})]}),usage:{component:p,codeProps:{label:`"Nota da entrega"`,defaultValue:`4`},controls:[{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`],initial:`md`},{prop:`color`,kind:`color`,options:[`warning`,`primary`,`success`,`danger`,`neutral`],initial:`warning`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`}]},api:[`Rating`],anatomy:{parts:e,labels:{root:`Raiz (o grupo)`,item:`Estrela (a opção)`,icon:`Ícone`,fill:`Parte cheia`},render:e=>(0,f.jsx)(t,{size:`lg`,defaultValue:3,label:`Nota`,classNames:e})},guide:{props:[{title:`Escolher e limpar`,text:"Sem `readonly`, a pessoa escolhe a nota: `value` com `onValueChange` controla, e `defaultValue` (padrão `0`, nenhuma) dá a nota de início sem controlar. Clicar de novo na estrela da nota limpa, e o `onValueChange` recebe `0`.",example:n(`rating-controlado`,{"controlado.tsx":s})},{title:`Só leitura, com fração`,text:"Com `readonly`, a peça só mostra: a média de um produto, a nota de um depoimento. O `value` aceita fração, e a estrela enche na proporção. Para o leitor de tela é uma imagem com o texto da nota, formatado pelo `locale` do `KitProvider`.",example:n(`rating-so-leitura`,{"so-leitura.tsx":u})},{title:`Tamanho, cor e escala`,text:'`size` é `"sm"`, `"md"`, `"lg"` (padrão `"md"`). `color` aceita um tom do kit ou uma cor CSS (padrão `"warning"`, o âmbar das estrelas). `max` é a quantidade de estrelas (padrão `5`).',example:n(`rating-tamanho-e-cor`,{"tamanho-e-cor.tsx":d})},{title:`Formulário nativo e desabilitado`,text:"Com `name`, a nota vai num campo oculto e segue no envio do formulário. `disabled` mantém a nota à vista e não aceita escolha.",example:n(`rating-formulario`,{"formulario.tsx":c})}],examples:[{title:`Avaliar uma entrega`,text:`A nota grande, a legenda que acompanha a escolha e um comentário opcional. O botão só libera com uma nota, e diz o motivo enquanto está desabilitado.`,example:n(`rating-avaliar-entrega`,{"avaliar-entrega.tsx":o})},{title:`Média de um produto`,text:`A média em número grande, as estrelas com a fração e a contagem de avaliações embaixo; as barras mostram quantas avaliações cada nota recebeu.`,example:n(`rating-media-do-produto`,{"media-do-produto.tsx":l})},{title:`Avaliações de clientes`,text:'Em lista, a nota de cada avaliação fica pequena (`size="sm"`) entre o nome e o texto.',example:n(`rating-avaliacoes-de-clientes`,{"avaliacoes-de-clientes.tsx":a})}]},a11y:{keys:[{keys:[`Tab`],action:`Entra no grupo, na estrela da nota (ou na primeira, sem nota), e sai dele.`},{keys:[`→`,`↑`],action:`Aumenta a nota em uma estrela.`},{keys:[`←`,`↓`],action:`Diminui a nota em uma estrela; da primeira, limpa.`},{keys:[`Home`,`End`],action:`Vai à menor e à maior nota.`},{keys:[`Enter`,`Espaço`],action:`Escolhe a estrela em foco; na estrela da nota, limpa.`}],notes:["Interativo, é um grupo de opções (`radiogroup`), com uma parada de Tab; cada estrela é uma opção com o nome da contagem (“4 estrelas”).","O `label` é o nome do grupo (“Avalie a entrega”). Sem ele, o grupo usa um nome genérico das `messages`: passe sempre que houver mais de uma nota na tela.",'Com `readonly`, a peça é uma imagem (`role="img"`) com o texto da nota (“4,5 de 5”), precedido do `label` quando há; não recebe foco.',`A cor não é o único sinal: a estrela cheia e a vazia diferem pelo preenchimento. Quando a nota decide algo, mostre também o número.`]},related:[`SliderField`,`RadioField`,`Testimonial`],whenToUse:`Use para uma nota numa escala curta: avaliar uma entrega, um atendimento, um produto; ou para mostrar a média das avaliações.

- Para uma escala longa ou contínua (0 a 100), use o **SliderField**.
- Para escolher entre opções com nome (Ruim, Regular, Boa), use o **RadioField**.
- Para gostei ou não gostei, use dois botões ou o **ButtonToggle**.`});export{m as default};