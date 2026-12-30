# CallToAction

A faixa de chamada no fim da página: o convite, uma frase e as ações, num painel destacado ou de ponta a ponta, centrada ou dividida com uma imagem.

```tsx
import { CallToAction } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `eyebrow` | `ReactNode` | — | Rótulo acima do título ("Comece hoje", um `Chip`). |
| `title` (obrigatória) | `ReactNode` | — | O convite, em uma frase. |
| `description` | `ReactNode` | — | Uma frase que tira a última dúvida. |
| `actions` | `readonly CallToActionAction[] \| ReactNode` | — | As ações. Uma lista de `ActionConfig` vira os botões do kit (a primeira em destaque, as outras em contorno; `href` navega, `onSelect` que devolve promessa fica em andamento); um nó entra como veio (os seus `Button`). @example actions={[{ label: "Começar grátis", href: "/cadastro" }, { label: "Falar com vendas", href: "/contato" }]} |
| `children` | `ReactNode` | — | Conteúdo no lugar das ações ou depois delas: o campo de e-mail em linha, um formulário curto. |
| `note` | `ReactNode` | — | Texto pequeno no fim ("Sem cartão de crédito. Cancele quando quiser."). |
| `media` | `ReactNode` | — | A imagem ou a peça ao lado do texto. Só aparece no `layout="split"`, a partir do breakpoint `md` do contêiner; abaixo dele, vai para baixo do texto. |
| `layout` | `"centered" \| "split"` | `"centered"` | A forma: `centered` (tudo no centro) ou `split` (texto de um lado e as ações, ou a `media`, do outro; empilha quando o contêiner estreita). Padrão: `"centered"`. |
| `variant` | `"card" \| "plain"` | `"card"` | A superfície: `card` (um painel de cantos arredondados, dentro das calhas da página) ou `plain` (a faixa na largura toda, sem painel). Padrão: `"card"`. |
| `color` | `"neutral" \| "primary" \| "inverse"` | `"neutral"` | A cor da superfície: `neutral` (o tonal neutro; no `plain`, sem fundo), `primary` (a cor da marca, com o texto e os botões no par de contraste dela) ou `inverse` (o tema escuro, qualquer que seja o da página). Padrão: `"neutral"`. |
| `backdrop` | `KitBackdrop` | `"none"` | O desenho de fundo, o mesmo do `Hero`: `grid`, `dots` ou `glow`. Decorativo. Padrão: `"none"`. |
| `width` | `ContainerWidth` | `"contained"` | A largura do conteúdo (a do `Container`). Padrão: `"contained"`. |
| `headingLevel` | `HeadingLevel` | `2` | O nível do título. Padrão: 2. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<CallToActionPart>` | — | Classes por parte (`callToActionParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-layout` (`"centered" | "split"`): A forma em vigor (`layout`).
  - `data-variant` (`"card" | "plain"`): A superfície (`variant`).
  - `data-color` (`"neutral" | "primary" | "inverse"`): A cor da superfície (`color`).
  - `data-backdrop` (`"none" | "grid" | "dots" | "glow"`): O desenho de fundo (`backdrop`).
- `classNames.container`
- `classNames.panel`
- `classNames.backdrop`
- `classNames.body`
- `classNames.eyebrow`
- `classNames.title`
- `classNames.description`
- `classNames.actions`
- `classNames.action`
- `classNames.content`
- `classNames.note`
- `classNames.media`

Tipos do kit citados: [CallToActionAction](https://geminexus.github.io/Reactify/api/tipos/CallToActionAction.md), [CallToActionPart](https://geminexus.github.io/Reactify/api/tipos/CallToActionPart.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBackdrop](https://geminexus.github.io/Reactify/api/tipos/KitBackdrop.md).

## Anatomia

- `className`: Raiz
- `classNames.container`: Contêiner de largura
- `classNames.panel`: Painel
- `classNames.backdrop`: Desenho de fundo
- `classNames.body`: Coluna de texto
- `classNames.eyebrow`: Rótulo
- `classNames.title`: Título
- `classNames.description`: Descrição
- `classNames.actions`: Ações
- `classNames.action`: Botão de ação
- `classNames.content`: Conteúdo próprio (children)
- `classNames.note`: Nota
- `classNames.media`: Mídia

## Guia

### Props

#### Centrada, com as ações do kit

`actions` recebe uma lista de `ActionConfig`, a mesma forma da barra e do menu: a primeira sai em destaque e as outras, em contorno. Com `href`, a ação é um link de verdade; com `onSelect` que devolve promessa, o botão fica em andamento sozinho. Se preferir desenhar os botões, `actions` também aceita um nó. `eyebrow` e `note` são as linhas pequenas de cima e de baixo.

```tsx title="centrada.tsx"
import { CallToAction } from "@geminexus/reactify";

function CenteredCall() {
  return (
    <CallToAction
      eyebrow="Comece hoje"
      title="Pronto para fechar o mês mais cedo?"
      description="Crie a conta em dois minutos e importe o catálogo da sua loja hoje."
      actions={[
        { label: "Começar grátis", href: "/cadastro" },
        { label: "Falar com vendas", href: "/contato" },
      ]}
      note="14 dias grátis. Sem cartão de crédito."
    />
  );
}
```

#### Cor da superfície

`color` é `"neutral"`, `"primary"`, `"inverse"` (padrão `"neutral"`). `neutral` é o tonal neutro do tema. Na `primary`, a faixa usa a cor da marca e o conteúdo troca os papéis de cor por ela: o texto e o contorno usam a cor de contraste, e o botão em destaque fica claro com o texto na cor da marca, sempre no par AA do tema. `inverse` põe a faixa no tema escuro, qualquer que seja o da página.

```tsx title="cores.tsx"
import { ButtonToggle, CallToAction, type CallToActionProps } from "@geminexus/reactify";
import { useState } from "react";

type Color = NonNullable<CallToActionProps["color"]>;

function CallColors() {
  const [color, setColor] = useState<Color>("primary");
  return (
    <div className="flex w-full flex-col gap-2 pt-4">
      <ButtonToggle
        label="Cor da superfície"
        mandatory
        className="self-center"
        value={[color]}
        onValueChange={([value]) => setColor(value as Color)}
        items={[
          { value: "neutral", label: "neutral" },
          { value: "primary", label: "primary" },
          { value: "inverse", label: "inverse" },
        ]}
      />
      {/* Na `primary`, o texto e os botões usam o par de contraste da marca:
          o botão em destaque fica claro, com o texto na cor dela. */}
      <CallToAction
        color={color}
        title="Leve a sua loja para o Balcão"
        description="Mais de 2 mil lojas fecham o caixa por aqui todo dia."
        actions={[
          { label: "Criar a conta", href: "/cadastro" },
          { label: "Ver os planos", href: "/precos" },
        ]}
      />
    </div>
  );
}
```

#### Dividida, com imagem

`layout="split"` põe o texto de um lado e a `media` do outro; sem `media`, são as ações que vão para o outro lado. Abaixo do breakpoint `md` do contêiner (768px), tudo empilha na ordem de leitura: veja no Celular, pela barra do exemplo.

```tsx title="dividida.tsx"
import { CallToAction } from "@geminexus/reactify";

import { MonthPanel } from "./painel";

function SplitCall() {
  return (
    // Com `media`, o texto e as ações ficam de um lado e a peça, do outro.
    <CallToAction
      layout="split"
      eyebrow="Financeiro"
      title="O fechamento do mês em uma tarde"
      description="As faturas se conciliam sozinhas com os pedidos: você só confere as exceções."
      actions={[
        { label: "Experimentar", href: "/cadastro" },
        { label: "Como funciona", href: "/recursos/faturas" },
      ]}
      media={<MonthPanel />}
    />
  );
}
```

```tsx title="painel.tsx"
import { Card, Metric } from "@geminexus/reactify";

/** A "captura" ao lado da chamada: uma peça viva, que segue o tema. */
export function MonthPanel() {
  return (
    <Card variant="outlined" title="Fechamento de dezembro" className="w-full text-start shadow-lg">
      <div className="flex flex-col gap-5">
        <Metric
          size="lg"
          label="Faturado no mês"
          value={48290}
          format="currency"
          delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
        />
        <Metric label="Faturas conciliadas" value={312} format="integer" />
      </div>
    </Card>
  );
}
```

#### Faixa de ponta a ponta e desenho de fundo

`variant` é `"card"`, `"plain"` (padrão `"card"`): `card` é o painel de cantos arredondados dentro das calhas da página; `plain` tira o painel, e a cor pinta a faixa inteira (no `neutral`, fica sem fundo). `backdrop` é o mesmo desenho do `Hero`: `"none"`, `"grid"`, `"dots"`, `"glow"`, decorativo e só com tokens.

```tsx title="faixa.tsx"
import { CallToAction } from "@geminexus/reactify";

function BandCall() {
  return (
    // `plain` tira o painel: a faixa vai de ponta a ponta, aqui no tema
    // escuro (`inverse`) e com as ações do outro lado do texto.
    <CallToAction
      variant="plain"
      color="inverse"
      layout="split"
      backdrop="dots"
      title="Fale com quem já usa"
      description="Marque uma conversa de 20 minutos com um lojista da sua região."
      actions={[
        { label: "Marcar a conversa", href: "/contato" },
        { label: "Ler os casos", href: "/clientes" },
      ]}
    />
  );
}
```

### Exemplos

#### Com campo de e-mail

O `children` recebe o formulário no lugar das ações (ou depois delas): um campo e um botão numa linha. O rótulo do campo continua à vista; a `note` tira a última objeção.

```tsx title="com-email.tsx"
import { Button, CallToAction, TextField, toast } from "@geminexus/reactify";
import { useState } from "react";

function EmailCall() {
  const [email, setEmail] = useState<string>();
  return (
    <CallToAction
      title="Receba o guia de fechamento de caixa"
      description="Um e-mail por semana com um passo do fechamento, do estoque às faturas."
      note="Sem propaganda. Saia quando quiser."
    >
      {/* O `children` recebe o formulário no lugar das ações. */}
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!email) return;
          toast.success("Guia a caminho", { description: `Enviamos para ${email}.` });
          setEmail(undefined);
        }}
      >
        <TextField
          label="Seu e-mail"
          placeholder="voce@loja.com.br"
          inputType="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />
        <Button type="submit" variant="flat" color="primary">
          Quero o guia
        </Button>
      </form>
    </CallToAction>
  );
}
```

## Acessibilidade

- A raiz é uma `section` nomeada pelo título, que é um `h2` por padrão (`headingLevel`, padrão `2`).
- Na cor `primary` e na `inverse`, texto, contorno e botões usam os pares de contraste do tema: nada depende de classe do app para passar AA.
- O desenho de fundo é decorativo (`aria-hidden`) e não recebe clique.
- A ordem de leitura é a da tela: rótulo, título, descrição, ações, conteúdo, nota e mídia.

## Quando usar e quando não usar

Use uma vez por página, perto do fim, para repetir o convite principal.

- Para abrir a página, use o **Hero**.
- Para uma faixa de conteúdo com título e grade (recursos, preços), use a **Section**.
- Para um aviso dentro do app, com uma ação, use o **Alert**.

## Veja também

- [Hero](https://geminexus.github.io/Reactify/componentes/hero.md)
- [Section](https://geminexus.github.io/Reactify/componentes/section.md)
- [Footer](https://geminexus.github.io/Reactify/componentes/footer.md)
