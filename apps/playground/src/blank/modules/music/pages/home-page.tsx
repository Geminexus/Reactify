import type { ReactElement } from "react";
import { useQuery } from "@tanstack/react-query";

import { AppPage } from "../../../core/ui/app-page";
import { CodeSystemLabel } from "../code-system/code-system-label";
import { CodeSystemPicker } from "../code-system/code-system-picker";
import { SongList } from "../components/song-list";
import { queryClient } from "../../../core/query/query-client";
import { songQueries } from "../queries";

// A rota não espera os dados: o `loader` só começa a busca junto com a
// navegação, e cada bloco mostra o próprio carregando até ela chegar.
export function loader() {
  void queryClient.prefetchQuery(songQueries.top());
  return null;
}

// A saudação pela hora do dia.
function greeting(hour: number): string {
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

// Início. No celular, só "Início" como título (sem a saudação, para sobrar
// lugar), com o seletor do sistema à direita.
export function Component(): ReactElement {
  const top = useQuery(songQueries.top());
  return (
    <AppPage
      label="Início"
      title={greeting(new Date().getHours())}
      description={
        <>
          O que vamos cantar hoje? · códigos <CodeSystemLabel />
        </>
      }
      swapOnMobile
      mobileLabel={false}
      mobileAction={<CodeSystemPicker />}
    >
      <SongList label="Mais cantadas" songs={top.data} query={top} />
    </AppPage>
  );
}
