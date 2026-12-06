import { Button, Card } from "@geminexus/reactify";

export default function ProductSections() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <Card
        variant="plain"
        headingLevel={2}
        title="Dados do produto"
        subtitle="Nome, código e categoria que aparecem no catálogo."
        headerActions={
          <Button variant="outlined" color="neutral">
            Editar
          </Button>
        }
      >
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-ui">
          <dt className="text-muted-foreground">Nome</dt>
          <dd>Caneca de cerâmica 350 ml</dd>
          <dt className="text-muted-foreground">SKU</dt>
          <dd className="font-mono">CAN-350</dd>
        </dl>
      </Card>
      {/* O fio entre as seções é de quem as empilha. */}
      <Card
        variant="plain"
        headingLevel={2}
        title="Preço e estoque"
        subtitle="Atualizados a cada venda, com conferência diária."
        headerActions={<Button variant="text">Ver histórico</Button>}
        className="border-t border-border pt-5"
      >
        <p className="text-ui tabular-nums">R$ 39,90 · 214 unidades em 2 depósitos</p>
      </Card>
    </div>
  );
}
