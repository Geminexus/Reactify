import {
  Breadcrumbs,
  Button,
  KitProvider,
  useFormat,
  type LinkRenderer,
} from "@geminexus/reactify";
import { ChevronRightIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { secoes, trilhaAte } from "./catalogo";

export default function NavegarPelaTrilha() {
  const [caminho, setCaminho] = useState("/catalogo/casa/utensilios");
  const { formatCount } = useFormat();
  // #region link
  // O link do app: aqui ele troca o caminho; no seu app, é o `Link` do router.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  // #endregion
  const trilha = trilhaAte(caminho);
  const aberta = secoes[caminho];
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      <div className="flex w-full flex-col gap-4">
        {/* #region trilha */}
        <Breadcrumbs items={trilha.map((secao) => ({ label: secao.nome, href: secao.caminho }))} />
        {/* #endregion */}
        <h3 className="text-heading">{aberta.nome}</h3>
        {aberta.filhas.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {aberta.filhas.map((filha) => (
              <Button
                key={filha}
                variant="outlined"
                appendIcon={<ChevronRightIcon aria-hidden />}
                onClick={() => setCaminho(filha)}
              >
                {secoes[filha].nome}
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-body text-muted-foreground">
            <span className="tabular-nums">{formatCount(aberta.produtos ?? 0)}</span> produtos nesta
            seção. Volte pela trilha.
          </p>
        )}
      </div>
    </KitProvider>
  );
}
