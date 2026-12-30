# Accordion

Seções que abrem e fecham no lugar, uma embaixo da outra: perguntas frequentes, grupos de configuração, detalhes de uma etapa.

```tsx
import { Accordion, AccordionItem } from "@geminexus/reactify";
```

## API

### Accordion

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `multiple` | `boolean` | `false` | Vários itens abertos ao mesmo tempo. Padrão: `false` (abrir um fecha o outro). |
| `value` | `string \| readonly string[] \| null` | — | O item aberto, controlado pelo app (`null`: nenhum). Use com `onValueChange`. |
| `defaultValue` | `string \| readonly string[] \| null` | — | O item aberto de início, sem controlar. |
| `items` | `readonly AccordionItemConfig[]` | — | Os itens, em configuração. Alternativa a `children` com `AccordionItem`. |
| `children` | `ReactNode` | — | Os itens, como `AccordionItem`. Alternativa a `items`. |
| `variant` | `AccordionVariant` | `"plain"` | O estilo: `plain` (só os fios entre os itens), `outlined` (moldura) ou `tonal` (fundo suave). Padrão: `"plain"`. |
| `separated` | `boolean` | `false` | Cada item vira um bloco próprio, com espaço entre eles. Padrão: `false`. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | A altura do cabeçalho; aceita valor por breakpoint. Sem ela, vale a densidade da subárvore. |
| `chevron` | `"start" \| "end"` | `"end"` | O lado da seta. Padrão: `"end"`. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | O nível do título de cada item (`h2` a `h6`). Padrão: 3. |
| `disabled` | `boolean` | — | Desabilita todos os itens. |
| `keepMounted` | `boolean` | `false` | Mantém o conteúdo fechado no DOM (para a busca do site, ou estado de formulário). Padrão: `false`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<AccordionPart>` | — | Classes por parte (`accordionParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `((value: string \| null) => void) \| ((value: string[]) => void)` | Recebe o `id` do item aberto, ou `null` quando fecha. |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-separated`: Cada item é um bloco próprio (`separated`).
- `classNames.item`
  - `data-open`: O item está aberto.
  - `data-disabled`: O item (ou o acordeão) está desabilitado.
- `classNames.header`
- `classNames.trigger`
- `classNames.icon`
- `classNames.text`
- `classNames.title`
- `classNames.description`
- `classNames.append`
- `classNames.chevron`
- `classNames.panel`
- `classNames.content`

Tipos do kit citados: [AccordionItemConfig](https://geminexus.github.io/Reactify/api/tipos/AccordionItemConfig.md), [AccordionPart](https://geminexus.github.io/Reactify/api/tipos/AccordionPart.md), [AccordionVariant](https://geminexus.github.io/Reactify/api/tipos/AccordionVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

### AccordionItem

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `ReactNode \| ((state: AccordionItemState) => ReactNode)` | — | O conteúdo do painel; em função, recebe `{ open, close, toggle }`. |
| `id` (obrigatória) | `string` | — | Chave estável do item: é o que `value` e `defaultValue` guardam. |
| `className` | `string` | — | Classes do item (a raiz dele), só nesta instância. |
| `title` (obrigatória) | `ReactNode` | — | O título, sempre à vista. |
| `prependIcon` | `ReactNode` | — | Ícone antes do título. |
| `disabled` | `boolean` | — | Não abre nem fecha. |
| `description` | `ReactNode` | — | Linha de apoio abaixo do título, também sempre à vista. |
| `append` | `ReactNode` | — | Conteúdo depois do título, antes da seta (um `Chip` de status, uma contagem). Fica dentro do botão do cabeçalho: não ponha nada clicável. |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [AccordionItemState](https://geminexus.github.io/Reactify/api/tipos/AccordionItemState.md).

## Anatomia

- `className`: Raiz
- `classNames.item`: Item
- `classNames.header`: Título (h2 a h6)
- `classNames.trigger`: Botão do cabeçalho
- `classNames.icon`: Ícone
- `classNames.text`: Coluna de texto
- `classNames.title`: Título
- `classNames.description`: Descrição
- `classNames.append`: Conteúdo depois do título
- `classNames.chevron`: Seta
- `classNames.panel`: Painel que abre
- `classNames.content`: Conteúdo

## Peças

### AccordionItem

O item escrito como filho, no lugar de `items`: `id`, `title` e o conteúdo em `children`, com as mesmas `description`, `prependIcon`, `append` e `disabled`. Em função, o conteúdo recebe `{ open, close, toggle }` e age no próprio item. Só funciona dentro de um `Accordion`.

```tsx title="item.tsx"
import { Accordion, AccordionItem, Button } from "@geminexus/reactify";
import { MapPinIcon, TruckIcon } from "lucide-react";

