import { Card, KitProvider, useFormat } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { pedido as pedidoDoExemplo } from "../../../examples/kit-provider/pedido";
import faturaEmOutroIdioma from "../../../examples/kit-provider/fatura-em-outro-idioma.example.tsx?raw";
import idioma from "../../../examples/kit-provider/idioma.example.tsx?raw";
import linkDoRouter from "../../../examples/kit-provider/link-do-router.example.tsx?raw";
import padroesDaArea from "../../../examples/kit-provider/padroes-da-area.example.tsx?raw";
import padroesGlobais from "../../../examples/kit-provider/padroes-globais.example.tsx?raw";
import pedido from "../../../examples/kit-provider/pedido.ts?raw";
import rotaAtiva from "../../../examples/kit-provider/rota-ativa.example.tsx?raw";
import setupDoApp from "../../../examples/kit-provider/setup-do-app.example.tsx?raw";
import telaDoCelular from "../../../examples/kit-provider/tela-do-celular.example.tsx?raw";

// O texto do app no quadro segue o `lang` dele; os números e a data vêm do provider.
const rotulos: Record<string, { pedido: string; itens: string }> = {
  "pt-BR": { pedido: "Pedido", itens: "itens" },
  "en-US": { pedido: "Order", itens: "items" },
};

// O pedido do Uso: o provider troca a data e a moeda de tudo que está dentro.
function ResumoDoPedido({ locale }: { locale: string }) {
  const { formatDate, formatNumber } = useFormat();
  const texto = rotulos[locale] ?? rotulos["pt-BR"];
  return (
    <Card
      title={`${texto.pedido} ${pedidoDoExemplo.codigo}`}
      subtitle={`${pedidoDoExemplo.cliente} · ${pedidoDoExemplo.itens} ${texto.itens}`}
      className="w-72 max-w-full"
    >
      <p className="m-0 text-body tabular-nums">
        {formatDate(pedidoDoExemplo.criadoEm, "datetime")}
      </p>
      <p className="m-0 text-title font-semibold tabular-nums">
        {formatNumber("currency", pedidoDoExemplo.total)}
      </p>
    </Card>
  );
}

// O Uso desenha o provider com um pedido dentro; o código mostra o `<App />`.
function ProviderComPedido({ locale, currency }: { locale: string; currency: string }) {
  return (
    <div lang={locale}>
      <KitProvider locale={locale} currency={currency}>
        <ResumoDoPedido locale={locale} />
      </KitProvider>
    </div>
  );
}

