import { Kanban, useFormat, type KanbanColumn } from "@geminexus/reactify";
import { useState } from "react";

// Os dados do app, com os nomes dele: os `getItem…` dizem ao quadro como ler.
interface Negocio {
  codigo: string;
  cliente: string;
  fase: string;
  valor: number;
  contato: string;
}

const fases: KanbanColumn[] = [
  { id: "contato", title: "Primeiro contato" },
  { id: "proposta", title: "Proposta enviada" },
  { id: "negociacao", title: "Em negociação" },
  { id: "fechado", title: "Fechado" },
];

const negocios: Negocio[] = [
  {
    codigo: "N-318",
    cliente: "Rede Bom Preço",
    fase: "contato",
    valor: 48200,
    contato: "Ana Souza",
  },
  {
    codigo: "N-322",
    cliente: "Padaria Trigo Fino",
    fase: "contato",
    valor: 6400,
    contato: "Luís Prado",
  },
  {
    codigo: "N-305",
    cliente: "Sabor da Serra",
    fase: "proposta",
    valor: 21900,
    contato: "Marta Lima",
  },
  {
    codigo: "N-297",
    cliente: "Farmácia Vida",
    fase: "negociacao",
    valor: 15750,
    contato: "Caio Reis",
  },
  {
    codigo: "N-290",
    cliente: "Empório das Frutas",
    fase: "negociacao",
    valor: 9300,
    contato: "Ana Souza",
  },
  {
    codigo: "N-281",
    cliente: "Atacado Central",
    fase: "fechado",
    valor: 72000,
    contato: "Marta Lima",
  },
];

export default function FunilDeVendas() {
  const { formatNumber } = useFormat();
  const [itens, setItens] = useState(negocios);
  const totalDa = (fase: string) =>
    itens.filter((item) => item.fase === fase).reduce((soma, item) => soma + item.valor, 0);
  return (
    <Kanban
      label="Funil de vendas"
      columns={fases}
      items={itens}
      getItemId={(item) => item.codigo}
      getItemColumn={(item) => item.fase}
      getItemLabel={(item) => item.cliente}
      onItemMove={({ item, to }) =>
        setItens((atuais) =>
          atuais.map((cada) => (cada.codigo === item.codigo ? { ...cada, fase: to } : cada)),
        )
      }
      // O conteúdo do cartão é do app; a moldura, o arrasto e o teclado são do kit.
      renderItem={(item) => (
        <>
          <span className="font-medium">{item.cliente}</span>
          <span className="text-meta text-muted-foreground">
            {item.codigo} · {item.contato}
          </span>
          <span className="mt-1 font-semibold tabular-nums">
            {formatNumber("currency", item.valor)}
          </span>
        </>
      )}
      slots={{
        // O total de cada fase, depois dos cartões.
        columnFooter: ({ column }) => (
          <p className="m-0 flex justify-between text-meta text-muted-foreground">
            Total
            <span className="font-semibold text-foreground tabular-nums">
              {formatNumber("currency", totalDa(column.id))}
            </span>
          </p>
        ),
      }}
    />
  );
}
