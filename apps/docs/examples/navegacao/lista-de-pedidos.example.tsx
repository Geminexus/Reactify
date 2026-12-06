import { useState, type MouseEvent } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@geminexus/reactify/primitives";

const totalDePaginas = 12;

// As páginas à vista: a primeira, a última e as vizinhas da atual; `null` é o salto.
function paginasVisiveis(atual: number): (number | null)[] {
  const paginas = new Set([1, atual - 1, atual, atual + 1, totalDePaginas]);
  const ordenadas = [...paginas]
    .filter((pagina) => pagina >= 1 && pagina <= totalDePaginas)
    .sort((a, b) => a - b);
  return ordenadas.flatMap((pagina, indice) =>
    indice > 0 && pagina - ordenadas[indice - 1] > 1 ? [null, pagina] : [pagina],
  );
}

export default function ListaDePedidos() {
  const [atual, setAtual] = useState(5);

  // No app, o `href` leva à rota da página; aqui o clique só troca o estado.
  const irPara = (pagina: number) => (event: MouseEvent) => {
    event.preventDefault();
    setAtual(Math.min(Math.max(pagina, 1), totalDePaginas));
  };

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={`?pagina=${atual - 1}`}
            aria-disabled={atual === 1}
            onClick={irPara(atual - 1)}
          />
        </PaginationItem>
        {paginasVisiveis(atual).map((pagina, indice) => (
          <PaginationItem key={pagina ?? `salto-${indice}`}>
            {pagina === null ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href={`?pagina=${pagina}`}
                isActive={pagina === atual}
                className="tabular-nums"
                onClick={irPara(pagina)}
              >
                {pagina}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={`?pagina=${atual + 1}`}
            aria-disabled={atual === totalDePaginas}
            onClick={irPara(atual + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
