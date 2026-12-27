import { Button, Hero } from "@geminexus/reactify";

export default function TextOnlyHero() {
  return (
    <Hero
      headingLevel={2}
      width="narrow"
      eyebrow="Preços"
      title="Um plano para cada fase da loja"
      description="Comece de graça e mude de plano quando o volume pedir. Sem fidelidade."
      actions={
        <Button variant="flat" color="primary" size="lg" href="/precos#planos">
          Comparar planos
        </Button>
      }
    />
  );
}
