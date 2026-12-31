import { Chip, List, toast } from "@geminexus/reactify";
import { ArchiveIcon, ClipboardListIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

interface Tarefa {
  id: string;
  titulo: string;
  detalhe: string;
  prazo: string;
}

const iniciais: Tarefa[] = [
  {
    id: "t1",
    titulo: "Conferir o estoque de embalagens",
    detalhe: "Depósito 2 · contagem semanal",
    prazo: "Hoje",
  },
  {
    id: "t2",
    titulo: "Ligar para a Padaria Trigo Fino",
    detalhe: "Confirmar a entrega de quinta",
    prazo: "Hoje",
  },
  {
    id: "t3",
    titulo: "Emitir a fatura do pedido 1042",
    detalhe: "Mercado Bom Preço",
    prazo: "Amanhã",
  },
  {
    id: "t4",
    titulo: "Revisar a rota da zona norte",
    detalhe: "Três paradas novas",
    prazo: "Sexta",
  },
];

export default function Deslizar() {
  const [tarefas, setTarefas] = useState(iniciais);
  // Tira a tarefa e avisa com o desfazer: o toast devolve a lista de antes.
  const tirar = (tarefa: Tarefa, aviso: string) => {
    const antes = tarefas;
    setTarefas((atuais) => atuais.filter((cada) => cada.id !== tarefa.id));
    toast(aviso, { action: { label: "Desfazer", onSelect: () => setTarefas(antes) } });
  };
  return (
    // #region lista
    <List
      className="w-full"
      label="Tarefas da semana"
      layout="media"
      divider="line"
      items={tarefas}
      empty={{ title: "Nenhuma tarefa", description: "Tudo arquivado por aqui." }}
      render={(tarefa) => ({
        id: tarefa.id,
        title: tarefa.titulo,
        description: tarefa.detalhe,
        media: <ClipboardListIcon aria-hidden />,
        status: (
          <Chip variant="stamp" density="compact" color="neutral">
            {tarefa.prazo}
          </Chip>
        ),
      })}
      // No toque, deslizar a linha executa a ação do lado. As duas entram
      // sozinhas no menu de cada item: é onde o mouse e o teclado as acham.
      swipeActions={(tarefa) => ({
        start: {
          id: "arquivar",
          label: "Arquivar",
          icon: <ArchiveIcon aria-hidden />,
          onSelect: () => tirar(tarefa, "Tarefa arquivada"),
        },
        end: {
          id: "excluir",
          label: "Excluir",
          icon: <Trash2Icon aria-hidden />,
          destructive: true,
          onSelect: () => tirar(tarefa, "Tarefa excluída"),
        },
      })}
    />
    // #endregion lista
  );
}
