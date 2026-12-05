import { Button } from "@geminexus/reactify";
import { PrinterIcon, TagIcon } from "lucide-react";
import { useState } from "react";

// O servidor de mentira do exemplo: gera a etiqueta em pouco mais de um segundo.
const gerarNoServidor = () => new Promise((resolve) => setTimeout(resolve, 1200));

export default function GerarEtiqueta() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [gerada, setGerada] = useState(false);

  async function gerar() {
    setLoading(true);
    await gerarNoServidor();
    setLoading(false);
    setSuccess(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="flat"
        color="primary"
        prependIcon={<TagIcon aria-hidden />}
        loading={loading}
        success={success}
        successLabel="Gerada"
        onClick={gerar}
        onSuccessEnd={() => {
          setSuccess(false);
          setGerada(true);
        }}
      >
        Gerar etiqueta
      </Button>
      {gerada && (
        <Button variant="text" prependIcon={<PrinterIcon aria-hidden />}>
          Imprimir a etiqueta do pedido 4F2A9C
        </Button>
      )}
    </div>
  );
}
