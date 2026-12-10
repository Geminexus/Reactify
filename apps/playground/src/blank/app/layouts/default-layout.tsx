import type { ReactElement } from "react";
import { useNavigate } from "react-router";

import {
  AppBar,
  AppShell,
  BottomNav,
  Button,
  Drawer,
  SearchField,
  Stack,
} from "@geminexus/reactify";

import { RouteOutlet } from "../../core/routing/route-outlet";
import { Icon } from "../../core/ui/icon";
import { CodeSystemToggle } from "../../modules/music";
import { useAppNav } from "../nav";

// A barra do topo, só no desktop: voltar e busca à esquerda, entrar e sugerir
// à direita.
function AppHeader(): ReactElement {
  const navigate = useNavigate();
  return (
    <AppBar
      hide="mobile"
      variant="plain"
      // Mais alta e com o respiro lateral da página (8), alinhada ao cabeçalho.
      className="md:min-h-21 md:px-8"
      actions={
        <Stack direction="horizontal" gap="sm" align="center">
          <Button variant="flat" color="primary">
            Entrar
          </Button>
          <Button variant="outlined" prependIcon={<Icon name="plus" />}>
            Sugerir
          </Button>
        </Stack>
      }
    >
      <Stack direction="horizontal" gap="sm" align="center" className="w-full">
        <Button
          size="icon"
          aria-label="Voltar"
          className="md:size-(--density-comfortable-field-height)"
          onClick={() => void navigate(-1)}
        >
          <Icon name="chevronLeft" />
        </Button>
        {/* O kit não tem largura no campo: a busca fica mais estreita pela classe. */}
        <SearchField placeholder="Buscar música, artista, gênero ou código" className="max-w-md" />
      </Stack>
    </AppBar>
  );
}

// Layout padrão do app. Desktop: a Drawer do menu à esquerda, de cima a baixo
// (com a marca no topo), e a barra do topo sem borda ao lado dela. Celular: a BottomNav flutuante (os itens `mobile`) e a Drawer da
// direita, escondida, para o que precisar dela.
export function DefaultLayout(): ReactElement {
  const nav = useAppNav();
  return (
    <AppShell
      nav={nav}
      layout="drawerFirst"
      appBar={<AppHeader />}
      start={
        <Drawer
          header={<span className="text-heading">Lista de músicas</span>}
          footer={<CodeSystemToggle />}
        />
      }
      // A da direita abre pelo app (a música escolhida), nunca arrastando.
      end={<Drawer location="end" mode="temporary" swipeToOpen={false} />}
      mobileNav={<BottomNav label="Navegação principal" />}
    >
      <RouteOutlet />
    </AppShell>
  );
}