function ItemsAsChildren() {
  return (
    <div className="w-full max-w-xl">
      <Accordion variant="outlined" defaultValue="endereco">
        <AccordionItem
          id="endereco"
          title="Endereço de entrega"
          description="Rua das Acácias, 120, Curitiba"
          prependIcon={<MapPinIcon aria-hidden />}
        >
          {({ close }) => (
            <div className="flex flex-col items-start gap-3">
              <p>Quem recebe precisa apresentar um documento com foto.</p>
              <Button variant="flat" color="primary" size="sm" onClick={close}>
                Confirmar endereço
              </Button>
            </div>
          )}
        </AccordionItem>
        <AccordionItem
          id="frete"
          title="Frete"
          description="Entrega padrão, até 5 dias úteis"
          prependIcon={<TruckIcon aria-hidden />}
        >
          A entrega expressa chega em 2 dias úteis, por um valor a mais.
        </AccordionItem>
      </Accordion>
    </div>
  );
}
```

[API do AccordionItem](https://geminexus.github.io/Reactify/api/AccordionItem.md)

## Guia

### Props

#### Estilo e itens separados

`variant` é `"plain"`, `"outlined"`, `"tonal"` (padrão `"plain"`): só os fios entre os itens, uma moldura ou um fundo suave. Com `separated`, cada item vira um bloco próprio, com espaço entre eles.

```tsx title="variantes.tsx"
import { Accordion, type AccordionItemConfig } from "@geminexus/reactify";

const items: AccordionItemConfig[] = [
  {
    id: "prazo",
    title: "Qual o prazo de entrega?",
    content: "Capitais recebem em até 3 dias úteis; as demais cidades, em até 7.",
  },
  {
    id: "troca",
    title: "Como peço uma troca?",
    content: "Pela página do pedido, em até 30 dias depois da entrega.",
  },
  {
    id: "nota",
    title: "Onde encontro a nota fiscal?",
    content: "No e-mail de faturamento e na página do pedido.",
  },
];

const variants = ["plain", "outlined", "tonal"] as const;

function AccordionVariants() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-x-8 gap-y-10">
      {variants.map((variant) => (
        <section key={variant} className="flex min-w-0 flex-col gap-3">
          <p className="text-meta font-semibold text-muted-foreground">{variant}</p>
          <Accordion items={items} variant={variant} defaultValue="troca" />
        </section>
      ))}
      {variants.map((variant) => (
        <section key={variant} className="flex min-w-0 flex-col gap-3">
          <p className="text-meta font-semibold text-muted-foreground">{variant}, separated</p>
          <Accordion items={items} variant={variant} separated defaultValue="troca" />
        </section>
      ))}
    </div>
  );
}
```

#### Vários abertos

Por padrão, abrir um item fecha o outro. Com `multiple`, ficam vários abertos, e `value`, `defaultValue` e `onValueChange` passam a trabalhar com a lista de `id`.

```tsx title="multiplo.tsx"
import { Accordion } from "@geminexus/reactify";

function MultipleOpen() {
  return (
    <div className="w-full max-w-xl">
      {/* Com `multiple`, `defaultValue` e `value` são listas de `id`. */}
      <Accordion
        multiple
        variant="outlined"
        defaultValue={["dimensoes", "garantia"]}
        items={[
          {
            id: "dimensoes",
            title: "Dimensões e peso",
            content: "42 × 18 × 18 cm, 1,3 kg. A embalagem tem 48 × 24 × 24 cm.",
          },
          {
            id: "materiais",
            title: "Materiais",
            content: "Base de alumínio escovado, cúpula de linho e cabo de tecido com 2 m.",
          },
          {
            id: "garantia",
            title: "Garantia",
            content: "12 meses contra defeito de fabricação, com troca na loja ou pelo correio.",
          },
        ]}
      />
    </div>
  );
}
```

#### Ícone, descrição e selo

Cada item aceita `prependIcon`, uma `description` sempre à vista e `append`, o conteúdo entre o título e a seta (um `Chip` de status, uma contagem). O `append` fica dentro do botão do cabeçalho: nada clicável ali.

```tsx title="cabecalho.tsx"
import { Accordion, Chip } from "@geminexus/reactify";
import { CreditCardIcon, PackageIcon, TruckIcon } from "lucide-react";

