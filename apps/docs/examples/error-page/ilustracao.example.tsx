import { ErrorPage } from "@geminexus/reactify";

// A ilustração do app no lugar do ícone: decorativa, nas cores dos tokens,
// para valer no tema claro e no escuro.
function EmptyBox() {
  return (
    <svg viewBox="0 0 160 120" width="160" height="120" fill="none" aria-hidden>
      <ellipse cx="80" cy="106" rx="52" ry="6" className="fill-muted" />
      <path
        d="M36 44 80 28l44 16v40l-44 16-44-16V44Z"
        className="fill-card stroke-border"
        strokeWidth="2"
      />
      <path d="M36 44 80 60l44-16M80 60v40" className="stroke-border" strokeWidth="2" />
      <path d="m58 36 44 16v12" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
      <circle cx="118" cy="22" r="10" className="fill-primary/15 stroke-primary" strokeWidth="2" />
      <path d="M118 17v6m0 4v.5" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function WithIllustration() {
  return (
    <ErrorPage
      status={404}
      media={<EmptyBox />}
      title="Este pedido não está mais aqui"
      description="O PED-1042 foi arquivado há mais de um ano. Os arquivados ficam na busca de pedidos."
      actions={[
        { label: "Buscar nos arquivados", href: "#arquivados" },
        { label: "Voltar aos pedidos", href: "#pedidos" },
      ]}
    />
  );
}
