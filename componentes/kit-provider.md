# KitProvider

A fronteira do kit com o app: idioma, moeda, link do router, rota ativa, tela do celular e padrões de props, num provider só na raiz.

```tsx
import { KitProvider, KitDefaults } from "@geminexus/reactify";
```

## API

### KitProvider

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `messages` | `Partial<KitMessages> \| KitMessagesByLocale` | — | Mensagens a trocar. Sem `messages`, o `locale` escolhe o catálogo que o kit traz (pt-BR e en-US; outro locale fica em pt-BR, com um aviso no console). Um objeto parcial troca textos sobre o catálogo do `locale` (ou sobre as do provider de fora, sem `locale`). Um mapa por locale (`{ "es-ES": { retry: "Reintentar" } }`) usa a entrada do `locale` (a exata ou a da mesma língua) sobre o catálogo embutido do locale (o en-US para `en-*`); sem catálogo, o que falta cai em pt-BR. Mapa e objeto parcial não se misturam: em desenvolvimento, um objeto com chaves de mensagem e de locale juntas avisa. Num provider aninhado: sem `locale` novo, herda as mensagens de fora (o objeto parcial entra por cima). Com `locale` novo, vale o catálogo do novo locale (as trocas parciais de fora não passam), e o mapa por locale do provider de fora continua valendo, sobre o embutido daquele locale. |
| `linkRenderer` | `LinkRenderer` | — | Link do router do app; sem ele, o do provider de fora ou `<a href>` comum. Passe uma função estável (`useCallback` ou fora do componente): uma nova a cada render recria o contexto do kit e redesenha tudo que o lê. |
| `locale` | `string` | — | Locale da formatação (números, datas, ordenação). Sem ele, o do provider de fora ou `"pt-BR"`. |
| `dateLocale` | `DayPickerLocale` | — | Locale do calendário (`react-day-picker/locale`), para uma língua que o kit não traz. Vence o que o `locale` escolheria. |
| `currency` | `string` | — | Moeda (ISO 4217) do formato `currency` e do campo de moeda. Sem ela, a do provider de fora ou `"BRL"`. |
| `theme` | `KitTheme` | `"system"` | Tema do app quando não há escolha gravada. Padrão `system`, que segue o `prefers-color-scheme` e acompanha a troca do sistema. A escolha feita por `useTheme().setTheme` fica gravada e vence esta prop ao recarregar; trocar a prop depois de montar troca a escolha (sem gravar). Para a prop ser a única fonte (prop controlada: tema fixo, ou escolha guardada pelo app em outro lugar), passe `themeStorageKey={null}`. Só vale no provider da raiz: o aninhado ignora `theme` e `themeStorageKey` e segue o tema do app. Para outro tema numa subárvore, use `ThemeScope`. |
| `themeStorageKey` | `string \| null` | `"kit-theme"` | Chave da escolha no `localStorage`. Padrão `"kit-theme"`. `null` não grava nem lê: a escolha vive só na memória (o app guarda em outro lugar, como o perfil da pessoa, e passa pela prop `theme`). Ignorada no provider aninhado. |
| `defaults` | `KitDefaults` | — | Padrões de props do app inteiro: `global` para o vocabulário comum (`variant`, `density`, `rounded`) e uma chave por componente (`{ Button: { variant: "tonal" } }`). Perdem para a prop escrita no uso e para todo `KitDefaults` da árvore; a precedência completa está no tipo `KitDefaults` (`lib/kit-defaults`). Na chave do componente cabem também `className` (a raiz) e `classNames` (as partes, `{ Card: { classNames: { title: "…" } } }`). Essas classes não são substituídas: somam às dos `KitDefaults` e às da instância, e no conflito vence a mais interna. As props de valor (`variant` etc.) e os `slots` são substituídos pelo nível mais específico que os define. Um `KitProvider` aninhado não recomeça os padrões: os `defaults` dele entram como mais um nível, dentro dos `KitDefaults` de fora, e os vencem. Para mudar padrões numa subárvore, prefira `KitDefaults`. O objeto pode ir inline: enquanto o conteúdo for igual (comparado em profundidade), o kit não redesenha nada. Função inline (um `render`, um callback) muda a cada render: passe-a estável. |
| `icons` | `Partial<KitIcons>` | — | Ícones a trocar, por papel (`{ close: <XIcon /> }`); os que faltam ficam no padrão (lucide). O ícone precisa desenhar um `<svg>`: o kit o dimensiona por CSS em cada lugar, e o tamanho é decisão dele: o provider tira do `className` do ícone as classes de tamanho (`size-*`, `w-*`, `h-*`, com ou sem variante) e guarda as demais (cor, giro). Passe o ícone decorativo. As chaves e onde cada uma aparece estão no tipo `KitIcons` (`lib/icons`). O objeto pode ir inline. |
| `currentPath` | `string` | — | O caminho da página aberta, do router do app (`/pedidos/42`; a query e o hash são ignorados). Com ele, a `Drawer`, a `BottomNav` e as `Tabs` por `href` marcam o item ativo sozinhos, sem `activeId`: vale o `href` mais longo que é o caminho ou um prefixo dele (`exact` no item exige o caminho inteiro). O `activeId` escrito no uso vence. Sem ele, o do provider de fora. Para ler a rota numa peça, use `useCurrentPath()` (de `helpers`): ela não está no `useKit()`. |
| `display` | `{ mobileBreakpoint?: KitBreakpoint; }` | — | A tela. `mobileBreakpoint` é o breakpoint do celular do app inteiro (padrão `md`, 768px): o `Dialog` abre como sheet abaixo dele, o `Sidebar` vira gaveta e o `AppShell` vira a casca de celular (a prop `mobileBreakpoint` do `AppShell` e o `KitDefaults` vencem). Sem ele, o do provider de fora. |
| `toaster` | `ToasterProps \| false` | — | Configuração do `Toaster` que o provider da raiz monta (`position`, `duration` etc.; padrão `{}`). `false` não monta: o app monta o dele. Um `<Toaster />` do app dentro do provider não desenha nada e avisa no console. Ignorada no provider aninhado. |
| `kit` | `KitConfig` | — | A configuração do app escrita uma vez, de `createKit`. Cada chave dela vale como a prop solta de mesmo nome, que a vence; a troca feita por `useKitConfig().updateConfig` vence as duas (e é descartada quando muda o valor-base efetivo da chave: a prop solta, ou o `kit` quando não há prop). As chaves visuais (`brand`, `radius`…) só valem no provider da raiz; no aninhado avisam e são ignoradas. |
| `preferences` | `KitPreferencesConfig` | — | Como o kit lê e grava as preferências da pessoa (tema, tamanho do texto e densidade): chave de armazenamento, padrões, forma controlada e `onChange`. Vence `kit.preferences`. Só vale no provider da raiz. |
| `nonce` | `string` | — | O `nonce` da requisição (CSP com `script-src 'nonce-…'`). Chega aos scripts do Base UI e ao `KitScript` de dentro do provider; os `<style>` do Base UI ficam desligados (a regra vem no `theme.css`). Só vale no provider da raiz: o aninhado herda. Não entra no `createKit`, pois muda a cada requisição. Não monte um `CSPProvider` do Base UI por fora: o do kit o substitui. |

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onConfigChange` | `(config: KitConfig, changed: ReadonlyArray<keyof KitConfig>) => void` | Chamada pelo `updateConfig` e pelo `resetConfig` quando há chave trocada (patch vazio e reset sem trocas não chamam), com a config em vigor e as chaves trocadas. Não é chamada quando uma prop muda. A troca de uma chave é descartada quando muda o valor-base efetivo dela (a prop solta, ou o `kit` quando não há prop). |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [KitConfig](https://geminexus.github.io/Reactify/api/tipos/KitConfig.md), [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md), [KitIcons](https://geminexus.github.io/Reactify/api/tipos/KitIcons.md), [KitMessages](https://geminexus.github.io/Reactify/api/tipos/KitMessages.md), [KitMessagesByLocale](https://geminexus.github.io/Reactify/api/tipos/KitMessagesByLocale.md), [KitPreferencesConfig](https://geminexus.github.io/Reactify/api/tipos/KitPreferencesConfig.md), [KitTheme](https://geminexus.github.io/Reactify/api/tipos/KitTheme.md), [LinkRenderer](https://geminexus.github.io/Reactify/api/tipos/LinkRenderer.md), [ToasterProps](https://geminexus.github.io/Reactify/api/tipos/ToasterProps.md).

### KitDefaults

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` (obrigatória) | `KitDefaults` | — | Padrões desta subárvore, por cima dos de fora (ver `KitDefaults`, o tipo). Passe um objeto estável (constante de módulo ou `useMemo`): um objeto novo a cada render redesenha todo componente da subárvore que lê padrões. |

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md).

