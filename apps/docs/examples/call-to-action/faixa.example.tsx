import { CallToAction } from "@geminexus/reactify";

export default function BandCall() {
  return (
    // `plain` tira o painel: a faixa vai de ponta a ponta, aqui no tema
    // escuro (`inverse`) e com as ações do outro lado do texto.
    <CallToAction
      variant="plain"
      color="inverse"
      layout="split"
      backdrop="dots"
      title="Fale com quem já usa"
      description="Marque uma conversa de 20 minutos com um lojista da sua região."
      actions={[
        { label: "Marcar a conversa", href: "/contato" },
        { label: "Ler os casos", href: "/clientes" },
      ]}
    />
  );
}
