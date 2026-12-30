# Reveal

Conteúdo que entra com movimento quando a rolagem chega nele, inteiro ou em cascata, sem esconder nada no HTML do servidor.

```tsx
import { Reveal } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode` | — | O conteúdo que entra. Com `stagger`, cada filho direto entra na sua vez. |
| `effect` | `RevealEffect` | `"rise"` | Como o conteúdo chega: `rise` (sobe 12px com fade), `fade`, `scale` (cresce de 96%) ou `blur` (ganha foco). Padrão: `"rise"`. |
| `delay` | `number` | `0` | Espera antes de entrar, em ms. Padrão: 0. |
| `stagger` | `boolean \| number` | `false` | Os filhos diretos entram em sequência: `true` usa 40 ms entre um e outro; um número, esse intervalo em ms. A cascata para no oitavo passo. Padrão: `false` (o bloco entra inteiro). |
| `once` | `boolean` | `true` | Anima só na primeira vez à vista. Com `false`, o conteúdo volta a esperar quando sai da tela e entra de novo. Padrão: `true`. |
| `threshold` | `number` | `0.15` | Fração do bloco que precisa estar à vista para entrar (0 a 1). Padrão: 0.15. |
| `className` | `string` | — | Classes da raiz. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onReveal` | `() => void` | Chamada quando o conteúdo entra (para começar um contador, um vídeo). |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-reveal` (`"pending" | "shown"`): `pending` enquanto o conteúdo espera fora da tela; `shown` depois de entrar. Sem o atributo, o conteúdo já estava à vista ao carregar e não animou.
  - `data-effect` (`"rise" | "fade" | "scale" | "blur"`): O efeito em vigor (`effect`).
  - `data-stagger`: Os filhos entram em sequência (`stagger`).

Tipos do kit citados: [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [RevealEffect](https://geminexus.github.io/Reactify/api/tipos/RevealEffect.md).

## Guia

### Props

#### Cascata

Com `stagger`, quem entra são os filhos diretos, um depois do outro: `true` usa 40 ms entre eles, e um número dá o intervalo em ms. A cascata para no oitavo passo, então uma lista longa não demora a aparecer. A peça é o próprio contêiner: a grade vai no `className`.

```tsx title="grade-em-cascata.tsx"
import { Card, Reveal, Stack } from "@geminexus/reactify";

import { features } from "./recursos";

function StaggeredGrid() {
  return (
    <Stack gap="lg" className="w-full">
      <p className="text-body text-muted-foreground">
        Role a moldura: os cartões entram em sequência quando chegam à tela.
      </p>
      {/* O espaço empurra a grade para baixo da dobra. */}
      <div className="h-[520px] rounded-lg border border-dashed border-border" />
      <Reveal stagger className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
        {features.map((feature) => (
          <Card key={feature.title} title={feature.title} variant="outlined">
            {feature.text}
          </Card>
        ))}
      </Reveal>
    </Stack>
  );
}
```

```ts title="recursos.ts"
export interface Feature {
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
```

#### Efeitos

`effect` é `"rise"`, `"fade"`, `"scale"`, `"blur"` (padrão `"rise"`). Todos duram 320 ms, o teto de movimento do kit. Com `once={false}`, o conteúdo volta a esperar quando sai da tela e entra de novo; `delay` atrasa a entrada, e `threshold` diz quanto do bloco precisa estar à vista.

```tsx title="efeitos.tsx"
import { Card, Reveal, Stack } from "@geminexus/reactify";

const effects = [
  { effect: "rise", text: "Sobe 12px enquanto aparece. O padrão." },
  { effect: "fade", text: "Só aparece, sem se mover." },
  { effect: "scale", text: "Cresce de 96% até o tamanho." },
  { effect: "blur", text: "Ganha foco enquanto aparece." },
] as const;

function Effects() {
  return (
    <Stack gap="lg" className="w-full max-w-md">
      <p className="text-body text-muted-foreground">Role a moldura para ver cada efeito.</p>
      <div className="h-[520px] rounded-lg border border-dashed border-border" />
      {effects.map(({ effect, text }) => (
        // `once={false}`: o cartão volta a esperar quando sai da tela.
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
```

## Acessibilidade

- No HTML do servidor o conteúdo está inteiro e visível: buscadores, leitores sem JavaScript e a primeira pintura não dependem do movimento.
- O que já está à vista ao carregar não anima nem pisca. Só o que está abaixo da dobra espera escondido, depois que o navegador assume.
- No movimento reduzido (`prefers-reduced-motion`), nada se esconde nem se move.
- A ordem de leitura e de foco é a do DOM: a cascata muda só o instante em que cada filho aparece.

## Quando usar e quando não usar

Use em páginas de apresentação e painéis longos, para dar ritmo ao que aparece na rolagem: seções, grades de recursos, depoimentos, números.

- Não use em conteúdo que a pessoa precisa ler na hora (formulário, tabela de trabalho): ali o movimento atrasa.
- Para item que entra e sai de uma lista, a **List** já anima sozinha.
- Para o lugar de um conteúdo que carrega, use o **Skeleton**.

## Veja também

- [Card](https://geminexus.github.io/Reactify/componentes/card.md)
- [Skeleton](https://geminexus.github.io/Reactify/componentes/skeleton.md)
- [List](https://geminexus.github.io/Reactify/componentes/list.md)