## Peças

### KitDefaults

Padrões de props para uma área da tela: uma barra de ações compacta, um formulário com campos `outlined`. Aninha, e o de dentro vence o de fora; `className` e `classNames` somam.

```tsx title="padroes-da-area.tsx"
import { Button, Card, Chip, KitDefaults } from "@geminexus/reactify";
import { CopyIcon, MailIcon, PrinterIcon, TruckIcon } from "lucide-react";

import { pedido } from "./pedido";

// A barra de ações rápidas é compacta e discreta; o resto da tela segue o app.
// `KitDefaults` é também o tipo do objeto de padrões.
const acoesRapidas: KitDefaults = {
  global: { density: "compact" },
  Button: { variant: "text", size: "sm" },
};

// Aninha: dentro da barra, só o envio muda de estilo; a densidade vem de fora.
const destaque: KitDefaults = { Button: { variant: "tonal", color: "primary" } };

function PadroesDaArea() {
  return (
    <Card
      title={`Pedido ${pedido.codigo}`}
      subtitle={`${pedido.cliente} · ${pedido.itens} itens`}
      className="w-full"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="tonal" color="success">
            Pago
          </Chip>
          <Button prependIcon={<TruckIcon aria-hidden />}>Agendar entrega</Button>
        </div>
        <KitDefaults value={acoesRapidas}>
          <div
            role="group"
            aria-label="Ações rápidas"
            className="flex flex-wrap items-center gap-1 rounded-md border border-border p-1"
          >
            <Button prependIcon={<PrinterIcon aria-hidden />}>Imprimir</Button>
            <Button prependIcon={<CopyIcon aria-hidden />}>Duplicar</Button>
            <KitDefaults value={destaque}>
              <Button prependIcon={<MailIcon aria-hidden />}>Enviar ao cliente</Button>
            </KitDefaults>
          </div>
        </KitDefaults>
      </div>
    </Card>
  );
}
```

