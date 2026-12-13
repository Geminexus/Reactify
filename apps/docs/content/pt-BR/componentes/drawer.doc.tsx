import {
  AppBar,
  AppShell,
  Button,
  Drawer,
  KitDefaults,
  useAppShell,
  type DrawerProps,
} from "@geminexus/reactify";
import { PanelRightIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { pageTitleAsTextDefaults } from "../../../app/doc/page-title-as-text";
import {
  AcoesDaBarra,
  AppDeExemplo,
  Conta,
  Marca,
  Tela,
  navegacao,
} from "../../../examples/drawer/loja";
import fundoDoPainel from "../../../examples/drawer/fundo-do-painel.example.tsx?raw";
import fundoSoNoConteudo from "../../../examples/drawer/fundo-so-no-conteudo.example.tsx?raw";
import loja from "../../../examples/drawer/loja.tsx?raw";
import modoPorBreakpoint from "../../../examples/drawer/modo-por-breakpoint.example.tsx?raw";
import navIconBadge from "../../../examples/drawer/nav-icon-badge.example.tsx?raw";
import navItemLabel from "../../../examples/drawer/nav-item-label.example.tsx?raw";
import navList from "../../../examples/drawer/nav-list.example.tsx?raw";
import railComFlyout from "../../../examples/drawer/rail-com-flyout.example.tsx?raw";
import railComMarca from "../../../examples/drawer/rail-com-marca.example.tsx?raw";

// Abre e fecha a drawer `end`, que não tem o botão de menu da AppBar.
function BotaoDoFim() {
  const shell = useAppShell();
  return (
    <Button
      variant="text"
      size="icon"
      aria-label="Navegação"
      aria-expanded={shell?.endOpen ?? false}
      onClick={() => shell?.setEndOpen(!shell.endOpen)}
    >
      <PanelRightIcon aria-hidden />
    </Button>
  );
}

// O Uso desenha a drawer na casca da loja; o código traz as mesmas props da
// drawer (`codeProps`) e as dos controles.
function DrawerDoUso({
  location = "start",
  ...props
}: Pick<DrawerProps, "mode" | "location" | "submenu" | "defaultOpen">) {
  const drawer = (
    <Drawer
      {...props}
      location={location}
      nav={navegacao}
      header={({ collapsed }) => <Marca compacta={collapsed} />}
      footer={({ collapsed }) => <Conta compacta={collapsed} />}
    />
  );
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          // Remonta ao trocar o modo, o lado ou o `defaultOpen`, que só vale na montagem.
          key={`${String(props.mode)}-${location}-${String(props.defaultOpen)}`}
          nav={navegacao}
          appBar={
            <AppBar
              menuButton={location === "start" ? "always" : "mobile"}
              actions={<AcoesDaBarra />}
              endButton={location === "end" ? <BotaoDoFim /> : undefined}
            />
          }
          start={location === "start" ? drawer : undefined}
          end={location === "end" ? drawer : undefined}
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

export default defineComponentDoc({
  name: "Drawer",
  slug: "drawer",
  category: "casca",
  summary:
    "O painel lateral da casca: permanente, rail ou temporário, com a navegação por config ou um conteúdo livre.",
  // Fora do AppShell, a drawer permanente com a altura fixa da miniatura.
  thumbnail: (
    <Drawer
      className="h-[28rem] rounded-lg border border-sidebar-border"
      nav={navegacao}
      activeId="pedidos"
      header={<Marca />}
      footer={<Conta />}
    />
  ),
  thumbnailScale: 0.29,
  usage: {
    component: DrawerDoUso,
    layout: "app",
    codeProps: {
      nav: "navegacao",
      header: "({ collapsed }) => <Marca compacta={collapsed} />",
      footer: "({ collapsed }) => <Conta compacta={collapsed} />",
    },
    controls: [
      {
        prop: "mode",
        kind: "segment",
        options: ["permanent", "rail", "temporary"],
        initial: "rail",
      },
      { prop: "location", kind: "segment", options: ["start", "end"] },
      { prop: "submenu", kind: "segment", options: ["accordion", "flyout"] },
      { prop: "defaultOpen", kind: "switch" },
    ],
  },
  api: ["Drawer", "NavList", "NavItemLabel", "NavIconBadge"],
  members: [
    {
      name: "NavList",
      text: "A lista que a `Drawer` desenha, para pôr a mesma navegação noutro painel: seções com rótulo, grupos em acordeão ou flyout, contagem, item desabilitado com o motivo (focável, dito na dica e na descrição acessível), ação em qualquer nível (`onSelect`, `badge`, `disabled`), `itemProps` com eventos e `data-*` por item (preload) e o ativo pela rota. O `label` aceita `ReactNode`, com `textValue` para o nome acessível.",
      example: exampleRef("drawer-nav-list", { "nav-list.tsx": navList, "loja.tsx": loja }),
    },
    {
      name: "NavItemLabel",
      text: "O rótulo de um item próprio com a contagem: o número aparece, e o leitor de tela ouve o nome inteiro.",
      example: exampleRef("drawer-nav-item-label", { "nav-item-label.tsx": navItemLabel }),
    },
    {
      name: "NavIconBadge",
      text: "O ícone com o selo da contagem no canto, como no rail e na `BottomNav`. Sem ícone, a inicial do rótulo ocupa o lugar.",
      example: exampleRef("drawer-nav-icon-badge", { "nav-icon-badge.tsx": navIconBadge }),
    },
  ],
  guide: {
    props: [
      {
        title: "Modo por breakpoint",
        text: '`mode` aceita um valor por breakpoint. Com `{ base: "temporary", md: "rail", xl: "permanent" }`, abaixo de 768px (`md`) a drawer é temporária e abre pelo menu; de 768px a 1279px é o rail, que expande no hover e no foco; a partir de 1280px (`xl`), fica aberta. Troque a largura do exemplo.',
        example: exampleRef(
          "drawer-modo-por-breakpoint",
          { "modo-por-breakpoint.tsx": modoPorBreakpoint, "loja.tsx": loja },
          "app",
        ),
      },
      {
        title: "Fundo da temporária",
        text: "`backdrop` escolhe o fundo da temporária. `screen` (o padrão) escurece e desfoca a tela toda. `content` cobre só o conteúdo: o menu permanente (ou o rail) do `AppShell` fica nítido por cima e continua clicável, e o clique nele fecha a drawer, como um clique fora; o foco segue preso no painel. `none` não desenha fundo nem prende o foco. Vale também pelo `KitDefaults` (`Drawer.backdrop`).",
        example: exampleRef(
          "drawer-fundo-so-no-conteudo",
          { "fundo-so-no-conteudo.tsx": fundoSoNoConteudo, "loja.tsx": loja },
          "app",
        ),
      },
      {
        title: "Fundo do painel",
        text: "`background` desenha atrás do painel inteiro, do header ao fim, na permanente e na temporária: fica parado enquanto o conteúdo rola e não recebe toque. A camada é a parte `background`; posicione o conteúdo dentro dela (um degradê de altura toda, uma capa borrada no topo). O rail não desenha fundo.",
        example: exampleRef(
          "drawer-fundo-do-painel",
          { "fundo-do-painel.tsx": fundoDoPainel, "loja.tsx": loja },
          "app",
        ),
      },
      {
        title: "Rail com marca e iniciais",
        text: "`header` e `footer` recebem `{ collapsed }`: recolhido, a marca vira o símbolo e o pé mostra só as iniciais. O item sem ícone (as lojas) mostra a inicial do rótulo. Passe o mouse ou o foco para expandir.",
        example: exampleRef(
          "drawer-rail-com-marca",
          { "rail-com-marca.tsx": railComMarca, "loja.tsx": loja },
          "app",
        ),
      },
      {
        title: "Submenus em três níveis",
        text: 'Um grupo aceita, entre os filhos, outro grupo de links (`NavChildGroup`): o terceiro nível. Com `submenu="flyout"`, ele abre outro menu ao lado; no acordeão, abre embaixo. O caminho até a página aberta fica marcado nos dois. No rail, o ponteiro no submenu mantém o painel aberto, e sair dos dois o recolhe.',
        example: exampleRef(
          "drawer-rail-com-flyout",
          { "rail-com-flyout.tsx": railComFlyout, "loja.tsx": loja },
          "app",
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action: "Percorre os itens; no rail, o foco expande o painel como o hover.",
      },
      { keys: ["Enter", "Espaço"], action: "Abre ou fecha o grupo; no flyout, abre o submenu." },
      {
        keys: ["→", "←"],
        action: "No flyout, abrem e fecham o submenu do terceiro nível.",
      },
      {
        keys: ["Esc"],
        action:
          "Fecha um nível do flyout (ou a drawer temporária) e devolve o foco ao item que o abriu.",
      },
    ],
    notes: [
      "Permanente e rail são `aside` com o nome de `label`; a temporária é um diálogo.",
      'O item ativo traz `aria-current="page"`; a contagem entra no nome (“Pedidos, 3 pendentes”).',
      "No rail recolhido, o rótulo vira o nome do link e uma dica no hover e no foco.",
      'O botão do rail alterna o nome entre "Fixar menu" e "Soltar menu"; fixado, ele leva `data-pinned`.',
      'Com `backdrop="content"`, o foco continua preso no painel, mas o menu da esquerda recebe o clique; com `backdrop="none"`, a temporária não é modal (o resto da página segue usável).',
    ],
  },
  related: ["AppShell", "BottomNav", "AppBar"],
  whenToUse:
    "Use dentro do **AppShell**, em `start` (a navegação) ou `end` (detalhes, filtros).\n\n- Para um painel de detalhe que abre e fecha numa tela só, prefira o **Dialog**.\n- Para a navegação do celular, some a **BottomNav**.",
});
