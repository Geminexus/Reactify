import { Button, Card, DescriptionList } from "@geminexus/reactify";
import { useState } from "react";

const invoice = [
  { label: "Fatura", value: "FAT-2026-0193" },
  { label: "Vencimento", value: "20/12/2026" },
  { label: "Forma de pagamento", value: "Boleto" },
];

export default function States() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
      <Card
        title="Fatura"
        headerActions={
          <Button
            variant="text"
            size="sm"
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
          >
            Atualizar
          </Button>
        }
      >
        {/* #region carregando */}
        <DescriptionList items={invoice} loading={loading} />
        {/* #endregion */}
      </Card>
      <Card title="Dados fiscais">
        {/* #region vazio */}
        <DescriptionList
          items={[]}
          empty={<p className="text-meta text-muted-foreground">Nenhum dado fiscal cadastrado.</p>}
        />
        {/* #endregion */}
      </Card>
    </div>
  );
}
