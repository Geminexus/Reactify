import { Button } from "@geminexus/reactify";
import { SaveIcon, SendIcon } from "lucide-react";
import { useState } from "react";

// O servidor de mentira do exemplo: responde em pouco mais de um segundo.
const salvarNoServidor = () => new Promise((resolve) => setTimeout(resolve, 1200));

function useSalvar() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  return {
    loading,
    success,
    // O sucesso some sozinho; desligá-lo deixa o próximo clique mostrar de novo.
    onSuccessEnd: () => setSuccess(false),
    onClick: async () => {
      setLoading(true);
      await salvarNoServidor();
      setLoading(false);
      setSuccess(true);
    },
  };
}

export default function SalvarProduto() {
  const salvar = useSalvar();
  const publicar = useSalvar();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="primary" prependIcon={<SaveIcon aria-hidden />} {...salvar}>
        Salvar produto
      </Button>
      <Button prependIcon={<SendIcon aria-hidden />} successLabel="Publicado" {...publicar}>
        Publicar no catálogo
      </Button>
    </div>
  );
}
