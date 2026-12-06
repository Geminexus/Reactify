import { Button, toast } from "@geminexus/reactify";

export default function ToastTones() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast("Pedido arquivado")}>Neutro</Button>
      <Button onClick={() => toast.success("Fatura #1093 emitida")}>Sucesso</Button>
      <Button onClick={() => toast.info("Entrega remarcada para sexta-feira")}>Informação</Button>
      <Button
        onClick={() =>
          toast.warning("Estoque baixo", {
            description: "Restam 3 unidades da cadeira ergonômica.",
          })
        }
      >
        Aviso
      </Button>
      <Button
        onClick={() =>
          toast.error("Não deu para salvar o pedido", {
            description: "A conexão caiu. Tente de novo.",
          })
        }
      >
        Erro
      </Button>
    </div>
  );
}
