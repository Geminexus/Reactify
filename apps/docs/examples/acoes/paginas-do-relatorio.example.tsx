import { useState } from "react";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@geminexus/reactify/primitives";
import { ChevronLeftIcon, ChevronRightIcon, PrinterIcon } from "lucide-react";

const totalDePaginas = 8;

export default function PaginasDoRelatorio() {
  const [pagina, setPagina] = useState(2);

  return (
    <ButtonGroup aria-label="Relatório de estoque">
      <Button
        variant="outline"
        size="icon"
        aria-label="Página anterior"
        disabled={pagina === 1}
        onClick={() => setPagina(pagina - 1)}
      >
        <ChevronLeftIcon aria-hidden />
      </Button>
      <ButtonGroupText className="tabular-nums">
        Página {pagina} de {totalDePaginas}
      </ButtonGroupText>
      <Button
        variant="outline"
        size="icon"
        aria-label="Próxima página"
        disabled={pagina === totalDePaginas}
        onClick={() => setPagina(pagina + 1)}
      >
        <ChevronRightIcon aria-hidden />
      </Button>
      <ButtonGroupSeparator />
      <Button variant="outline">
        <PrinterIcon data-icon="inline-start" aria-hidden />
        Imprimir
      </Button>
    </ButtonGroup>
  );
}
