import { Button, Chip, Stack } from "@geminexus/reactify";
import { useState } from "react";

const todos = [
  "Situação: em separação",
  "Cidade: Goiânia",
  "Cidade: Anápolis",
  "Entrega: expressa",
  "Valor acima de R$ 500,00",
  "Cliente desde 2020",
];

export default function FiltrosAtivos() {
  const [filtros, setFiltros] = useState(todos);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {/* Fileira que quebra: 8px entre os filtros e 4px entre as linhas. */}
      <Stack direction="horizontal" gap={{ x: "sm", y: "xs" }} align="center">
        {filtros.map((filtro) => (
          <Chip key={filtro} variant="tonal" density="compact">
            {filtro}
          </Chip>
        ))}
        {filtros.length === 0 && (
          <span className="text-meta text-muted-foreground">Nenhum filtro: todos os pedidos.</span>
        )}
      </Stack>
      <Stack direction="horizontal" gap="sm">
        <Button
          size="sm"
          disabled={filtros.length === 0 ? "Não há filtro para tirar." : false}
          onClick={() => setFiltros((atuais) => atuais.slice(0, -1))}
        >
          Tirar o último
        </Button>
        <Button size="sm" variant="text" onClick={() => setFiltros(todos)}>
          Restaurar
        </Button>
      </Stack>
    </div>
  );
}
