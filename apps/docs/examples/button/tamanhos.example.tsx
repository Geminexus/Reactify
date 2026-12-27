import { Button, Stack } from "@geminexus/reactify";
import { ArrowRightIcon } from "lucide-react";

export default function Sizes() {
  return (
    <Stack gap="lg" align="start">
      {/* #region tamanhos */}
      <Stack direction="horizontal" gap="sm" align="center">
        <Button variant="flat" color="primary" size="sm">
          Filtrar
        </Button>
        <Button variant="flat" color="primary">
          Salvar pedido
        </Button>
        <Button variant="flat" color="primary" size="lg">
          Criar o primeiro pedido
        </Button>
        <Button
          variant="flat"
          color="primary"
          size="xl"
          appendIcon={<ArrowRightIcon aria-hidden />}
        >
          Começar grátis
        </Button>
      </Stack>
      {/* #endregion */}
      {/* Por breakpoint: `lg` no celular e `xl` a partir de 768px. */}
      <Button variant="outlined" size={{ base: "lg", md: "xl" }}>
        Falar com vendas
      </Button>
    </Stack>
  );
}
