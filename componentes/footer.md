# Footer

O rodapé do site: a marca com a frase dela, as colunas de links, as redes sociais e a faixa de baixo com os direitos e os links legais.

```tsx
import { Footer } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `brand` | `ReactNode` | — | A marca (logo e nome). |
| `brandHref` | `string` | — | Destino da marca (a página inicial): com ele, a marca vira link. |
| `description` | `ReactNode` | — | A frase da marca, sob o logo. |
| `columns` | `readonly FooterColumn[]` | `[]` | As colunas de links. No `layout="simple"`, os links de todas as colunas viram uma linha só, sem os títulos. |
| `social` | `readonly FooterSocialLink[]` | `[]` | As redes sociais: ícones com nome acessível. |
| `children` | `ReactNode` | — | Conteúdo próprio junto da marca: a assinatura da newsletter, um selo de segurança, o endereço. |
| `copyright` | `ReactNode` | — | A linha de direitos, na faixa de baixo ("© 2026 Loja Aurora"). O kit não escreve o ano sozinho: no servidor ele não sabe a data da pessoa. |
| `legal` | `readonly FooterLink[] \| ReactNode` | — | Os links legais da faixa de baixo (termos, privacidade), ou um nó próprio. |
| `actions` | `ReactNode` | — | Controles no fim da faixa de baixo: o `ThemeToggle`, o seletor de idioma. |
| `layout` | `"columns" \| "simple"` | `"columns"` | A forma: `columns` (a marca de um lado e as colunas de links do outro) ou `simple` (tudo centrado, numa coluna estreita, para um app pequeno). Padrão: `"columns"`. |
| `tone` | `"plain" \| "muted" \| "inverse"` | `"plain"` | O fundo, como na `Section`: `plain` (o da página, com um fio em cima), `muted` (a faixa cinza) ou `inverse` (o tema escuro, qualquer que seja o da página). Padrão: `"plain"`. |
| `width` | `ContainerWidth` | `"contained"` | A largura do conteúdo (a do `Container`). Padrão: `"contained"`. |
| `headingLevel` | `HeadingLevel` | `2` | O nível do título de cada coluna. Padrão: 2. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<FooterPart>` | — | Classes por parte (`footerParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-layout` (`"columns" | "simple"`): A forma em vigor (`layout`).
  - `data-tone` (`"plain" | "muted" | "inverse"`): O fundo (`tone`).
- `classNames.container`
- `classNames.main`
- `classNames.intro`
- `classNames.brand`
- `classNames.description`
- `classNames.content`
- `classNames.social`
- `classNames.socialLink`
  - `data-external`: O link sai do site.
- `classNames.nav`
- `classNames.column`
- `classNames.columnTitle`
- `classNames.links`
- `classNames.link`
  - `data-external`: O link sai do site.
- `classNames.badge`
- `classNames.bottom`
- `classNames.copyright`
- `classNames.legal`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [FooterColumn](https://geminexus.github.io/Reactify/api/tipos/FooterColumn.md), [FooterLink](https://geminexus.github.io/Reactify/api/tipos/FooterLink.md), [FooterPart](https://geminexus.github.io/Reactify/api/tipos/FooterPart.md), [FooterSocialLink](https://geminexus.github.io/Reactify/api/tipos/FooterSocialLink.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

## Anatomia

- `className`: Raiz
- `classNames.container`: Contêiner de largura
- `classNames.main`: Faixa de cima
- `classNames.intro`: Bloco da marca
- `classNames.brand`: Marca
- `classNames.description`: Frase da marca
- `classNames.content`: Conteúdo próprio (children)
- `classNames.social`: Redes sociais
- `classNames.socialLink`: Link de rede
- `classNames.nav`: Navegação
- `classNames.column`: Coluna
- `classNames.columnTitle`: Título da coluna
- `classNames.links`: Lista de links
- `classNames.link`: Link
- `classNames.badge`: Selo do link
- `classNames.bottom`: Faixa de baixo
- `classNames.copyright`: Direitos
- `classNames.legal`: Links legais
- `classNames.actions`: Controles

## Guia

### Props

#### Colunas, redes e faixa de baixo

`columns` é a lista de colunas, cada uma com `title` e `links` (`label`, `href` e, se quiser, `badge`). Os links passam pelo `linkRenderer` do `KitProvider`, como toda navegação do kit. `social` recebe ícones de qualquer biblioteca com o `label` que o leitor de tela diz. A faixa de baixo junta `copyright`, `legal` (links ou um nó seu) e `actions` (o `ThemeToggle`, o seletor de idioma). O `children` entra junto da marca: aqui, a assinatura da novidade. O kit não escreve o ano sozinho: no servidor ele não sabe a data da pessoa.

O link que sai do site é decidido pelo `href`: outro host ou outro esquema (`isExternalHref`) abre em nova aba, com `rel` seguro, e o leitor de tela ouve “abre em nova aba” depois do texto (veja “Status do serviço”). `external` no link força um lado ou o outro (`external: false` num subdomínio seu, `true` num PDF). As redes de `social` sempre abrem em nova aba.

```tsx title="completo.tsx"
import { Button, Footer, TextField, ThemeToggle, toast } from "@geminexus/reactify";
import { useState } from "react";

import { columns, legal, social } from "./links";
import { Brand } from "./marca";

// A assinatura da novidade: um campo e um botão, na coluna da marca.
function Newsletter() {
  const [email, setEmail] = useState<string>();
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!email) return;
        toast.success("Inscrição feita", { description: `Vamos escrever para ${email}.` });
        setEmail(undefined);
      }}
    >
      <TextField
        label="Novidades por e-mail"
        placeholder="voce@loja.com.br"
        inputType="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
      />
      <Button type="submit" variant="tonal">
        Assinar
      </Button>
    </form>
  );
}

function SiteFooter() {
  return (
    <Footer
      brand={<Brand />}
      brandHref="/"
      description="Pedidos, estoque e faturas da sua loja num só lugar."
      columns={columns}
      social={social}
      copyright="© 2026 Balcão Sistemas. Todos os direitos reservados."
      legal={legal}
      actions={<ThemeToggle />}
    >
      <Newsletter />
    </Footer>
  );
}
```

```tsx title="links.tsx"
import {
  Chip,
  type FooterColumn,
  type FooterLink,
  type FooterSocialLink,
} from "@geminexus/reactify";
import { CameraIcon, MessageCircleIcon, PlayIcon, RssIcon } from "lucide-react";

export const columns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Pedidos", href: "/recursos/pedidos" },
      { label: "Estoque", href: "/recursos/estoque" },
      { label: "Faturas", href: "/recursos/faturas" },
      {
        label: "Entregas",
        href: "/recursos/entregas",
        badge: (
          <Chip variant="tonal" color="primary" density="compact">
            Novo
          </Chip>
        ),
      },
      { label: "Preços", href: "/precos" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "/sobre" },
      { label: "Clientes", href: "/clientes" },
      { label: "Trabalhe com a gente", href: "/vagas" },
      { label: "Imprensa", href: "/imprensa" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Fale com o suporte", href: "/contato" },
      // Outro host: o kit abre em nova aba e avisa o leitor de tela.
      { label: "Status do serviço", href: "https://status.example.com" },
      { label: "Documentação da API", href: "https://docs.example.com" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Termos de uso", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];

// O ícone é de qualquer biblioteca; o `label` é o nome que o leitor de tela diz.
export const social: FooterSocialLink[] = [
  { label: "Fotos da Balcão no Instagram", href: "https://instagram.com", icon: <CameraIcon /> },
  { label: "Canal da Balcão no YouTube", href: "https://youtube.com", icon: <PlayIcon /> },
  {
    label: "Comunidade de lojistas",
    href: "https://chat.example.com",
    icon: <MessageCircleIcon />,
  },
  { label: "Blog da Balcão", href: "https://blog.example.com", icon: <RssIcon /> },
];

export const legal: FooterLink[] = [
  { label: "Termos", href: "/termos" },
  { label: "Privacidade", href: "/privacidade" },
];
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

/** A marca do rodapé: o ícone e o nome. */
export function Brand() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary-outline" />
      Balcão
    </span>
  );
}
```

#### Rodapé simples

`layout` é `"columns"`, `"simple"` (padrão `"columns"`). No `simple`, tudo fica centrado numa coluna: a marca, os links de todas as colunas numa linha só (sem os títulos), as redes e os direitos. Serve ao app pequeno e à página de uma tela só.

```tsx title="simples.tsx"
import { Footer } from "@geminexus/reactify";

import { social } from "./links";
import { Brand } from "./marca";

function SimpleFooter() {
  return (
    // No `simple`, os links das colunas viram uma linha só, sem os títulos.
    <Footer
      layout="simple"
      brand={<Brand />}
      brandHref="/"
      columns={[
        {
          title: "Links",
          links: [
            { label: "Recursos", href: "/recursos" },
            { label: "Preços", href: "/precos" },
            { label: "Ajuda", href: "/ajuda" },
            { label: "Privacidade", href: "/privacidade" },
          ],
        },
      ]}
      social={social.slice(0, 3)}
      copyright="© 2026 Balcão Sistemas"
    />
  );
}
```

```tsx title="links.tsx"
import {
  Chip,
  type FooterColumn,
  type FooterLink,
  type FooterSocialLink,
} from "@geminexus/reactify";
import { CameraIcon, MessageCircleIcon, PlayIcon, RssIcon } from "lucide-react";

export const columns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Pedidos", href: "/recursos/pedidos" },
      { label: "Estoque", href: "/recursos/estoque" },
      { label: "Faturas", href: "/recursos/faturas" },
      {
        label: "Entregas",
        href: "/recursos/entregas",
        badge: (
          <Chip variant="tonal" color="primary" density="compact">
            Novo
          </Chip>
        ),
      },
      { label: "Preços", href: "/precos" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "/sobre" },
      { label: "Clientes", href: "/clientes" },
      { label: "Trabalhe com a gente", href: "/vagas" },
      { label: "Imprensa", href: "/imprensa" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Fale com o suporte", href: "/contato" },
      // Outro host: o kit abre em nova aba e avisa o leitor de tela.
      { label: "Status do serviço", href: "https://status.example.com" },
      { label: "Documentação da API", href: "https://docs.example.com" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Termos de uso", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];

// O ícone é de qualquer biblioteca; o `label` é o nome que o leitor de tela diz.
export const social: FooterSocialLink[] = [
  { label: "Fotos da Balcão no Instagram", href: "https://instagram.com", icon: <CameraIcon /> },
  { label: "Canal da Balcão no YouTube", href: "https://youtube.com", icon: <PlayIcon /> },
  {
    label: "Comunidade de lojistas",
    href: "https://chat.example.com",
    icon: <MessageCircleIcon />,
  },
  { label: "Blog da Balcão", href: "https://blog.example.com", icon: <RssIcon /> },
];

export const legal: FooterLink[] = [
  { label: "Termos", href: "/termos" },
  { label: "Privacidade", href: "/privacidade" },
];
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

/** A marca do rodapé: o ícone e o nome. */
export function Brand() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary-outline" />
      Balcão
    </span>
  );
}
```

#### Fundo

`tone` é o mesmo da `Section`: `"plain"`, `"muted"`, `"inverse"` (padrão `"plain"`). `plain` usa o fundo da página com um fio em cima; `muted` é a faixa cinza; `inverse` põe o rodapé no tema escuro, qualquer que seja o da página, e todos os papéis de cor trocam juntos.

```tsx title="fundos.tsx"
import { ButtonToggle, Footer, type FooterProps } from "@geminexus/reactify";
import { useState } from "react";

import { columns, legal } from "./links";
import { Brand } from "./marca";

type Tone = NonNullable<FooterProps["tone"]>;

function FooterTones() {
  const [tone, setTone] = useState<Tone>("inverse");
  return (
    <div className="flex w-full flex-col gap-4 pt-4">
      <ButtonToggle
        label="Fundo do rodapé"
        mandatory
        className="self-start"
        value={[tone]}
        onValueChange={([value]) => setTone(value as Tone)}
        items={[
          { value: "plain", label: "plain" },
          { value: "muted", label: "muted" },
          { value: "inverse", label: "inverse" },
        ]}
      />
      <Footer
        tone={tone}
        brand={<Brand />}
        description="Pedidos, estoque e faturas da sua loja num só lugar."
        columns={columns.slice(0, 3)}
        copyright="© 2026 Balcão Sistemas"
        legal={legal}
      />
    </div>
  );
}
```

```tsx title="links.tsx"
import {
  Chip,
  type FooterColumn,
  type FooterLink,
  type FooterSocialLink,
} from "@geminexus/reactify";
import { CameraIcon, MessageCircleIcon, PlayIcon, RssIcon } from "lucide-react";

export const columns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Pedidos", href: "/recursos/pedidos" },
      { label: "Estoque", href: "/recursos/estoque" },
      { label: "Faturas", href: "/recursos/faturas" },
      {
        label: "Entregas",
        href: "/recursos/entregas",
        badge: (
          <Chip variant="tonal" color="primary" density="compact">
            Novo
          </Chip>
        ),
      },
      { label: "Preços", href: "/precos" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "/sobre" },
      { label: "Clientes", href: "/clientes" },
      { label: "Trabalhe com a gente", href: "/vagas" },
      { label: "Imprensa", href: "/imprensa" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Fale com o suporte", href: "/contato" },
      // Outro host: o kit abre em nova aba e avisa o leitor de tela.
      { label: "Status do serviço", href: "https://status.example.com" },
      { label: "Documentação da API", href: "https://docs.example.com" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Termos de uso", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];

// O ícone é de qualquer biblioteca; o `label` é o nome que o leitor de tela diz.
export const social: FooterSocialLink[] = [
  { label: "Fotos da Balcão no Instagram", href: "https://instagram.com", icon: <CameraIcon /> },
  { label: "Canal da Balcão no YouTube", href: "https://youtube.com", icon: <PlayIcon /> },
  {
    label: "Comunidade de lojistas",
    href: "https://chat.example.com",
    icon: <MessageCircleIcon />,
  },
  { label: "Blog da Balcão", href: "https://blog.example.com", icon: <RssIcon /> },
];

export const legal: FooterLink[] = [
  { label: "Termos", href: "/termos" },
  { label: "Privacidade", href: "/privacidade" },
];
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

/** A marca do rodapé: o ícone e o nome. */
export function Brand() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary-outline" />
      Balcão
    </span>
  );
}
```

### Exemplos

#### Fim da página, com a chamada

O par que fecha uma página de apresentação: o `CallToAction` na cor da marca e, logo depois, o rodapé no tema escuro, com as quatro colunas, as redes e o `ThemeToggle` na faixa de baixo. No Celular (pela barra do exemplo), as colunas ficam duas a duas e a faixa de baixo empilha.

```tsx title="fim-da-pagina.tsx"
import { CallToAction, Footer, ThemeToggle } from "@geminexus/reactify";

import { columns, legal, social } from "./links";
import { Brand } from "./marca";

function PageEnd() {
  return (
    <div className="w-full bg-background">
      {/* A chamada repete o convite; o rodapé vem logo depois, no tema escuro. */}
      <CallToAction
        color="primary"
        title="Pronto para fechar o mês mais cedo?"
        description="Crie a conta em dois minutos e importe o catálogo hoje."
        actions={[
          { label: "Começar grátis", href: "/cadastro" },
          { label: "Falar com vendas", href: "/contato" },
        ]}
      />
      <Footer
        tone="inverse"
        brand={<Brand />}
        brandHref="/"
        description="Pedidos, estoque e faturas da sua loja num só lugar."
        columns={columns}
        social={social}
        copyright="© 2026 Balcão Sistemas. Todos os direitos reservados."
        legal={legal}
        actions={<ThemeToggle />}
      />
    </div>
  );
}
```

```tsx title="links.tsx"
import {
  Chip,
  type FooterColumn,
  type FooterLink,
  type FooterSocialLink,
} from "@geminexus/reactify";
import { CameraIcon, MessageCircleIcon, PlayIcon, RssIcon } from "lucide-react";

export const columns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Pedidos", href: "/recursos/pedidos" },
      { label: "Estoque", href: "/recursos/estoque" },
      { label: "Faturas", href: "/recursos/faturas" },
      {
        label: "Entregas",
        href: "/recursos/entregas",
        badge: (
          <Chip variant="tonal" color="primary" density="compact">
            Novo
          </Chip>
        ),
      },
      { label: "Preços", href: "/precos" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "/sobre" },
      { label: "Clientes", href: "/clientes" },
      { label: "Trabalhe com a gente", href: "/vagas" },
      { label: "Imprensa", href: "/imprensa" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Fale com o suporte", href: "/contato" },
      // Outro host: o kit abre em nova aba e avisa o leitor de tela.
      { label: "Status do serviço", href: "https://status.example.com" },
      { label: "Documentação da API", href: "https://docs.example.com" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Termos de uso", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];

// O ícone é de qualquer biblioteca; o `label` é o nome que o leitor de tela diz.
export const social: FooterSocialLink[] = [
  { label: "Fotos da Balcão no Instagram", href: "https://instagram.com", icon: <CameraIcon /> },
  { label: "Canal da Balcão no YouTube", href: "https://youtube.com", icon: <PlayIcon /> },
  {
    label: "Comunidade de lojistas",
    href: "https://chat.example.com",
    icon: <MessageCircleIcon />,
  },
  { label: "Blog da Balcão", href: "https://blog.example.com", icon: <RssIcon /> },
];

export const legal: FooterLink[] = [
  { label: "Termos", href: "/termos" },
  { label: "Privacidade", href: "/privacidade" },
];
```

```tsx title="marca.tsx"
import { StoreIcon } from "lucide-react";

/** A marca do rodapé: o ícone e o nome. */
export function Brand() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary-outline" />
      Balcão
    </span>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Passa pela marca, pelas redes, por cada link e pelos controles, na ordem da tela. |

- A raiz é o `footer` da página. Dentro dele há uma navegação só, com nome (“Rodapé”, de `messages.footerNavigation`): os links legais ficam fora dela, numa lista, para não repetir marco.
- Cada coluna é uma lista nomeada pelo título dela. O título é um `h2` por padrão (`headingLevel`, padrão `2`).
- O link de rede mostra só o ícone: o `label` é obrigatório e vira o nome do link; sem ele, o kit avisa no console em desenvolvimento.
- No toque, cada link tem 44px de altura; no mouse, a lista fica mais densa.

## Quando usar e quando não usar

Use no fim de um site ou de uma página de apresentação.

- Dentro do app (com `AppShell`), o rodapé quase nunca cabe: os links de ajuda e de conta vão na navegação.
- Para a faixa de convite antes do rodapé, use o **CallToAction**.

## Veja também

- [CallToAction](https://geminexus.github.io/Reactify/componentes/call-to-action.md)
- [Section](https://geminexus.github.io/Reactify/componentes/section.md)
- [AppBar](https://geminexus.github.io/Reactify/componentes/app-bar.md)
