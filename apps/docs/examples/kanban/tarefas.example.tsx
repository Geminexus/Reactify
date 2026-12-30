import {
  Avatar,
  Chip,
  Kanban,
  toast,
  type KanbanColumn,
  type KanbanItem,
  type KitTone,
} from "@geminexus/reactify";
import { useState } from "react";

import { moverPedido } from "./pedidos";

const status: KanbanColumn[] = [
  { id: "afazer", title: "A fazer" },
  { id: "fazendo", title: "Fazendo" },
  { id: "revisao", title: "Em revisão" },
  { id: "feito", title: "Feito" },
];

interface Tarefa {
  id: string;
  column: string;
  titulo: string;
  responsavel: string;
  tipo: string;
  tom: KitTone;
}

const tarefas: Tarefa[] = [
  {
    id: "t1",
    column: "afazer",
    titulo: "Conferir o estoque de bebidas",
    responsavel: "Ana Souza",
    tipo: "Estoque",
    tom: "primary",
  },
  {
    id: "t2",
    column: "afazer",
    titulo: "Ligar para o fornecedor de embalagens",
    responsavel: "Luís Prado",
    tipo: "Compras",
    tom: "neutral",
  },
  {
    id: "t3",
    column: "fazendo",
    titulo: "Emitir as faturas da semana",
    responsavel: "Marta Lima",
    tipo: "Financeiro",
    tom: "success",
  },
  {
    id: "t4",
    column: "revisao",
    titulo: "Rever a rota de entregas de sábado",
    responsavel: "Caio Reis",
    tipo: "Entregas",
    tom: "warning",
  },
  {
    id: "t5",
    column: "feito",
    titulo: "Atualizar a tabela de preços",
    responsavel: "Ana Souza",
    tipo: "Cadastro",
    tom: "neutral",
  },
];

// O cartão no formato padrão: o `label` é o título e o `meta`, o rodapé com
// o selo do tipo e quem é o responsável.
const comoCartao = (tarefa: Tarefa): KanbanItem & { tarefa: Tarefa } => ({
  id: tarefa.id,
  column: tarefa.column,
  label: tarefa.titulo,
  meta: (
    <>
      <Chip density="compact" variant="tonal" color={tarefa.tom}>
        {tarefa.tipo}
      </Chip>
      <span className="ms-auto flex items-center gap-1.5">
        <Avatar name={tarefa.responsavel} size={20} />
        {tarefa.responsavel}
      </span>
    </>
  ),
  tarefa,
});

export default function TarefasPorStatus() {
  const [itens, setItens] = useState(tarefas);
  return (
    <Kanban
      label="Tarefas por status"
      columns={status}
      items={itens.map(comoCartao)}
      onItemClick={(item) => toast(`Abrir: ${item.tarefa.titulo}`)}
      onItemMove={({ item, to, index }) => setItens(moverPedido(itens, item.id, to, index))}
    />
  );
}
