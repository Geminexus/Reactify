import type { ReactElement } from "react";
import { useLoaderData } from "react-router";

import { List } from "@geminexus/reactify";

import { AppPage } from "../../../core/ui/app-page";
import { useCodeSystem } from "../code-system/code-system";
import { CodeSystemPicker } from "../code-system/code-system-picker";
import { SongRow } from "../components/song-row";
import { songRepository } from "../repositories/song-repository";

export function loader() {
  return songRepository.top();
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
  const { system } = useCodeSystem();
  const songs = useLoaderData<typeof loader>();
  return (
    <AppPage
      label="Início"
      title={greeting(new Date().getHours())}
      description={`O que vamos cantar hoje? · códigos ${system.label}`}
      swapOnMobile
      mobileLabel={false}
      mobileAction={<CodeSystemPicker />}
    >
      <List
        label="Mais cantadas"
        items={songs}
        getItemId={(song) => song.id}
        ordered
        renderItem={(song) => <SongRow song={song} />}
      />
    </AppPage>
  );
}
