import { Card, SplitLayout, Stats } from "@geminexus/reactify";

import { numerosDaLoja } from "./numeros";

export default function NaColuna() {
  return (
    // A faixa segue a largura do contêiner, não a da tela: na lateral estreita
    // os mesmos quatro números empilham; no conteúdo, ficam dois a dois.
    <SplitLayout
      asideWidth="64"
      aside={
        <Card title="Na lateral">
          <Stats label="Números na lateral" animate={false} align="start" items={numerosDaLoja} />
        </Card>
      }
    >
      <Card title="No conteúdo">
        <Stats label="Números no conteúdo" animate={false} items={numerosDaLoja} />
      </Card>
    </SplitLayout>
  );
}
