import { Alert } from "@geminexus/reactify";

export default function AlertColors() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert tone="info" color="primary" title="Nova tabela de preços">
        Os preços de dezembro já valem para os pedidos novos.
      </Alert>
      <Alert tone="info" color="neutral" variant="outlined" title="Manutenção programada">
        O painel de faturas fica fora do ar domingo, das 2h às 4h.
      </Alert>
      <Alert tone="info" color="progress" title="Importação em andamento">
        1.240 de 3.000 produtos importados.
      </Alert>
      {/* Cor livre no `flat`: texto branco sobre a cor, que passa AA nos dois temas. */}
      <Alert tone="success" color="#0F766E" variant="flat" title="Entrega concluída">
        O cliente assinou o recebimento às 14h32.
      </Alert>
    </div>
  );
}
