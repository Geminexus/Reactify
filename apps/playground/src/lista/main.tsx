import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";

import { KitProvider } from "@geminexus/reactify";

import { ListaStateProvider } from "./app-state";
import { listaKit } from "./kit";
import { ListaShell } from "./lista-shell";
import { linkRenderer, pathOf, queryOf, useLocationPath } from "./router";
import { AdminScreen } from "./screens/admin";
import { HomeScreen } from "./screens/home";
import {
  ExploreScreen,
  FavoritesScreen,
  ProfileScreen,
  SearchScreen,
  WhereScreen,
} from "./screens/other";
import { SalaScreen } from "./screens/sala";
import "./theme.css";

// As três telas de prova (Lista, Administração e Sala) sobre o pacote
// resolvido pelo `exports` do `dist`: só tema, `KitDefaults` e composição.

function ListaPage({ location }: { location: string }): ReactElement {
  const path = pathOf(location);
  if (path === "/explorar") return <ExploreScreen />;
  if (path === "/onde") return <WhereScreen />;
  if (path === "/favoritos") return <FavoritesScreen />;
  if (path === "/perfil") return <ProfileScreen />;
  if (path === "/sala")
    return <SalaScreen account={queryOf(location, "conta") ? "Marina Souza" : undefined} />;
  if (path === "/busca") return <SearchScreen query={queryOf(location, "q")} />;
  return <HomeScreen />;
}

function App(): ReactElement {
  const location = useLocationPath();
  const path = pathOf(location);
  return (
    <KitProvider kit={listaKit} linkRenderer={linkRenderer} currentPath={path}>
      <ListaStateProvider>
        {path.startsWith("/admin") ? (
          <AdminScreen path={path} />
        ) : (
          <ListaShell>
            <ListaPage location={location} />
          </ListaShell>
        )}
      </ListaStateProvider>
    </KitProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