function RichHeader() {
  return (
    <div className="w-full max-w-xl">
      <Accordion
        variant="outlined"
        defaultValue="entrega"
        items={[
          {
            id: "itens",
            title: "Itens do pedido",
            description: "3 produtos, 1 volume",
            prependIcon: <PackageIcon aria-hidden />,
            // O selo fica dentro do botão do cabeçalho: nada clicável aqui.
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Separado
              </Chip>
            ),
            content: "Luminária de mesa, cabo de 2 m e lâmpada de 9 W, embalados juntos.",
          },
          {
            id: "entrega",
            title: "Entrega",
            description: "Transportadora Rota Sul, previsão para sexta-feira",
            prependIcon: <TruckIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="progress" density="compact">
                Em transporte
              </Chip>
            ),
            content:
              "Saiu do centro de distribuição de Curitiba na terça-feira. O código de rastreio foi enviado por e-mail.",
          },
          {
            id: "pagamento",
            title: "Pagamento",
            description: "Cartão de crédito, em 3 parcelas sem juros",
            prependIcon: <CreditCardIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="warning" density="compact">
                Em análise
              </Chip>
            ),
            content:
              "A operadora costuma confirmar em até 1 hora. Você recebe um aviso quando aprovar.",
          },
        ]}
      />
    </div>
  );
}
```

#### Seta e densidade

`chevron="start"` leva a seta para antes do título, e o conteúdo alinha com ele; serve à lista que parece árvore. `density` muda a altura do cabeçalho; sem ela, vale a densidade da subárvore.

```tsx title="seta-e-densidade.tsx"
import { Accordion, type AccordionItemConfig } from "@geminexus/reactify";

const categories: AccordionItemConfig[] = [
  {
    id: "iluminacao",
    title: "Iluminação",
    content: "Luminárias, lâmpadas, fitas de LED e pendentes.",
  },
  { id: "cozinha", title: "Cozinha", content: "Panelas, utensílios, potes e organizadores." },
  { id: "escritorio", title: "Escritório", content: "Cadeiras, mesas, suportes e papelaria." },
];

function ChevronAndDensity() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-8">
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">Seta no começo</p>
        <Accordion items={categories} chevron="start" defaultValue="cozinha" />
      </section>
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">Seta no começo, compacto</p>
        <Accordion items={categories} chevron="start" density="compact" defaultValue="cozinha" />
      </section>
    </div>
  );
}
```

#### Controlado

`value` com `onValueChange` deixa o app abrir e fechar de fora; `null` é tudo fechado. Sem controlar, `defaultValue` diz o que abre de início.

```tsx title="controlado.tsx"
import { Accordion, Button } from "@geminexus/reactify";
import { useState } from "react";

const sections = [
  { id: "resumo", title: "Resumo", content: "Pedido #4821, 14 itens, entrega em Curitiba." },
  { id: "historico", title: "Histórico", content: "Criado na segunda-feira, pago na terça-feira." },
  { id: "observacoes", title: "Observações", content: "Entregar na portaria, das 9h às 18h." },
];

function ControlledAccordion() {
  // `null`: tudo fechado.
  const [open, setOpen] = useState<string | null>("resumo");
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setOpen("observacoes")}>
          Abrir observações
        </Button>
        <Button size="sm" variant="text" onClick={() => setOpen(null)}>
          Fechar tudo
        </Button>
      </div>
      <Accordion items={sections} variant="outlined" value={open} onValueChange={setOpen} />
    </div>
  );
}
```

### Exemplos

#### Perguntas frequentes da loja

A forma mais comum: as perguntas em `items`, no estilo `plain`, com a primeira aberta. O título da seção é um `h2`, e as perguntas saem em `h3` (o `headingLevel` padrão, `3`).

```tsx title="faq-da-loja.tsx"
import { Accordion, Button } from "@geminexus/reactify";
import { MessageCircleIcon } from "lucide-react";

