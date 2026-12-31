import { SplitButton } from "@geminexus/reactify";

export default function LarguraToda() {
  return (
    <div className="w-full max-w-sm">
      {/* `block`: o botão principal cresce e a seta fica na largura dela. */}
      <SplitButton
        block
        size="lg"
        variant="flat"
        color="primary"
        actions={[
          { id: "pix", label: "Pagar com Pix", onSelect: () => {} },
          { id: "boleto", label: "Gerar boleto", onSelect: () => {} },
        ]}
      >
        Pagar com cartão
      </SplitButton>
    </div>
  );
}
