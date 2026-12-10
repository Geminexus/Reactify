import {
  AppBar,
  AppShell,
  appShellParts,
  cn,
  Drawer,
  KitDefaults,
  Page,
  type AppShellProps,
} from "@geminexus/reactify";
import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { pageTitleAsTextDefaults } from "../../../app/doc/page-title-as-text";
import acabamento from "../../../examples/app-shell/acabamento.example.tsx?raw";
import banner from "../../../examples/app-shell/banner.example.tsx?raw";
import celular from "../../../examples/app-shell/celular.example.tsx?raw";
import {
  AcoesDaBarra,
  AppDeExemplo,
  Conta,
  Marca,
  Tela,
  navegacao,
} from "../../../examples/app-shell/loja";
import loja from "../../../examples/app-shell/loja.tsx?raw";
import painelDoCliente from "../../../examples/app-shell/painel-do-cliente.example.tsx?raw";
import pedidos from "../../../examples/app-shell/pedidos.ts?raw";

// O Uso desenha o app da loja (`loja.tsx` nos exemplos); o código traz as
// mesmas props fixas (`codeProps`) e as dos controles.
function CascaDoUso(props: Pick<AppShellProps, "variant" | "layout">) {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          {...props}
          nav={navegacao}
          appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
          start={<Drawer footer={<Conta />} />}
        >
          {/* O título da tela em texto: a página do site já tem o `h1`. */}
          <KitDefaults value={pageTitleAsTextDefaults}>
            <Tela caminho={caminho} />
          </KitDefaults>
        </AppShell>
      )}
    </AppDeExemplo>
  );
}

// Cada região com um texto curto, para a Anatomia apontar a caixa dela.
function Regiao({ children }: { children: string }) {
  return (
    <div className="grid h-full place-items-center p-3 text-meta text-muted-foreground">
      {children}
    </div>
  );
}

const pedidosDaMiniatura = [
  ["Mercado Bom Preço", "R$ 1.249,90"],
  ["Padaria Trigo Fino", "R$ 386,00"],
  ["Café Serra Azul", "R$ 2.180,50"],
  ["Empório Vila Rica", "R$ 714,20"],
] as const;

