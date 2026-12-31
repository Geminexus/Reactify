import { AppBar, appBarParts, Button, type AppBarProps } from "@geminexus/reactify";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@geminexus/reactify/primitives";
import { ListFilterIcon, PlusIcon, SearchIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { AcoesDaBarra, Marca } from "../../../examples/app-bar/loja";
import buscaEAcoes from "../../../examples/app-bar/busca-e-acoes.example.tsx?raw";
import filtrosNoFim from "../../../examples/app-bar/filtros-no-fim.example.tsx?raw";
import loja from "../../../examples/app-bar/loja.tsx?raw";
import menuComPainel from "../../../examples/app-bar/menu-com-painel.example.tsx?raw";
import menuDeCelular from "../../../examples/app-bar/menu-de-celular.example.tsx?raw";
import menuSempre from "../../../examples/app-bar/menu-sempre.example.tsx?raw";
import navEmLinha from "../../../examples/app-bar/nav-em-linha.example.tsx?raw";

function Busca() {
  return (
    <InputGroup className="max-w-72">
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput aria-label="Buscar pedido" placeholder="Buscar pedido" />
    </InputGroup>
  );
}

// O Uso desenha a barra sobre um pedaço de tela; o código traz as props fixas (`codeProps`) e as dos controles.
function BarraDoUso(props: Pick<AppBarProps, "variant">) {
  return (
    <div className="w-full overflow-hidden rounded-lg border border-border bg-background pb-16">
      <AppBar {...props} brand={<Marca />} title="Pedidos" actions={<AcoesDaBarra />} />
    </div>
  );
}

export default defineComponentDoc({
  name: "AppBar",
  slug: "app-bar",
  category: "casca",
  summary:
    "A barra do topo da casca: botão de menu, marca, navegação em linha, título, uma busca no meio e as ações à direita.",
  thumbnail: (
    <div className="w-[40rem] overflow-hidden rounded-lg border border-border bg-background pb-6">
      <AppBar brand={<Marca />} actions={<AcoesDaBarra />}>
        <Busca />
      </AppBar>
    </div>
  ),
  thumbnailScale: 0.35,
  usage: {
    component: BarraDoUso,
    codeProps: { brand: "<Marca />", title: '"Pedidos"', actions: "<AcoesDaBarra />" },
    controls: [{ prop: "variant", kind: "segment", options: ["docked", "floating", "plain"] }],
  },
  api: ["AppBar"],
  anatomy: {
    parts: appBarParts,
    labels: {
      menuButton: "Botão de menu",
      brand: "Marca",
      nav: "Navegação em linha",
      navItem: "Item da navegação",
      navMenu: "Menu do grupo",
      navPanel: "Painel do grupo",
      navPanelItem: "Item do painel",
      navPanelFeatured: "Destaque do painel",
      title: "Título",
      content: "Meio (children)",
      actions: "Ações",
      endButton: "Botão da drawer do fim",
    },
    render: (classNames) => (
      <AppBar
        classNames={classNames}
        className="w-[44rem] max-w-full"
        brand={<Marca />}
        nav={[
          {
            id: "loja",
            items: [
              { id: "pedidos", label: "Pedidos", href: "/pedidos" },
              { id: "clientes", label: "Clientes", href: "/clientes" },
            ],
          },
        ]}
        // Na anatomia a fila aparece em qualquer largura.
        slotProps={{ nav: { hide: false } }}
        title="Pedidos"
        actions={
          <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
            Novo pedido
          </Button>
        }
        endButton={
          <Button variant="text" size="icon" aria-label="Filtros">
            <ListFilterIcon aria-hidden />
          </Button>
        }
      >
        <Busca />
      </AppBar>
    ),
  },
  guide: {
    props: [
      {
        title: "Busca e ações",
        text: "O `children` fica entre o título e as `actions` e ocupa o espaço que sobra: uma busca, um filtro. A `brand` vai à esquerda.",
        example: exampleRef("app-bar-busca-e-acoes", { "busca-e-acoes.tsx": buscaEAcoes }, "wide"),
      },
      {
        title: "Navegação em linha e marca como link",
        text: "`nav` põe a navegação depois da marca, a partir do breakpoint de celular: `true` lê a `nav` do `AppShell`, e uma `NavConfig` própria vence. As seções viram uma fila só, o ativo sai da rota (`currentPath`) e o grupo abre um menu embaixo. Sem espaço, a fila rola com esmaecimento nas pontas; no celular ela some e a `BottomNav` cuida (`slotProps.nav.hide` troca a faixa). `brandHref` faz da marca um link para o início.",
        example: exampleRef(
          "app-bar-nav-em-linha",
          { "nav-em-linha.tsx": navEmLinha, "loja.tsx": loja },
          "app",
        ),
      },
      {
        title: "Menu de site com painel",
        text: 'Num site, o grupo com `layout: "panel"` abre um painel largo no lugar do menu suspenso. Os links do grupo ganham `icon` e `description` (uma linha de apoio); cada grupo de dentro vira uma coluna com o rótulo como título; `featured` põe um cartão de destaque no fim (`title`, `description`, `href` e `media`). O painel abre no ponteiro, no clique e no teclado, e um painel só serve a todos os grupos: passar de um grupo ao outro move e redimensiona o painel aberto, sem fechar. Seguir um link fecha. Não é um menu de ações: o gatilho é um botão que expande e o painel traz links comuns. No celular a fila some e os mesmos grupos abrem na gaveta, como lista (sem a descrição nem o destaque): a mesma `NavConfig` serve aos dois. Sem largura para as colunas lado a lado, elas quebram dentro do painel, que nunca passa da tela.',
        example: exampleRef(
          "app-bar-menu-com-painel",
          { "menu-com-painel.tsx": menuComPainel },
          "app",
        ),
      },
      {
        title: "Menu de celular fora do AppShell",
        text: "Numa página de apresentação ou num site, a barra fica solta, sem `AppShell`. Com `nav`, ela traz o próprio menu: abaixo do breakpoint de celular (`md`, 768px), onde a fila em linha some, um botão no fim da barra abre a mesma navegação numa gaveta, com a marca no cabeçalho. A gaveta fecha ao escolher um item e quando a rota muda. `slotProps.mobileMenu` ajusta a gaveta (o lado, o rodapé com a chamada da página) e `mobileMenu={false}` desliga. Veja no Celular.",
        example: exampleRef(
          "app-bar-menu-de-celular",
          { "menu-de-celular.tsx": menuDeCelular },
          "app",
        ),
      },
      {
        title: "Botão de menu no desktop",
        text: 'O botão de menu aparece no celular, onde abre a drawer temporária. Com `menuButton="always"` ele fica também no desktop e esconde ou mostra a drawer permanente (no rail, fixa a expansão).',
        example: exampleRef(
          "app-bar-menu-sempre",
          { "menu-sempre.tsx": menuSempre, "loja.tsx": loja },
          "app",
        ),
      },
      {
        title: "Botão da drawer do fim",
        text: "`endButton` fica depois das ações; o kit só o posiciona, e o clique chama `useAppShell().setEndOpen(true)`. O painel de filtros age na drawer: Aplicar filtra e fecha.",
        example: exampleRef(
          "app-bar-filtros-no-fim",
          { "filtros-no-fim.tsx": filtrosNoFim, "loja.tsx": loja },
          "app",
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      "A raiz é um `header`; o título é um `div`, não heading: o `h1` da tela é o da `Page`.",
      "O botão de menu tem nome (“Abrir menu”) e `aria-expanded`; no celular, abre a drawer como diálogo.",
      'A navegação em linha é um `nav` com um Tab por item; o ativo leva `aria-current="page"`, e o grupo abre com Enter, Espaço ou seta para baixo (Esc fecha e devolve o foco).',
      'O grupo em painel (`layout: "panel"`) é um botão com `aria-expanded`, não um menu: o painel traz links na ordem do Tab, logo depois do gatilho, e as setas andam entre os gatilhos. Aberto pelo teclado, o painel aparece sem transição.',
      "Com `brandHref`, o nome do link é o texto da marca ou o `alt` do logo.",
      "Botão só de ícone nas ações precisa de `aria-label`.",
    ],
  },
  related: ["AppShell", "Drawer", "Page"],
  whenToUse:
    "Use no `appBar` do **AppShell**, uma por tela.\n\n- Para o título e as ações da página aberta, use a **Page**; a barra fica com o que vale para o app inteiro.",
});
