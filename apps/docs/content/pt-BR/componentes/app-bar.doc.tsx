import { AppBar, appBarParts, Button, type AppBarProps } from "@geminexus/reactify";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@geminexus/reactify/primitives";
import { ListFilterIcon, PlusIcon, SearchIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { AcoesDaBarra, Marca } from "../../../examples/app-bar/loja";
import buscaEAcoes from "../../../examples/app-bar/busca-e-acoes.example.tsx?raw";
import filtrosNoFim from "../../../examples/app-bar/filtros-no-fim.example.tsx?raw";
import loja from "../../../examples/app-bar/loja.tsx?raw";
import menuSempre from "../../../examples/app-bar/menu-sempre.example.tsx?raw";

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
    "A barra do topo da casca: botão de menu, marca, título, uma busca no meio e as ações à direita.",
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
    controls: [{ prop: "variant", kind: "segment", options: ["docked", "floating"] }],
  },
  api: ["AppBar"],
  anatomy: {
    parts: appBarParts,
    labels: {
      menuButton: "Botão de menu",
      brand: "Marca",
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
      "Botão só de ícone nas ações precisa de `aria-label`.",
    ],
  },
  related: ["AppShell", "Drawer", "Page"],
  whenToUse:
    "Use no `appBar` do **AppShell**, uma por tela.\n\n- Para o título e as ações da página aberta, use a **Page**; a barra fica com o que vale para o app inteiro.",
});
