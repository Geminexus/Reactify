import { Button, Card, Hero } from "@geminexus/reactify";
import { CheckCircle2Icon, CircleIcon } from "lucide-react";

const steps = [
  { label: "Criar a conta da loja", done: true },
  { label: "Cadastrar o primeiro produto", done: true },
  { label: "Conectar a forma de pagamento", done: false },
  { label: "Receber o primeiro pedido", done: false },
];

export default function Welcome() {
  return (
    <Hero
      // Dentro do app, o título da tela é de outro nível e a faixa é mais baixa.
      headingLevel={2}
      layout="split"
      backdrop="dots"
      eyebrow="Primeiros passos"
      title="Falta pouco para a primeira venda, Marina"
      description="Conecte uma forma de pagamento e a loja já pode receber pedidos."
      actions={
        <>
          <Button variant="flat" color="primary" href="/configuracoes/pagamento">
            Conectar pagamento
          </Button>
          <Button variant="text" href="/ajuda/primeiros-passos">
            Ler o guia
          </Button>
        </>
      }
      classNames={{ container: "py-12", title: "text-section" }}
      media={
        <Card variant="outlined" title="2 de 4 etapas" headingLevel={3}>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {steps.map((step) => (
              <li key={step.label} className="flex items-center gap-2.5 text-ui">
                {step.done ? (
                  <CheckCircle2Icon aria-hidden className="size-4 shrink-0 text-primary" />
                ) : (
                  <CircleIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                )}
                <span
                  className={step.done ? "text-muted-foreground line-through" : "text-foreground"}
                >
                  <span className="sr-only">{step.done ? "Feito: " : "A fazer: "}</span>
                  {step.label}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      }
    />
  );
}