export default defineComponentDoc({
  name: "KitProvider",
  slug: "kit-provider",
  category: "provedores",
  summary:
    "A fronteira do kit com o app: idioma, moeda, link do router, rota ativa, tela do celular e padrões de props, num provider só na raiz.",
  // O mesmo pedido em dois providers: a data e a moeda mudam com o locale.
  thumbnail: (
    <div className="flex gap-4">
      <ProviderComPedido locale="pt-BR" currency="BRL" />
      <ProviderComPedido locale="en-US" currency="USD" />
    </div>
  ),
  thumbnailScale: 0.4,
  usage: {
    component: ProviderComPedido,
    children: "<App />",
    controls: [
      {
        prop: "locale",
        kind: "segment",
        options: ["pt-BR", "en-US"],
        initial: "pt-BR",
        initialIsDefault: true,
      },
      {
        prop: "currency",
        kind: "segment",
        options: ["BRL", "USD", "EUR"],
        initial: "BRL",
        initialIsDefault: true,
      },
    ],
  },
  api: ["KitProvider", "KitDefaults"],
  members: [
    {
      name: "KitDefaults",
      text: "Padrões de props para uma área da tela: uma barra de ações compacta, um formulário com campos `outlined`. Aninha, e o de dentro vence o de fora; `className` e `classNames` somam.",
      example: exampleRef("kit-provider-padroes-da-area", {
        "padroes-da-area.tsx": padroesDaArea,
        "pedido.ts": pedido,
      }),
    },
  ],
  guide: {
    props: [
      {
        title: "Setup do app",
        text: "Monte um `KitProvider` na raiz, em volta do app todo, com o `locale`, a `currency`, o `linkRenderer` e o `currentPath` do router. Clique nos links: a tela troca e a aba ativa segue a rota. Ele monta sozinho o `Toaster`, o host do `confirm()` e o tema.",
        example: exampleRef(
          "kit-provider-setup-do-app",
          { "setup-do-app.tsx": setupDoApp, "pedido.ts": pedido },
          "wide",
        ),
      },
      {
        title: "Idioma e moeda",
        text: "O `locale` muda junto os textos do kit, o formato de números e datas, a data digitada e o calendário; a `currency` é a moeda do formato `currency`. Abra o calendário nos dois idiomas.",
        example: exampleRef("kit-provider-idioma", { "idioma.tsx": idioma, "pedido.ts": pedido }),
      },
      {
        title: "Rota ativa",
        text: "Com o `currentPath`, as `Tabs`, a `Drawer` e a `BottomNav` com `href` marcam o item ativo sozinhas, pelo `href` mais longo que casa; `exact` exige o caminho inteiro.",
        example: exampleRef(
          "kit-provider-rota-ativa",
          { "rota-ativa.tsx": rotaAtiva, "pedido.ts": pedido },
          "wide",
        ),
      },
      {
        title: "Link do router",
        text: 'O `linkRenderer` desenha todo link do kit com o `<Link>` do router, sem recarregar a página. Crie com `createLinkRenderer(Link)`, uma vez, fora do componente: destino interno vai pelo `Link`, e o externo (`https:`, `mailto:`) fica num `<a>` comum. No Next, `createLinkRenderer(Link, { router: "next" })`; no TanStack Router, `{ router: "tanstack" }`, que parte o destino em `to`, `search` e `hash`. Para outro router, `linkProps(href)` devolve as props do destino.',
        example: exampleRef(
          "kit-provider-link-do-router",
          { "link-do-router.tsx": linkDoRouter, "pedido.ts": pedido },
          "wide",
        ),
      },
      {
        title: "Tela do celular",
        text: "`display.mobileBreakpoint` diz abaixo de qual breakpoint a tela conta como celular (padrão `md`, 768px): o `mobile` das props, o `useDisplay`, o sheet do `Dialog` e a casca do `AppShell` seguem ele. Troque a largura do quadro para Tablet e mude o breakpoint.",
        example: exampleRef("kit-provider-tela-do-celular", {
          "tela-do-celular.tsx": telaDoCelular,
        }),
      },
      {
        title: "Padrões globais",
        text: "`defaults` dá padrões ao app inteiro: `global` para o vocabulário comum e uma chave por peça, também por breakpoint. Aqui, `block: { mobile: true }` faz o `Button` ocupar a linha toda abaixo de 768px (`md`, o breakpoint do celular). A prop escrita no uso vence; para uma área só, use o `KitDefaults`.",
        example: exampleRef(
          "kit-provider-padroes-globais",
          { "padroes-globais.tsx": padroesGlobais, "pedido.ts": pedido },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Fatura em outro idioma",
        text: "Um `KitProvider` aninhado herda o de fora e troca só o que recebe: aqui, uma fatura de exportação em inglês e dólar ao lado da fatura em pt-BR. Abaixo de 768px (`md`), as duas ficam uma embaixo da outra; dele para cima, lado a lado. O tema continua o do app.",
        example: exampleRef(
          "kit-provider-fatura-em-outro-idioma",
          { "fatura-em-outro-idioma.tsx": faturaEmOutroIdioma },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    notes: [
      "O provider não desenha nada nem recebe foco: só configura as peças de dentro.",
      'O `locale` não põe `lang` na página: ponha no `<html>` o idioma do app e, num quadro aninhado em outro idioma, `lang` no contêiner dele (`<div lang="en-US">`), para o leitor de tela pronunciar certo.',
      "Os textos que o leitor de tela ouve (fechar, carregando, paginação, o calendário) vêm de `messages` e seguem o `locale`.",
      "O `createLinkRenderer` já repassa as `props` do kit ao link. Num `linkRenderer` escrito à mão, espalhe as `props`: elas trazem o `aria-current` da página aberta e o `aria-label` do item só de ícone. Sem elas, o link perde o estado e o nome acessível.",
    ],
  },
  whenToUse:
    "Monte um `KitProvider` na raiz de todo app que usa o kit.\n\n- Para a marca, o raio, a fonte, a escala e as preferências da pessoa, crie a config com `createKit` e passe em `kit`; `useKitConfig()` troca a config com o app rodando e `onConfigChange` avisa cada troca (veja [Configuração](/recursos/configuracao)).\n- Para mudar padrões de props numa área, prefira o **KitDefaults**.\n- Para um quadro em outro idioma ou moeda, aninhe outro `KitProvider` em volta dele.",
});
