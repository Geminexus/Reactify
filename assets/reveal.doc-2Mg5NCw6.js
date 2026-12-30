import{t as e}from"./card-BnqFn36M.js";import{t}from"./reveal-ByHIPlyn.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`import { Card, Reveal, Stack } from "@geminexus/reactify";

const effects = [
  { effect: "rise", text: "Sobe 12px enquanto aparece. O padrão." },
  { effect: "fade", text: "Só aparece, sem se mover." },
  { effect: "scale", text: "Cresce de 96% até o tamanho." },
  { effect: "blur", text: "Ganha foco enquanto aparece." },
] as const;

export default function Effects() {
  return (
    <Stack gap="lg" className="w-full max-w-md">
      <p className="text-body text-muted-foreground">Role a moldura para ver cada efeito.</p>
      <div className="h-[520px] rounded-lg border border-dashed border-border" />
      {effects.map(({ effect, text }) => (
        // \`once={false}\`: o cartão volta a esperar quando sai da tela.
        <Reveal key={effect} effect={effect} once={false}>
          <Card title={effect} variant="tonal">
            {text}
          </Card>
        </Reveal>
      ))}
      <div className="h-40" />
    </Stack>
  );
}
`,o=`import { Card, Reveal, Stack } from "@geminexus/reactify";

import { features } from "./recursos";

export default function StaggeredGrid() {
  return (
    <Stack gap="lg" className="w-full">
      <p className="text-body text-muted-foreground">
        Role a moldura: os cartões entram em sequência quando chegam à tela.
      </p>
      {/* O espaço empurra a grade para baixo da dobra. */}
      <div className="h-[520px] rounded-lg border border-dashed border-border" />
      {/* #region cascata */}
      <Reveal stagger className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
        {features.map((feature) => (
          <Card key={feature.title} title={feature.title} variant="outlined">
            {feature.text}
          </Card>
        ))}
      </Reveal>
      {/* #endregion */}
    </Stack>
  );
}
`,s=`export interface Feature {
  title: string;
  text: string;
}

export const features: Feature[] = [
  { title: "Pedidos", text: "Do carrinho à entrega, com o status de cada etapa." },
  { title: "Clientes", text: "Histórico de compras e contatos num só lugar." },
  { title: "Estoque", text: "Saldo por depósito e aviso de reposição." },
  { title: "Faturas", text: "Emissão, vencimento e conciliação." },
  { title: "Entregas", text: "Rotas do dia e prova de entrega." },
  { title: "Relatórios", text: "Receita, margem e giro por período." },
];
`,c=i(),l=[`Pedidos`,`Clientes`,`Estoque`];function u(n){return(0,c.jsx)(t,{...n,className:`grid w-full max-w-lg grid-cols-3 gap-3`,children:l.map(t=>(0,c.jsx)(e,{title:t,variant:`outlined`},t))})}var d=r({name:`Reveal`,slug:`reveal`,category:`dados`,summary:`Conteúdo que entra com movimento quando a rolagem chega nele, inteiro ou em cascata, sem esconder nada no HTML do servidor.`,thumbnail:(0,c.jsx)(`div`,{className:`grid w-72 grid-cols-3 gap-2`,children:l.map((e,t)=>(0,c.jsx)(`div`,{className:`rounded-lg border border-border bg-card p-3 text-meta`,style:{opacity:.4+t*.3,translate:`0 ${(2-t)*6}px`},children:e},e))}),usage:{component:u,children:`<Card title="Pedidos" />
<Card title="Clientes" />
<Card title="Estoque" />`,controls:[{prop:`effect`,kind:`segment`,options:[`rise`,`fade`,`scale`,`blur`]},{prop:`stagger`,kind:`switch`,initial:!0},{prop:`once`,kind:`switch`,initial:!0}]},api:[`Reveal`],guide:{props:[{title:`Cascata`,text:"Com `stagger`, quem entra são os filhos diretos, um depois do outro: `true` usa 40 ms entre eles, e um número dá o intervalo em ms. A cascata para no oitavo passo, então uma lista longa não demora a aparecer. A peça é o próprio contêiner: a grade vai no `className`.",example:n(`reveal-grade-em-cascata`,{"grade-em-cascata.tsx":o,"recursos.ts":s},{layout:`app`,height:`fill`})},{title:`Efeitos`,text:'`effect` é `"rise"`, `"fade"`, `"scale"`, `"blur"` (padrão `"rise"`). Todos duram 320 ms, o teto de movimento do kit. Com `once={false}`, o conteúdo volta a esperar quando sai da tela e entra de novo; `delay` atrasa a entrada, e `threshold` diz quanto do bloco precisa estar à vista.',example:n(`reveal-efeitos`,{"efeitos.tsx":a},{layout:`app`,height:`fill`})}],examples:[]},a11y:{notes:[`No HTML do servidor o conteúdo está inteiro e visível: buscadores, leitores sem JavaScript e a primeira pintura não dependem do movimento.`,`O que já está à vista ao carregar não anima nem pisca. Só o que está abaixo da dobra espera escondido, depois que o navegador assume.`,"No movimento reduzido (`prefers-reduced-motion`), nada se esconde nem se move.",`A ordem de leitura e de foco é a do DOM: a cascata muda só o instante em que cada filho aparece.`]},related:[`Card`,`Skeleton`,`List`],whenToUse:`Use em páginas de apresentação e painéis longos, para dar ritmo ao que aparece na rolagem: seções, grades de recursos, depoimentos, números.

- Não use em conteúdo que a pessoa precisa ler na hora (formulário, tabela de trabalho): ali o movimento atrasa.
- Para item que entra e sai de uma lista, a **List** já anima sozinha.
- Para o lugar de um conteúdo que carrega, use o **Skeleton**.`});export{d as default};