export default defineComponentDoc({
  name: "AppShell",
  slug: "app-shell",
  category: "casca",
  summary:
    "A casca da tela: barra do topo, painéis laterais, conteúdo e a navegação do celular, numa grade só.",
  // As regiões da casca montadas numa grade igual à dela: o `AppShell` traz o
  // link "Pular para o conteúdo" (um `<a>`), que o cartão não aceita. O
  // título da página vai em texto (`slots.title`), sem um segundo `h1`.
  thumbnail: (
    <div className="grid h-[30rem] w-[60rem] grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-background">
      <AppBar className="col-span-2" brand={<Marca />} actions={<AcoesDaBarra />} />
      <Drawer nav={navegacao} activeId="pedidos" footer={<Conta />} />
      <Page
        title="Pedidos"
        description="128 pedidos · 3 aguardando pagamento"
        slots={{
          title: ({ title }) => <p className="m-0 text-heading text-foreground">{title}</p>,
        }}
      >
        <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0 text-ui">
          {pedidosDaMiniatura.map(([cliente, total]) => (
            <li key={cliente} className="flex justify-between px-4 py-3">
              <span>{cliente}</span>
              <span className="tabular-nums">{total}</span>
            </li>
          ))}
        </ul>
      </Page>
    </div>
  ),
  thumbnailScale: 0.24,
  usage: {
    component: CascaDoUso,
    children: '<Tela caminho="/pedidos" />',
    layout: "app",
    codeProps: {
      nav: "navegacao",
      appBar: "<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />",
      start: "<Drawer footer={<Conta />} />",
    },
    controls: [
      { prop: "variant", kind: "segment", options: ["flat", "inset"], initial: "inset" },
      { prop: "layout", kind: "segment", options: ["appBarFirst", "drawerFirst"] },
    ],
  },
  // O Uso é o caso comum; o guia do agente soma o que a casca faz na rolagem.
  agent: {
    extras: [
      {
        name: "useShellGeometry",
        text: "Devolve `scroller` (o `main` que rola, ou `null` quando é o documento), `scrollMode`, `insets` (o que a app bar, a `BottomNav` e a área segura cobrem, em px), `inShell` e `scrollToTop()` (suave; instantâneo com movimento reduzido). Serve a quem rola ou posiciona algo por conta própria: rolar ao topo, medir o que a casca cobre.",
        usage: "const { scrollToTop } = useShellGeometry();",
      },
    ],
  },
  api: ["AppShell"],
  anatomy: {
    parts: appShellParts,
    labels: {
      appBar: "Barra do topo",
      start: "Drawer do início",
      end: "Drawer do fim",
      main: "Conteúdo",
      footer: "Rodapé",
      mobileNav: "Navegação do celular",
      skipLink: "Pular para o conteúdo",
    },
    // As regiões numa grade igual à do `AppShell` (`appBarFirst`), em `div`:
    // a casca real traria um segundo `main` e outro link de pular para a
    // página do site. O link de pular fica só no leitor de tela, como na casca.
    render: (classNames) => (
      <div className="grid h-[22rem] w-[40rem] max-w-full grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-lg border border-border bg-background [grid-template-areas:'bar_bar_bar'_'start_main_end'_'footer_footer_footer']">
        <span className={cn("sr-only", classNames.skipLink)}>Pular para o conteúdo</span>
        <div className={cn("min-w-0 [grid-area:bar]", classNames.appBar)}>
          <AppBar brand={<Marca />} />
        </div>
        <div className={cn("min-h-0 border-e border-border [grid-area:start]", classNames.start)}>
          <Regiao>Navegação</Regiao>
        </div>
        <div className={cn("min-h-0 min-w-0 [grid-area:main]", classNames.main)}>
          <Regiao>A página aberta</Regiao>
        </div>
        <div className={cn("min-h-0 border-s border-border [grid-area:end]", classNames.end)}>
          <Regiao>Detalhes</Regiao>
        </div>
        <div className={cn("min-w-0 border-t border-border [grid-area:footer]", classNames.footer)}>
          <Regiao>Sincronizado às 14h32</Regiao>
        </div>
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Acabamento: flat e inset",
        text: "`flat` (padrão) cola as regiões, separadas por filetes; `inset` solta a barra, as drawers e o conteúdo em painéis com borda e raio sobre o fundo da lateral. Troque no próprio exemplo.",
        example: exampleRef(
          "app-shell-acabamento",
          { "acabamento.tsx": acabamento, "loja.tsx": loja },
          "app",
        ),
      },
      {
        title: "Banner de aviso",
        text: "`banner` é uma faixa sob a `AppBar`, na largura dela, presa com a barra quando o documento rola e só presente com conteúdo. Serve ao aviso global (sem conexão, manutenção): `useOnline()` decide quando mostrar. Quem anuncia é o `Alert` de dentro, a caixa não é região viva. Troque a conexão no exemplo.",
        example: exampleRef("app-shell-banner", { "banner.tsx": banner, "loja.tsx": loja }, "app"),
      },
      {
        title: "Breakpoint do celular",
        text: 'Abaixo de 768px (`md`, o `mobileBreakpoint` padrão), a drawer `start` vira painel temporário aberto pelo botão de menu da `AppBar`, o `inset` vale como `flat` e a `mobileNav` aparece fixa no pé. O `navItemProps` põe eventos e `data-*` (preload, rastreio) nos itens da `Drawer` e da `BottomNav` de uma vez. O quadro abre na largura Celular; em Tablet, `mobileBreakpoint="lg"` já vale o celular.',
        example: exampleRef(
          "app-shell-celular",
          { "celular.tsx": celular, "loja.tsx": loja },
          { layout: "app", width: "mobile" },
        ),
      },
      {
        title: "Rolagem, restauração e variáveis",
        text: "O `main` rola; `restoreScroll` (padrão `true`, também no `KitDefaults.AppShell`) faz o voltar e o avançar do navegador devolverem a posição de cada `scrollKey`, e a navegação nova vai ao topo. A troca é sempre instantânea (ignora o `scroll-behavior: smooth`), vale enquanto a casca vive (remontar o `AppShell` por página perde a restauração) e, com o documento rolando no celular, fica com o navegador. A casca publica no `:root` `--shell-top`, `--shell-bottom`, `--shell-left` e `--shell-right` (a app bar, o rodapé preso e a `mobileNav`, no mínimo a área segura do aparelho): use `var(--shell-bottom)` para fugir da `BottomNav` e deixe `scroll-padding` por conta do kit. `useShellGeometry()` (em `helpers`) dá os mesmos números e o `scroller`, o `scrollMode`, o `inShell` e o `scrollToTop()` do botão de voltar ao topo. Com `viewport-fit=cover` no `meta viewport`, a `AppBar`, a `BottomNav`, o link de pular e a `Drawer` temporária respeitam a área segura.",
        example: exampleRef(
          "app-shell-celular",
          { "celular.tsx": celular, "loja.tsx": loja },
          { layout: "app", width: "mobile" },
        ),
      },
    ],
    examples: [
      {
        title: "Painel do cliente",
        text: "A drawer `end` mostra o cliente do pedido escolhido ao lado da lista. No celular, ela vira painel temporário e o clique no pedido a abre por `useAppShell().setEndOpen(true)`.",
        example: exampleRef(
          "app-shell-painel-do-cliente",
          {
            "painel-do-cliente.tsx": painelDoCliente,
            "pedidos.ts": pedidos,
            "loja.tsx": loja,
          },
          "app",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action: "O primeiro Tab mostra “Pular para o conteúdo”, que leva o foco ao `main`.",
      },
      { keys: ["Esc"], action: "Fecha a drawer temporária e devolve o foco ao botão que a abriu." },
    ],
    notes: [
      "O conteúdo é a região `main`, a única que rola; ele entra na ordem do Tab para rolar pelo teclado.",
      "As drawers permanentes são `aside` com nome; dê à `end` um `label` próprio (“Cliente do pedido”).",
      'No celular, a `BottomNav` é um `nav`, e o item da página aberta traz `aria-current="page"`.',
    ],
  },
  related: ["AppBar", "Drawer", "BottomNav", "Page"],
  whenToUse:
    "Use uma vez, na raiz do app, em volta de todas as telas.\n\n- Para o layout de dentro da tela (colunas, painéis), use **Row**, **Stack** ou **SplitLayout**.\n- Para uma tela sem navegação (login), deixe o **AppShell** de fora.",
});
