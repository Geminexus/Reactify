import { Banner, Button } from "@geminexus/reactify";
import { useState } from "react";

// Troque a chave a cada anúncio novo: quem fechou o anterior vê o próximo.
const CHAVE = "exemplo-banner-entregas-v1";

export default function Dispensavel() {
  // A `key` remonta a faixa, como uma visita nova à página.
  const [visita, setVisita] = useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
      <Banner key={visita} variant="tonal" closable storageKey={CHAVE}>
        Lançamos o painel de entregas. <a href="#novidades">Veja o que mudou</a>
      </Banner>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setVisita((atual) => atual + 1)}>Visitar de novo</Button>
        <Button
          variant="text"
          onClick={() => {
            window.localStorage.removeItem(CHAVE);
            setVisita((atual) => atual + 1);
          }}
        >
          Esquecer que fechei
        </Button>
      </div>
      <p className="m-0 text-meta text-muted-foreground">
        Feche no X e visite de novo: a faixa não volta até a chave ser esquecida.
      </p>
    </div>
  );
}