import { questions } from "./perguntas";

function StoreFaq() {
  return (
    <section className="flex w-full max-w-2xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-heading text-foreground">Perguntas frequentes</h2>
        <p className="text-ui text-muted-foreground">
          Entrega, trocas e pagamento. Não achou a resposta? Fale com a gente.
        </p>
      </header>
      {/* Os títulos da página são `h2`: as perguntas ficam um nível abaixo, em `h3` (o padrão). */}
      <Accordion
        defaultValue="prazo"
        items={questions.map((question) => ({
          id: question.id,
          title: question.title,
          content: question.answer,
        }))}
      />
      <div>
        <Button prependIcon={<MessageCircleIcon aria-hidden />}>Falar com o atendimento</Button>
      </div>
    </section>
  );
}
```

```ts title="perguntas.ts"
export interface Question {
  id: string;
  title: string;
  answer: string;
}

export const questions: Question[] = [
  {
    id: "prazo",
    title: "Qual o prazo de entrega?",
    answer:
      "Pedidos pagos até as 14h saem no mesmo dia. Capitais recebem em até 3 dias úteis; as demais cidades, em até 7. O prazo exato aparece no carrinho, antes do pagamento.",
  },
  {
    id: "frete",
    title: "Quando o frete é grátis?",
    answer:
      "Em compras acima de R$ 199 para as regiões Sul e Sudeste. Nas demais, o desconto no frete aparece no carrinho.",
  },
  {
    id: "troca",
    title: "Como peço uma troca ou devolução?",
    answer:
      "Abra o pedido em Meus pedidos e escolha Trocar item, em até 30 dias depois da entrega. A primeira troca tem frete grátis, e o reembolso sai em até 5 dias úteis depois que o produto chega ao nosso estoque.",
  },
  {
    id: "pagamento",
    title: "Quais formas de pagamento a loja aceita?",
    answer: "Pix, boleto e cartão de crédito em até 6 parcelas sem juros.",
  },
  {
    id: "nota",
    title: "Onde encontro a nota fiscal?",
    answer:
      "A nota vai para o seu e-mail quando o pedido é faturado e fica disponível na página do pedido.",
  },
];
```

#### Configurações em grupos, com status

Cada grupo de configuração é um bloco (`separated`, `outlined`), com o status no `append` e o resumo na `description`: dá para ler a situação da loja sem abrir nada. O grupo que o plano não cobre fica `disabled`.

```tsx title="configuracoes.tsx"
import { Accordion, Button, Chip } from "@geminexus/reactify";
import { BellIcon, CreditCardIcon, ReceiptTextIcon, TruckIcon } from "lucide-react";

function StoreSettings() {
  return (
    <div className="w-full max-w-2xl">
      <Accordion
        multiple
        separated
        variant="outlined"
        defaultValue={["fiscal"]}
        items={[
          {
            id: "pagamentos",
            title: "Pagamentos",
            description: "Pix, boleto e cartão em até 6 parcelas",
            prependIcon: <CreditCardIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Ativo
              </Chip>
            ),
            content: (
              <p>
                Os repasses caem na conta da loja em 2 dias úteis. O parcelamento sem juros vale
                para compras acima de R$ 120.
              </p>
            ),
          },
          {
            id: "fiscal",
            title: "Nota fiscal",
            description: "Certificado digital vence em 12 dias",
            prependIcon: <ReceiptTextIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="warning" density="compact">
                Atenção
              </Chip>
            ),
            content: (
              <div className="flex flex-col items-start gap-3">
                <p>
                  Sem um certificado válido, a loja não emite nota e os pedidos ficam parados no
                  faturamento.
                </p>
                <Button size="sm" variant="flat" color="primary">
                  Renovar certificado
                </Button>
              </div>
            ),
          },
          {
            id: "entregas",
            title: "Entregas",
            description: "2 transportadoras, retirada na loja desligada",
            prependIcon: <TruckIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Ativo
              </Chip>
            ),
            content: (
              <p>
                Rota Sul atende o Sul e o Sudeste; Expresso Norte, as demais regiões. O prazo
                mostrado no carrinho soma 1 dia de separação.
              </p>
            ),
          },
          {
            id: "avisos",
            title: "Avisos ao cliente",
            description: "Disponível no plano Loja Completa",
            prependIcon: <BellIcon aria-hidden />,
            disabled: true,
            content: "E-mail e mensagem a cada mudança de status do pedido.",
          },
        ]}
      />
    </div>
  );
}
```

#### Etapas que fecham ao concluir

O botão de dentro do painel conclui a etapa e abre a próxima, pelo `value` controlado; na última, o `close` do conteúdo em função fecha o item. O selo Concluído aparece no `append`.

```tsx title="checkout.tsx"
import { Accordion, AccordionItem, Alert, Button, Chip } from "@geminexus/reactify";
import { useState } from "react";

