import { ScrollArea, Separator } from "@geminexus/reactify/primitives";

const tasks = [
  "Conferir o estoque de cadernos",
  "Emitir a nota do pedido #1042",
  "Ligar para o Mercado Central",
  "Agendar a coleta da transportadora",
  "Revisar as faturas vencidas",
  "Separar o pedido #1045",
  "Atualizar o preço do papel A4",
  "Responder a devolução #D-18",
  "Etiquetar as caixas da rota norte",
  "Fechar o caixa do dia",
];

export default function TaskList() {
  return (
    <ScrollArea className="h-56 w-full max-w-xs rounded-lg border border-border">
      <div className="p-4">
        <p className="mb-3 text-ui font-medium">Tarefas de hoje</p>
        {tasks.map((task, index) => (
          <div key={task}>
            {index > 0 && <Separator className="my-2" />}
            <p className="text-ui">{task}</p>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
