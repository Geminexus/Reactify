import { ActionBar } from "@geminexus/reactify";

import { acoesDaFatura, enviarFatura } from "./acoes";

export default function Superficies() {
  return (
    <div className="flex w-full flex-col gap-6">
      {/* `plain`: solta, no cabeçalho de uma página ou no rodapé de um painel. */}
      <ActionBar primaryAction={enviarFatura} actions={acoesDaFatura.slice(0, 2)}>
        Fatura 2026-0412
      </ActionBar>
      {/* `bar`: barra de ferramentas com fundo, fio e raio, sobre a lista que comanda. */}
      <ActionBar variant="bar" primaryAction={enviarFatura} actions={acoesDaFatura.slice(0, 2)}>
        Fatura 2026-0412
      </ActionBar>
    </div>
  );
}
