# PricingCard

Um plano numa tabela de preços: nome, para quem serve, preço na moeda do app, o botão e a lista do que inclui, com destaque para o recomendado.

```tsx
import { PricingCard } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `name` (obrigatória) | `ReactNode` | — | O nome do plano ("Essencial"). |
| `description` | `ReactNode` | — | Para quem ele serve, em uma frase. |
| `price` (obrigatória) | `number \| ReactNode` | — | O preço: um número (formatado na moeda do `KitProvider`; 0 mostra `messages.pricingFree`) ou um texto próprio ("Sob consulta"). |
| `period` | `ReactNode` | — | O período do preço ("/mês", "por usuário ao mês"). Só com preço em número maior que 0. |
| `previousPrice` | `number` | — | O preço cheio, riscado ao lado do atual (a promoção, o anual com desconto). |
| `features` | `readonly (string \| PricingFeature)[]` | — | O que o plano inclui: textos, ou itens com `included: false` para o que ele não tem. |
| `action` | `ReactNode` | — | O botão do plano (um `Button` com `href`). |
| `footnote` | `ReactNode` | — | Texto pequeno no fim ("Cobrado anualmente"). |
| `featured` | `boolean \| string` | `false` | O plano recomendado: ganha o fio da cor primária e o selo. `true` usa `messages.pricingFeatured` ("Mais escolhido"); um texto troca o selo. |
| `children` | `ReactNode` | — | Conteúdo livre entre o botão e a lista. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | O nível do nome do plano. Padrão: 3. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<PricingCardPart>` | — | Classes por parte (`pricingCardParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-featured`: O plano em destaque (`featured`).
- `classNames.badge`
- `classNames.header`
- `classNames.name`
- `classNames.description`
- `classNames.price`
- `classNames.amount`
- `classNames.period`
- `classNames.action`
- `classNames.features`
- `classNames.feature`
  - `data-included`: O item faz parte do plano.
- `classNames.featureIcon`
- `classNames.footnote`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [PricingCardPart](https://geminexus.github.io/Reactify/api/tipos/PricingCardPart.md), [PricingFeature](https://geminexus.github.io/Reactify/api/tipos/PricingFeature.md).

## Anatomia

- `className`: Raiz
- `classNames.badge`: Selo do destaque
- `classNames.header`: Cabeçalho
- `classNames.name`: Nome do plano (h2 a h6)
- `classNames.description`: Descrição
- `classNames.price`: Linha do preço
- `classNames.amount`: Valor
- `classNames.period`: Período
- `classNames.action`: Botão
- `classNames.features`: Lista
- `classNames.feature`: Item da lista
- `classNames.featureIcon`: Ícone do item
- `classNames.footnote`: Nota do fim

## Guia

### Props

#### Planos lado a lado

Cada plano é um `PricingCard`, e a `Grid` os põe lado a lado enquanto cabem; no celular, um por linha. `featured` destaca o recomendado com o fio primário e o selo. Em `features`, um texto é um item que o plano tem, e `{ label, included: false }` é um que ele não tem: sai apagado, com um ×, e o leitor de tela ouve que não está incluso. Dê o botão preenchido só ao plano em destaque.

```tsx title="planos.tsx"
import { Button, Grid, PricingCard } from "@geminexus/reactify";

import { plans } from "./planos";

function Plans() {
  return (
    <Grid minItemWidth={16} maxColumns={3} className="w-full">
      {plans.map((plan) => (
        <PricingCard
          key={plan.id}
          name={plan.name}
          description={plan.description}
          price={plan.monthly}
          period="/mês"
          features={plan.features}
          featured={plan.featured}
          action={
            <Button
              variant={plan.featured ? "flat" : "outlined"}
              color="primary"
              href={`/cadastro?plano=${plan.id}`}
              block
            >
              {plan.cta}
            </Button>
          }
        />
      ))}
    </Grid>
  );
}
```

```ts title="planos.ts"
import type { PricingCardProps } from "@geminexus/reactify";

type Plan = Pick<PricingCardProps, "description" | "features" | "featured"> & {
  id: string;
  name: string;
  /** O preço por mês, no plano mensal e no anual (por mês, cobrado de uma vez). */
  monthly: number;
  yearly: number;
  cta: string;
};

export const plans: Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    description: "Para quem está abrindo a primeira loja.",
    monthly: 49,
    yearly: 39,
    cta: "Começar",
    features: [
      "1 loja",
      "Até 500 pedidos por mês",
      "2 usuários",
      { label: "Conciliação de faturas", included: false },
      { label: "Relatórios por e-mail", included: false },
    ],
  },
  {
    id: "profissional",
    name: "Profissional",
    description: "Para a loja que cresce e precisa de controle.",
    monthly: 129,
    yearly: 99,
    cta: "Testar 14 dias grátis",
    featured: true,
    features: [
      "3 lojas",
      "Pedidos ilimitados",
      "10 usuários",
      "Conciliação de faturas",
      { label: "Relatórios por e-mail", included: false },
    ],
  },
  {
    id: "rede",
    name: "Rede",
    description: "Para redes com várias lojas e depósitos.",
    monthly: 349,
    yearly: 279,
    cta: "Começar",
    features: [
      "Lojas ilimitadas",
      "Pedidos ilimitados",
      "Usuários ilimitados",
      "Conciliação de faturas",
      "Relatórios por e-mail",
    ],
  },
];
```

#### Preço cheio e nota

`previousPrice` mostra o preço cheio riscado ao lado do atual. `featured` com um texto troca o selo, e `footnote` é a linha pequena do fim, para a condição da oferta.

```tsx title="promocao.tsx"
import { Button, PricingCard } from "@geminexus/reactify";

function Promotion() {
  return (
    <PricingCard
      className="w-full max-w-sm"
      name="Profissional"
      description="Para a loja que cresce e precisa de controle."
      price={99}
      previousPrice={129}
      period="/mês"
      featured="Oferta de lançamento"
      features={["3 lojas", "Pedidos ilimitados", "10 usuários", "Conciliação de faturas"]}
      action={
        <Button variant="flat" color="primary" href="/cadastro?plano=profissional" block>
          Aproveitar a oferta
        </Button>
      }
      footnote="Preço válido nos 12 primeiros meses. Depois, R$ 129 por mês."
    />
  );
}
```

#### Grátis e sob consulta

O `price` em número sai na moeda e no idioma do `KitProvider`, sem os centavos quando é redondo; o zero vira o texto de `messages.pricingFree`. Um texto no lugar do número aparece como veio. O `period` só acompanha o preço em número maior que zero.

```tsx title="gratis-e-sob-consulta.tsx"
import { Button, Grid, PricingCard } from "@geminexus/reactify";

function FreeAndCustom() {
  return (
    <Grid minItemWidth={16} maxColumns={2} className="w-full max-w-3xl">
      <PricingCard
        name="Inicial"
        description="Para conhecer o sistema, sem prazo."
        // O zero vira o texto de `messages.pricingFree`, e o período some.
        price={0}
        period="/mês"
        features={["1 loja", "Até 50 pedidos por mês", "1 usuário"]}
        action={
          <Button variant="outlined" color="primary" href="/cadastro" block>
            Criar conta grátis
          </Button>
        }
      />
      <PricingCard
        name="Sob medida"
        description="Para operações com integração própria."
        price="Sob consulta"
        features={["Tudo do plano Rede", "Integração com o seu ERP", "Gerente de conta"]}
        action={
          <Button variant="outlined" color="primary" href="/contato" block>
            Falar com vendas
          </Button>
        }
      />
    </Grid>
  );
}
```

#### Conteúdo livre

O `children` entra entre o botão e a lista. Na tela de assinatura de um app, cabe ali o uso do mês.

```tsx title="conteudo-livre.tsx"
import { Button, PricingCard, Progress } from "@geminexus/reactify";

function CurrentPlan() {
  return (
    <PricingCard
      className="w-full max-w-sm"
      name="Essencial"
      description="O plano atual da Loja Aurora."
      price={49}
      period="/mês"
      features={["1 loja", "Até 500 pedidos por mês", "2 usuários"]}
      action={
        <Button variant="outlined" color="primary" href="/configuracoes/plano" block>
          Mudar de plano
        </Button>
      }
      footnote="Próxima cobrança em 12 de janeiro."
    >
      {/* O `children` entra entre o botão e a lista: aqui, o uso do mês. */}
      <Progress value={412} max={500} label="Pedidos no mês" showValue />
    </PricingCard>
  );
}
```

### Exemplos

#### Mensal ou anual

Um `ButtonToggle` troca o ciclo de cobrança, e o app passa o preço do ciclo escolhido. No anual, o preço mensal vira o `previousPrice`, e a `footnote` diz como a cobrança acontece.

```tsx title="mensal-ou-anual.tsx"
import { Button, ButtonToggle, Grid, PricingCard, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { plans } from "./planos";

const billing = [
  { value: "monthly", label: "Mensal" },
  { value: "yearly", label: "Anual (até 23% a menos)" },
];

function MonthlyOrYearly() {
  const [cycle, setCycle] = useState("yearly");
  const yearly = cycle === "yearly";
  return (
    <Stack gap="lg" className="w-full items-center">
      <ButtonToggle
        label="Ciclo de cobrança"
        items={billing}
        value={[cycle]}
        onValueChange={([next]) => next !== undefined && setCycle(next)}
        mandatory
      />
      <Grid minItemWidth={16} maxColumns={3} className="w-full">
        {plans.map((plan) => (
          <PricingCard
            key={plan.id}
            name={plan.name}
            description={plan.description}
            price={yearly ? plan.yearly : plan.monthly}
            previousPrice={yearly ? plan.monthly : undefined}
            period="/mês"
            featured={plan.featured}
            features={plan.features}
            footnote={
              yearly ? "Cobrado uma vez por ano." : "Cobrado todo mês. Cancele quando quiser."
            }
            action={
              <Button
                variant={plan.featured ? "flat" : "outlined"}
                color="primary"
                href={`/cadastro?plano=${plan.id}&ciclo=${cycle}`}
                block
              >
                {plan.cta}
              </Button>
            }
          />
        ))}
      </Grid>
    </Stack>
  );
}
```

```ts title="planos.ts"
import type { PricingCardProps } from "@geminexus/reactify";

type Plan = Pick<PricingCardProps, "description" | "features" | "featured"> & {
  id: string;
  name: string;
  /** O preço por mês, no plano mensal e no anual (por mês, cobrado de uma vez). */
  monthly: number;
  yearly: number;
  cta: string;
};

export const plans: Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    description: "Para quem está abrindo a primeira loja.",
    monthly: 49,
    yearly: 39,
    cta: "Começar",
    features: [
      "1 loja",
      "Até 500 pedidos por mês",
      "2 usuários",
      { label: "Conciliação de faturas", included: false },
      { label: "Relatórios por e-mail", included: false },
    ],
  },
  {
    id: "profissional",
    name: "Profissional",
    description: "Para a loja que cresce e precisa de controle.",
    monthly: 129,
    yearly: 99,
    cta: "Testar 14 dias grátis",
    featured: true,
    features: [
      "3 lojas",
      "Pedidos ilimitados",
      "10 usuários",
      "Conciliação de faturas",
      { label: "Relatórios por e-mail", included: false },
    ],
  },
  {
    id: "rede",
    name: "Rede",
    description: "Para redes com várias lojas e depósitos.",
    monthly: 349,
    yearly: 279,
    cta: "Começar",
    features: [
      "Lojas ilimitadas",
      "Pedidos ilimitados",
      "Usuários ilimitados",
      "Conciliação de faturas",
      "Relatórios por e-mail",
    ],
  },
];
```

## Acessibilidade

- Cada plano é um `article` com o nome num heading (`headingLevel`, padrão `3`): dá para pular de plano em plano pelos títulos.
- O que o plano inclui é uma lista (`ul`). No item com `included: false`, a cor não é o único sinal: o ícone muda e um texto só para o leitor de tela (`messages.pricingNotIncluded`) vem antes do item.
- O selo do destaque é texto, lido antes do nome do plano.
- O botão vem do app: dê a ele um rótulo que diga o plano quando os três botões tiverem o mesmo texto (`aria-label="Assinar o plano Rede"`).

## Quando usar e quando não usar

Use para mostrar os planos de um produto: na seção de preços de uma página de apresentação e na tela de assinatura de um app.

- Para comparar muitos recursos linha a linha entre os planos, use uma tabela (**DataTable**).
- Para um cartão de conteúdo qualquer, use o **Card**.
- Mais de quatro planos lado a lado dificultam a escolha: agrupe ou esconda os menos usados.

## Veja também

- [Grid](https://geminexus.github.io/Reactify/componentes/grid.md)
- [Section](https://geminexus.github.io/Reactify/componentes/section.md)
- [Card](https://geminexus.github.io/Reactify/componentes/card.md)
