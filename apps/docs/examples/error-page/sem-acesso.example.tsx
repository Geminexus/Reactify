import { ErrorPage } from "@geminexus/reactify";

// Pedir acesso demora: a promessa deixa o botão em andamento e o
// `successMessage` avisa quando o pedido saiu.
function requestAccess() {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

export default function NoAccess() {
  return (
    <ErrorPage
      status={403}
      description="As faturas são da equipe do financeiro. Peça acesso a quem administra a loja."
      actions={[
        {
          label: "Pedir acesso",
          onSelect: requestAccess,
          successMessage: "Pedido enviado para Marina Alves",
        },
        { label: "Voltar aos pedidos", href: "#pedidos" },
      ]}
    />
  );
}
