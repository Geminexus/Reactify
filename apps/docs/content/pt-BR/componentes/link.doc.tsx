import { Link, linkParts, type LinkProps } from "@geminexus/reactify";
import { FileTextIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import corESublinhado from "../../../examples/link/cor-e-sublinhado.example.tsx?raw";
import iconesENovaAba from "../../../examples/link/icones-e-nova-aba.example.tsx?raw";
import noTexto from "../../../examples/link/no-texto.example.tsx?raw";

// O link do quadro de Uso: o destino é fixo, os controles mudam o resto.
function LinkDoPedido(props: Omit<LinkProps, "href">) {
  return <Link {...props} href="/pedidos/1042" />;
}

export default defineComponentDoc({
  name: "Link",
  slug: "link",
  category: "dados",
  summary:
    "O link de texto: navega pelo router do app, e o destino que sai do app abre em nova aba, com a seta e o aviso ao leitor de tela.",
  thumbnail: (
    <div className="flex w-64 flex-col items-start gap-2 text-body">
      <Link href="/pedidos/1042">Pedido 1042</Link>
      <Link href="https://transportadora.com/rastreio" color="primary">
        Rastrear a entrega
      </Link>
    </div>
  ),
  usage: {
    component: LinkDoPedido,
    children: "Pedido 1042",
    codeProps: { href: '"/pedidos/1042"' },
    controls: [
      { prop: "color", kind: "segment", options: ["default", "primary", "muted"] },
      { prop: "underline", kind: "segment", options: ["always", "hover", "none"] },
    ],
  },
  api: ["Link"],
  anatomy: {
    parts: linkParts,
    labels: {
      root: "Raiz (o link)",
      icon: "Ícone",
    },
    render: (classNames) => (
      <Link href="/faturas/318" classNames={classNames} prependIcon={<FileTextIcon aria-hidden />}>
        Fatura de dezembro
      </Link>
    ),
  },
  guide: {
    props: [
      {
        title: "No meio do texto",
        text: "`href` é o destino. O link passa pelo `linkRenderer` do `KitProvider`, então troca de tela sem recarregar. O que sai do app (`https:`, `mailto:`, `//host`) é reconhecido pela forma do `href`: abre em nova aba, ganha a seta e diz “(abre em nova aba)” ao leitor de tela.",
        example: exampleRef("link-no-texto", { "no-texto.tsx": noTexto }),
      },
      {
        title: "Cor e sublinhado",
        text: '`color` é <ApiValues of="Link.color" /> (padrão <ApiDefault of="Link.color" />): a tinta do link do tema, a cor da marca, a apagada ou a do texto em volta. `underline` é <ApiValues of="Link.underline" />: `always` é o padrão porque distingue o link no meio de um texto sem depender de cor; `hover` serve onde o lugar já diz que é link (um menu, um rodapé). No ponteiro, o fio engrossa e ganha a cor do texto, na duração rápida.',
        example: exampleRef("link-cor-e-sublinhado", {
          "cor-e-sublinhado.tsx": corESublinhado,
        }),
      },
      {
        title: "Ícones e nova aba",
        text: "`prependIcon` e `appendIcon` recebem um nó; o ícone tem a altura do texto. `newTab` força ou tira a nova aba (o padrão é: o que sai do app, sim). `externalIcon={false}` tira a seta e mantém o aviso ao leitor de tela. `external` diz à mão se o destino sai do app, quando a forma do `href` não basta.",
        example: exampleRef("link-icones-e-nova-aba", {
          "icones-e-nova-aba.tsx": iconesENovaAba,
        }),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      'O link de nova aba leva `rel="noreferrer noopener"` e o texto “abre em nova aba” para o leitor de tela; a seta é decorativa.',
      "O sublinhado fica por padrão: no meio de um texto, só a cor não basta para dizer que é link.",
      "O foco tem o contorno do kit, e o texto do link diz o destino: evite “clique aqui”.",
      "Link navega; o que executa uma ação é um botão.",
    ],
  },
  related: ["Button", "Text", "Breadcrumbs", "KitProvider"],
  whenToUse:
    "Use para o link de texto: no meio de uma frase, numa lista de destinos, num rodapé.\n\n- Para a ação em destaque que leva a outra página, use o **Button** com `href`.\n- Para o caminho da página, use os **Breadcrumbs**; para a navegação do app, a **Drawer** e a **AppBar**.\n- O destino passa pelo router do app: configure o `linkRenderer` no **KitProvider** uma vez (`createLinkRenderer(Link)`).",
});
