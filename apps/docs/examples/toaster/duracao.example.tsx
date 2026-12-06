import { Button, toast } from "@geminexus/reactify";

export default function Duration() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => toast.success("Pedido salvo", { duration: 2000 })}>2 segundos</Button>
      <Button
        onClick={() =>
          toast.warning("Certificado digital vence em 3 dias", {
            description: "Renove antes para continuar emitindo notas.",
            duration: Infinity,
          })
        }
      >
        Até dispensar
      </Button>
      <Button
        onClick={() =>
          toast.info("Sincronizando o estoque", {
            id: "sync",
            dismissible: false,
            duration: 3000,
          })
        }
      >
        Sem o X
      </Button>
    </div>
  );
}
