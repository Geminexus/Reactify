import { Section } from "@geminexus/reactify";

export default function SpacingAndWidth() {
  return (
    <div className="w-full">
      <Section
        tone="muted"
        spacing="sm"
        width="narrow"
        title="Política de troca"
        description="Largura de leitura (narrow) e respiro curto (sm): um bloco de texto no meio da página."
      >
        <p className="text-body text-pretty">
          A troca pode ser pedida em até 30 dias depois da entrega, pela página do pedido. A
          primeira troca tem frete grátis; nas seguintes, o frete de volta fica com quem compra.
        </p>
      </Section>
      <Section
        spacing="lg"
        width="full"
        title="Lojas parceiras"
        description="Largura toda (full) e respiro longo (lg): a faixa que abre uma parte nova da página."
      >
        <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-ui text-muted-foreground">
          O conteúdo vai de uma borda à outra.
        </div>
      </Section>
    </div>
  );
}