```ts title="pedido.ts"
export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Na moeda do provider; a tela formata com o `useFormat` do kit. */
  total: number;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  /** Dia previsto da entrega, em ISO. */
  entregaPrevista: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  criadoEm: "2026-03-09T14:30:00",
  entregaPrevista: "2026-03-12",
};
```

[API do KitDefaults](https://geminexus.github.io/Reactify/api/KitDefaults.md)

## Guia

### Props

#### Setup do app

Monte um `KitProvider` na raiz, em volta do app todo, com o `locale`, a `currency`, o `linkRenderer` e o `currentPath` do router. Clique nos links: a tela troca e a aba ativa segue a rota. Ele monta sozinho o `Toaster`, o host do `confirm()` e o tema.

```tsx title="setup-do-app.tsx"
import {
  Breadcrumbs,
  Button,
  Card,
  KitProvider,
  Tabs,
  useFormat,
  type KitDefaults,
  type LinkRenderer,
} from "@geminexus/reactify";
import { FileTextIcon, PackageIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { pedido } from "./pedido";

// Fora do componente: o mesmo objeto a cada render.
const padroes: KitDefaults = { Button: { variant: "tonal" } };

// No app, este é o `<Link>` e o caminho do router (React Router, Next, TanStack);
// aqui, um estado faz o papel dele.
function useRouterFalso() {
  const [caminho, setCaminho] = useState(`/pedidos/${pedido.codigo}`);
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (a aba) roda antes; se ele cancelar, não navega.
          props.onClick?.(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return { caminho, linkRenderer };
}

const doPedido = `/pedidos/${pedido.codigo}`;
const daFatura = `/faturas/${pedido.codigo}`;

// A tela de cada rota, como o router do app a escolheria.
function Tela({ caminho }: { caminho: string }) {
  const { formatDate, formatNumber } = useFormat();
  const total = (
    <span className="font-semibold tabular-nums">{formatNumber("currency", pedido.total)}</span>
  );
  if (caminho.startsWith("/faturas")) {
    return (
      <>
        <Breadcrumbs
          items={[{ label: "Faturas", href: "/faturas" }, { label: `Fatura ${pedido.codigo}` }]}
        />
        <Card
          title={`Fatura ${pedido.codigo}`}
          subtitle={pedido.cliente}
          actions={
            <Button href={doPedido} prependIcon={<PackageIcon aria-hidden />}>
              Ver o pedido
            </Button>
          }
        >
          <p className="m-0 text-body">Valor: {total}</p>
        </Card>
      </>
    );
  }
  if (caminho === doPedido) {
    return (
      <>
        <Breadcrumbs
          items={[{ label: "Pedidos", href: "/pedidos" }, { label: `Pedido ${pedido.codigo}` }]}
        />
        <Card
          title={`Pedido ${pedido.codigo}`}
          subtitle={`${pedido.cliente} · ${formatDate(pedido.criadoEm, "date")}`}
          actions={
            <Button href={daFatura} prependIcon={<FileTextIcon aria-hidden />}>
              Abrir a fatura
            </Button>
          }
        >
          <p className="m-0 text-body">
            {pedido.itens} itens · {total}
          </p>
        </Card>
      </>
    );
  }
  return (
    <>
      <Breadcrumbs items={[{ label: "Pedidos" }]} />
      <Card
        title="Pedidos da semana"
        actions={
          <Button href={doPedido} prependIcon={<PackageIcon aria-hidden />}>
            Abrir o pedido {pedido.codigo}
          </Button>
        }
      >
        <p className="m-0 text-body">
          {pedido.cliente} · {total}
        </p>
      </Card>
    </>
  );
}

function TelaDoApp({ caminho }: { caminho: string }) {
  return (
    <div className="flex w-full flex-col gap-3">
      {/* A navegação do app: a aba ativa sai do `currentPath`. */}
      <Tabs
        label="Áreas do app"
        tabs={[
          {
            value: "pedidos",
            label: "Pedidos",
            href: "/pedidos",
            icon: <PackageIcon aria-hidden />,
          },
          {
            value: "faturas",
            label: "Faturas",
            href: "/faturas",
            icon: <FileTextIcon aria-hidden />,
          },
        ]}
      />
      <Tela caminho={caminho} />
      <p className="m-0 text-meta text-muted-foreground">
        Rota: <code className="font-mono">{caminho}</code>
      </p>
    </div>
  );
}

// A raiz do app: um provider só, em volta de tudo.
function App() {
  const { caminho, linkRenderer } = useRouterFalso();
  return (
    <KitProvider
      locale="pt-BR"
      currency="BRL"
      linkRenderer={linkRenderer}
      currentPath={caminho}
      defaults={padroes}
    >
      <TelaDoApp caminho={caminho} />
    </KitProvider>
  );
}
```

```ts title="pedido.ts"
export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Na moeda do provider; a tela formata com o `useFormat` do kit. */
  total: number;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  /** Dia previsto da entrega, em ISO. */
  entregaPrevista: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  criadoEm: "2026-03-09T14:30:00",
  entregaPrevista: "2026-03-12",
};
```

#### Idioma e moeda

O `locale` muda junto os textos do kit, o formato de números e datas, a data digitada e o calendário; a `currency` é a moeda do formato `currency`. Abra o calendário nos dois idiomas.

```tsx title="idioma.tsx"
import { ButtonToggle, Card, DateField, KitProvider, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { pedido } from "./pedido";

// O texto do app segue o idioma escolhido; o do kit (calendário, formato da
// data digitada) e os números vêm do `locale` do provider.
const opcoes = {
  "pt-BR": {
    moeda: "BRL",
    pedido: "Pedido",
    criado: "Criado em",
    total: "Total",
    entrega: "Entrega prevista",
  },
  "en-US": {
    moeda: "USD",
    pedido: "Order",
    criado: "Created on",
    total: "Total",
    entrega: "Expected delivery",
  },
} as const;

type Idioma = keyof typeof opcoes;

function ResumoDoPedido({ idioma }: { idioma: Idioma }) {
  const { formatDate, formatNumber } = useFormat();
  const rotulos = opcoes[idioma];
  return (
    <Card
      title={`${rotulos.pedido} ${pedido.codigo}`}
      subtitle={pedido.cliente}
      className="w-full max-w-md"
    >
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">{rotulos.criado}</dt>
        <dd className="m-0 tabular-nums">{formatDate(pedido.criadoEm, "datetime")}</dd>
        <dt className="text-muted-foreground">{rotulos.total}</dt>
        <dd className="m-0 font-semibold tabular-nums">{formatNumber("currency", pedido.total)}</dd>
      </dl>
      <DateField
        label={rotulos.entrega}
        defaultValue={pedido.entregaPrevista}
        valueFormat="iso"
        className="mt-4"
      />
    </Card>
  );
}

function Idioma() {
  const [idioma, setIdioma] = useState<Idioma>("pt-BR");
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ButtonToggle
        label="Idioma do pedido"
        mandatory
        value={[idioma]}
        onValueChange={([proximo]) => proximo && setIdioma(proximo as Idioma)}
        items={[
          { value: "pt-BR", label: "pt-BR · BRL" },
          { value: "en-US", label: "en-US · USD" },
        ]}
      />
      {/* O `lang` diz ao leitor de tela em que língua ler o quadro. */}
      <div lang={idioma} className="flex w-full justify-center">
        <KitProvider locale={idioma} currency={opcoes[idioma].moeda}>
          <ResumoDoPedido idioma={idioma} />
        </KitProvider>
      </div>
    </div>
  );
}
```

```ts title="pedido.ts"
export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Na moeda do provider; a tela formata com o `useFormat` do kit. */
  total: number;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  /** Dia previsto da entrega, em ISO. */
  entregaPrevista: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  criadoEm: "2026-03-09T14:30:00",
  entregaPrevista: "2026-03-12",
};
```

#### Rota ativa

Com o `currentPath`, as `Tabs`, a `Drawer` e a `BottomNav` com `href` marcam o item ativo sozinhas, pelo `href` mais longo que casa; `exact` exige o caminho inteiro.

```tsx title="rota-ativa.tsx"
import { Breadcrumbs, KitProvider, Tabs, type LinkRenderer } from "@geminexus/reactify";
import { BoxIcon, FileTextIcon, TruckIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { pedido } from "./pedido";

const base = `/pedidos/${pedido.codigo}`;

const paginas: Record<string, { titulo?: string; texto: string }> = {
  "/pedidos": { texto: "Todos os pedidos da semana." },
  [base]: { texto: `${pedido.cliente} · ${pedido.itens} itens` },
  [`${base}/itens`]: {
    titulo: "Itens",
    texto: "Arroz 5 kg, feijão 1 kg, óleo 900 ml e mais 3 itens.",
  },
  [`${base}/entregas`]: {
    titulo: "Entregas",
    texto: "Saiu para entrega às 9h; previsão até as 14h.",
  },
};

function RotaAtiva() {
  // No app, o caminho e a navegação vêm do router; aqui, um estado faz o papel dele.
  const [caminho, setCaminho] = useState(`${base}/itens`);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (a aba) roda antes; se ele cancelar, não navega.
          props.onClick?.(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  const pagina = paginas[caminho] ?? paginas["/pedidos"];
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      <div className="flex w-full flex-col gap-3">
        <Breadcrumbs
          items={[
            { label: "Pedidos", href: "/pedidos" },
            ...(caminho.startsWith(base) ? [{ label: `Pedido ${pedido.codigo}`, href: base }] : []),
            ...(pagina.titulo ? [{ label: pagina.titulo }] : []),
          ]}
        />
        {/* Sem `value`: a aba ativa sai do `currentPath`, pelo `href` mais longo que casa. */}
        <Tabs
          label={`Seções do pedido ${pedido.codigo}`}
          tabs={[
            {
              value: "resumo",
              label: "Resumo",
              href: base,
              exact: true,
              icon: <FileTextIcon aria-hidden />,
            },
            {
              value: "itens",
              label: "Itens",
              href: `${base}/itens`,
              count: pedido.itens,
              icon: <BoxIcon aria-hidden />,
            },
            {
              value: "entregas",
              label: "Entregas",
              href: `${base}/entregas`,
              icon: <TruckIcon aria-hidden />,
            },
          ]}
        />
        <p className="m-0 text-body">{pagina.texto}</p>
        <p className="m-0 text-meta text-muted-foreground">
          currentPath: <code className="font-mono">{caminho}</code>
        </p>
      </div>
    </KitProvider>
  );
}
```

```ts title="pedido.ts"
export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Na moeda do provider; a tela formata com o `useFormat` do kit. */
  total: number;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  /** Dia previsto da entrega, em ISO. */
  entregaPrevista: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  criadoEm: "2026-03-09T14:30:00",
  entregaPrevista: "2026-03-12",
};
```

#### Link do router

O `linkRenderer` desenha todo link do kit com o `<Link>` do router, sem recarregar a página. Crie com `createLinkRenderer(Link)`, uma vez, fora do componente: destino interno vai pelo `Link`, e o externo (`https:`, `mailto:`) fica num `<a>` comum. No Next, `createLinkRenderer(Link, { router: "next" })`; no TanStack Router, `{ router: "tanstack" }`, que parte o destino em `to`, `search` e `hash`. Para outro router, `linkProps(href)` devolve as props do destino.

```tsx title="link-do-router.tsx"
import { Breadcrumbs, Button, Chip, KitProvider, createLinkRenderer } from "@geminexus/reactify";
import { FileTextIcon, UserIcon } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ComponentProps } from "react";

import { pedido } from "./pedido";

// Faz o papel do router do app: o `<Link>` dele navega sem recarregar a página.
const NavigateContext = createContext<(to: string) => void>(() => {});

function RouterLink({ to, onClick, ...props }: ComponentProps<"a"> & { to: string }) {
  const navigate = useContext(NavigateContext);
  return (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        // O clique do kit (menu, aba) roda antes; se ele cancelar, não navega.
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        navigate(to);
      }}
    />
  );
}

// Uma vez, fora do componente: a função é estável. Com o React Router é
// `createLinkRenderer(Link)`; no Next e no TanStack Router, a opção `router`.
const linkRenderer = createLinkRenderer(RouterLink);

function useVisitas() {
  const [visitas, setVisitas] = useState<string[]>([]);
  const navegar = useCallback(
    (to: string) => setVisitas((atuais) => [to, ...atuais].slice(0, 3)),
    [],
  );
  return { visitas, navegar };
}

function LinkDoRouter() {
  const { visitas, navegar } = useVisitas();
  return (
    <NavigateContext value={navegar}>
      <KitProvider linkRenderer={linkRenderer}>
        <div className="flex w-full flex-col gap-4">
          <Breadcrumbs
            items={[{ label: "Pedidos", href: "/pedidos" }, { label: `Pedido ${pedido.codigo}` }]}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button href={`/faturas/${pedido.codigo}`} prependIcon={<FileTextIcon aria-hidden />}>
              Abrir a fatura
            </Button>
            <Chip href="/clientes/88" variant="tonal" prependIcon={<UserIcon aria-hidden />}>
              {pedido.cliente}
            </Chip>
          </div>
          <div aria-live="polite" className="text-meta text-muted-foreground">
            {visitas.length === 0 ? (
              "Clique num link: o router navega, sem recarregar."
            ) : (
              <>
                Navegou para <code className="font-mono">{visitas[0]}</code>
                {visitas.length > 1 && ` (antes: ${visitas.slice(1).join(", ")})`}
              </>
            )}
          </div>
        </div>
      </KitProvider>
    </NavigateContext>
  );
}
```

```ts title="pedido.ts"
export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Na moeda do provider; a tela formata com o `useFormat` do kit. */
  total: number;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  /** Dia previsto da entrega, em ISO. */
  entregaPrevista: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  criadoEm: "2026-03-09T14:30:00",
  entregaPrevista: "2026-03-12",
};
```

#### Tela do celular

`display.mobileBreakpoint` diz abaixo de qual breakpoint a tela conta como celular (padrão `md`, 768px): o `mobile` das props, o `useDisplay`, o sheet do `Dialog` e a casca do `AppShell` seguem ele. Troque a largura do quadro para Tablet e mude o breakpoint.

```tsx title="tela-do-celular.tsx"
import { Button, ButtonToggle, Chip, KitProvider, useDisplay } from "@geminexus/reactify";
import { CheckIcon, PrinterIcon, SmartphoneIcon, MonitorIcon } from "lucide-react";
import { useState } from "react";

type Breakpoint = "md" | "lg" | "xl";

const larguras = { sm: "640px", md: "768px", lg: "1024px", xl: "1280px" } as const;

function AcoesDoPedido() {
  const { mobile, mobileBreakpoint } = useDisplay();
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="m-0 flex flex-wrap items-center gap-2 text-body">
        <Chip
          variant="tonal"
          color={mobile ? "info" : "neutral"}
          density="compact"
          prependIcon={mobile ? <SmartphoneIcon aria-hidden /> : <MonitorIcon aria-hidden />}
        >
          {mobile ? "Celular" : "Mesa"}
        </Chip>
        <span className="text-meta text-muted-foreground">
          Celular abaixo de {larguras[mobileBreakpoint]} ({mobileBreakpoint})
        </span>
      </p>
      {/* No celular, o Imprimir fica só com o ícone e o Aprovar ocupa a linha. */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size={{ mobile: "icon" }}
          aria-label="Imprimir pedido"
          prependIcon={<PrinterIcon aria-hidden />}
        >
          Imprimir
        </Button>
        <Button
          variant="flat"
          color="primary"
          block={{ mobile: true }}
          prependIcon={<CheckIcon aria-hidden />}
        >
          Aprovar pedido
        </Button>
      </div>
    </div>
  );
}

function TelaDoCelular() {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("md");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Breakpoint do celular"
        mandatory
        value={[breakpoint]}
        onValueChange={([proximo]) => proximo && setBreakpoint(proximo as Breakpoint)}
        items={(["md", "lg", "xl"] as const).map((value) => ({ value, label: value }))}
      />
      <KitProvider display={{ mobileBreakpoint: breakpoint }}>
        <AcoesDoPedido />
      </KitProvider>
    </div>
  );
}
```

#### Padrões globais

`defaults` dá padrões ao app inteiro: `global` para o vocabulário comum e uma chave por peça, também por breakpoint. Aqui, `block: { mobile: true }` faz o `Button` ocupar a linha toda abaixo de 768px (`md`, o breakpoint do celular). A prop escrita no uso vence; para uma área só, use o `KitDefaults`.

```tsx title="padroes-globais.tsx"
import {
  Button,
  Card,
  Chip,
  KitProvider,
  SwitchField,
  type KitDefaults,
} from "@geminexus/reactify";
import { CheckIcon, PrinterIcon } from "lucide-react";
import { useState } from "react";

import { pedido } from "./pedido";

// Constante de módulo: o objeto não muda a cada render.
const padroes: KitDefaults = {
  // O vocabulário comum, para toda peça que o aceita.
  global: { rounded: "full", density: "compact" },
  // Por peça; `block` por breakpoint: a linha toda só no celular.
  Button: { variant: "tonal", block: { mobile: true } },
};

function Pedido() {
  return (
    <Card
      title={`Pedido ${pedido.codigo}`}
      subtitle={`${pedido.cliente} · ${pedido.itens} itens`}
      className="w-full"
      actions={
        <>
          <Button prependIcon={<PrinterIcon aria-hidden />}>Imprimir</Button>
          {/* A prop escrita no uso vence o padrão. */}
          <Button variant="flat" color="primary" prependIcon={<CheckIcon aria-hidden />}>
            Aprovar
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        <Chip variant="tonal" color="warning">
          Aguardando aprovação
        </Chip>
        <Chip variant="outlined">Entrega expressa</Chip>
      </div>
    </Card>
  );
}

function PadroesGlobais() {
  const [ligado, setLigado] = useState(true);
  return (
    <div className="flex w-full flex-col gap-4">
      <SwitchField
        label="Aplicar os padrões do app"
        value={ligado}
        onChange={(valor) => setLigado(valor === true)}
      />
      <KitProvider defaults={ligado ? padroes : undefined}>
        <Pedido />
      </KitProvider>
    </div>
  );
}
```

```ts title="pedido.ts"
export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Na moeda do provider; a tela formata com o `useFormat` do kit. */
  total: number;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  /** Dia previsto da entrega, em ISO. */
  entregaPrevista: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  criadoEm: "2026-03-09T14:30:00",
  entregaPrevista: "2026-03-12",
};
```

### Exemplos

#### Fatura em outro idioma

Um `KitProvider` aninhado herda o de fora e troca só o que recebe: aqui, uma fatura de exportação em inglês e dólar ao lado da fatura em pt-BR. Abaixo de 768px (`md`), as duas ficam uma embaixo da outra; dele para cima, lado a lado. O tema continua o do app.

```tsx title="fatura-em-outro-idioma.tsx"
import { Card, KitProvider, Stack, useFormat } from "@geminexus/reactify";

interface Fatura {
  numero: string;
  cliente: string;
  vencimento: string;
  valor: number;
}

const nacional: Fatura = {
  numero: "FT-2026-0318",
  cliente: "Mercado Bom Preço",
  vencimento: "2026-04-10",
  valor: 1284.9,
};

const exportacao: Fatura = {
  numero: "FT-2026-0319",
  cliente: "Harbor Foods Inc.",
  vencimento: "2026-04-15",
  valor: 2450,
};

function CartaoDaFatura({ fatura, rotulos }: { fatura: Fatura; rotulos: [string, string] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <Card title={fatura.numero} subtitle={fatura.cliente} className="w-full">
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">{rotulos[0]}</dt>
        <dd className="m-0 tabular-nums">{formatDate(fatura.vencimento, "date")}</dd>
        <dt className="text-muted-foreground">{rotulos[1]}</dt>
        <dd className="m-0 font-semibold tabular-nums">{formatNumber("currency", fatura.valor)}</dd>
      </dl>
    </Card>
  );
}

function FaturaEmOutroIdioma() {
  return (
    <Stack direction={{ base: "vertical", md: "horizontal" }} className="w-full">
      {/* No provider do app: pt-BR e real. */}
      <CartaoDaFatura fatura={nacional} rotulos={["Vencimento", "Valor"]} />
      {/* Só este quadro em inglês e dólar; o resto da tela segue o app. */}
      <div lang="en-US" className="w-full">
        <KitProvider locale="en-US" currency="USD">
          <CartaoDaFatura fatura={exportacao} rotulos={["Due date", "Amount"]} />
        </KitProvider>
      </div>
    </Stack>
  );
}
```

## Acessibilidade

- O provider não desenha nada nem recebe foco: só configura as peças de dentro.
- O `locale` não põe `lang` na página: ponha no `<html>` o idioma do app e, num quadro aninhado em outro idioma, `lang` no contêiner dele (`<div lang="en-US">`), para o leitor de tela pronunciar certo.
- Os textos que o leitor de tela ouve (fechar, carregando, paginação, o calendário) vêm de `messages` e seguem o `locale`.
- O `createLinkRenderer` já repassa as `props` do kit ao link. Num `linkRenderer` escrito à mão, espalhe as `props`: elas trazem o `aria-current` da página aberta e o `aria-label` do item só de ícone. Sem elas, o link perde o estado e o nome acessível.

## Quando usar e quando não usar

Monte um `KitProvider` na raiz de todo app que usa o kit.

- Para a marca, o raio, a fonte, a escala e as preferências da pessoa, crie a config com `createKit` e passe em `kit`; `useKitConfig()` troca a config com o app rodando e `onConfigChange` avisa cada troca (veja [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md)).
- Para mudar padrões de props numa área, prefira o **KitDefaults**.
- Para um quadro em outro idioma ou moeda, aninhe outro `KitProvider` em volta dele.