const steps = [
  {
    id: "endereco",
    title: "Endereço de entrega",
    summary: "Rua das Acácias, 120, Curitiba",
    text: "Quem recebe precisa apresentar um documento com foto.",
    action: "Usar este endereço",
  },
  {
    id: "frete",
    title: "Frete",
    summary: "Entrega padrão, até 5 dias úteis",
    text: "A entrega expressa chega em 2 dias úteis, por um valor a mais.",
    action: "Manter entrega padrão",
  },
  {
    id: "pagamento",
    title: "Pagamento",
    summary: "Pix, com 5% de desconto",
    text: "O código Pix vale por 30 minutos depois de fechar o pedido.",
    action: "Pagar com Pix",
  },
];

function CheckoutSteps() {
  const [open, setOpen] = useState<string | null>("endereco");
  const [done, setDone] = useState<string[]>([]);
  const finished = done.length === steps.length;

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Accordion variant="outlined" value={open} onValueChange={setOpen}>
        {steps.map((step, index) => (
          <AccordionItem
            key={step.id}
            id={step.id}
            title={`${index + 1}. ${step.title}`}
            description={step.summary}
            append={
              done.includes(step.id) ? (
                <Chip variant="tonal" color="success" density="compact">
                  Concluído
                </Chip>
              ) : undefined
            }
          >
            {({ close }) => (
              <div className="flex flex-col items-start gap-3">
                <p>{step.text}</p>
                <Button
                  variant="flat"
                  color="primary"
                  size="sm"
                  onClick={() => {
                    setDone((current) => [...new Set([...current, step.id])]);
                    // Concluir abre a próxima etapa; a última só fecha.
                    const next = steps[index + 1];
                    if (next) setOpen(next.id);
                    else close();
                  }}
                >
                  {step.action}
                </Button>
              </div>
            )}
          </AccordionItem>
        ))}
      </Accordion>
      {finished && (
        <Alert tone="success" title="Tudo certo">
          As três etapas estão concluídas. Abra uma delas para rever.
        </Alert>
      )}
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Passa por cada cabeçalho, na ordem da tela. |
| `Enter` `Espaço` | Abre ou fecha o item do cabeçalho em foco. |

- Cada cabeçalho é um botão dentro de um título (`headingLevel`), com `aria-expanded`; o painel aberto é uma região com o nome do cabeçalho.
- Escolha o `headingLevel` pela página: um nível abaixo do título da seção em que o acordeão está.
- O item `disabled` não abre nem fecha. A `description` e o `append` entram no nome do botão: mantenha os dois curtos.
- Fechado, o conteúdo sai do DOM; `keepMounted` o mantém (para a busca da página ou o estado de um formulário).

## Quando usar e quando não usar

Use para conteúdo que a pessoa abre um trecho por vez: perguntas frequentes, grupos de configuração, detalhes de cada etapa.

- Para trocar de visão sem empilhar, use as **Tabs**.
- Para um texto longo com Ler mais, use o **ExpandableText**.
- Para etapas em ordem com avanço e validação, use o **Stepper**.
- Não esconda no acordeão o que quase todo mundo precisa ler: deixe à vista.

## Veja também

- [Tabs](https://geminexus.github.io/Reactify/componentes/tabs.md)
- [Stepper](https://geminexus.github.io/Reactify/componentes/stepper.md)
- [Card](https://geminexus.github.io/Reactify/componentes/card.md)
