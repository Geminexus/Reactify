import { Button, Section } from "@geminexus/reactify";

export default function SectionHeader() {
  return (
    <Section
      id="estoque"
      eyebrow="Estoque"
      title="Produtos perto do fim"
      description="Itens com menos de 10 unidades no Depósito Sul. Reponha antes do fim de semana."
      spacing="sm"
      actions={
        <>
          <Button variant="outlined">Exportar</Button>
          <Button variant="flat" color="primary">
            Repor estoque
          </Button>
        </>
      }
    />
  );
}
