import { Footer, footerParts, type FooterProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import completo from "../../../examples/footer/completo.example.tsx?raw";
import fimDaPagina from "../../../examples/footer/fim-da-pagina.example.tsx?raw";
import fundos from "../../../examples/footer/fundos.example.tsx?raw";
import { columns, legal, social } from "../../../examples/footer/links";
import links from "../../../examples/footer/links.tsx?raw";
import { Brand } from "../../../examples/footer/marca";
import marca from "../../../examples/footer/marca.tsx?raw";
import simples from "../../../examples/footer/simples.example.tsx?raw";

// O Uso desenha o rodapé num quadro: três colunas, para caber na coluna do preview.
function RodapeDoUso(props: Pick<FooterProps, "layout" | "tone">) {
  return (
    <Footer
      {...props}
      headingLevel={3}
      className="rounded-xl border border-border"
      brand={<Brand />}
      description="Pedidos, estoque e faturas da sua loja num só lugar."
      columns={columns.slice(0, 3)}
      social={social.slice(0, 3)}
      copyright="© 2026 Balcão Sistemas"
      legal={legal}
    />
  );
}

export default defineComponentDoc({
  name: "Footer",
  slug: "footer",
  category: "apresentacao",
  summary:
    "O rodapé do site: a marca com a frase dela, as colunas de links, as redes sociais e a faixa de baixo com os direitos e os links legais.",
  thumbnail: (
    <Footer
      headingLevel={3}
      className="w-[44rem] rounded-xl border border-border"
      brand={<Brand />}
      description="Pedidos, estoque e faturas da sua loja num só lugar."
      columns={columns.slice(0, 3)}
      copyright="© 2026 Balcão Sistemas"
      legal={legal}
    />
  ),
  thumbnailScale: 0.4,
  usage: {
    component: RodapeDoUso,
    codeProps: {
      brand: "<Brand />",
      description: '"Pedidos, estoque e faturas da sua loja num só lugar."',
      columns: "columns",
      social: "social",
      copyright: '"© 2026 Balcão Sistemas"',
      legal: "legal",
    },
    controls: [
      { prop: "layout", kind: "segment", options: ["columns", "simple"] },
      { prop: "tone", kind: "segment", options: ["plain", "muted", "inverse"] },
    ],
  },
  api: ["Footer"],
  anatomy: {
    parts: footerParts,
    labels: {
      root: "Raiz (footer)",
      container: "Contêiner de largura",
      main: "Faixa de cima",
      intro: "Bloco da marca",
      brand: "Marca",
      description: "Frase da marca",
      content: "Conteúdo próprio (children)",
      social: "Redes sociais",
      socialLink: "Link de rede",
      nav: "Navegação",
      column: "Coluna",
      columnTitle: "Título da coluna",
      links: "Lista de links",
      link: "Link",
      badge: "Selo do link",
      bottom: "Faixa de baixo",
      copyright: "Direitos",
      legal: "Links legais",
      actions: "Controles",
    },
    render: (classNames) => (
      <Footer
        headingLevel={3}
        classNames={classNames}
        brand={<Brand />}
        description="Pedidos, estoque e faturas da sua loja."
        columns={columns.slice(0, 2)}
        social={social.slice(0, 2)}
        copyright="© 2026 Balcão Sistemas"
        legal={legal}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Colunas, redes e faixa de baixo",
        text: "`columns` é a lista de colunas, cada uma com `title` e `links` (`label`, `href` e, se quiser, `badge`). Os links passam pelo `linkRenderer` do `KitProvider`, como toda navegação do kit. `social` recebe ícones de qualquer biblioteca com o `label` que o leitor de tela diz. A faixa de baixo junta `copyright`, `legal` (links ou um nó seu) e `actions` (o `ThemeToggle`, o seletor de idioma). O `children` entra junto da marca: aqui, a assinatura da novidade. O kit não escreve o ano sozinho: no servidor ele não sabe a data da pessoa.\n\nO link que sai do site é decidido pelo `href`: outro host ou outro esquema (`isExternalHref`) abre em nova aba, com `rel` seguro, e o leitor de tela ouve “abre em nova aba” depois do texto (veja “Status do serviço”). `external` no link força um lado ou o outro (`external: false` num subdomínio seu, `true` num PDF). As redes de `social` sempre abrem em nova aba.",
        example: exampleRef(
          "footer-completo",
          { "completo.tsx": completo, "links.tsx": links, "marca.tsx": marca },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Rodapé simples",
        text: '`layout` é <ApiValues of="Footer.layout" /> (padrão <ApiDefault of="Footer.layout" />). No `simple`, tudo fica centrado numa coluna: a marca, os links de todas as colunas numa linha só (sem os títulos), as redes e os direitos. Serve ao app pequeno e à página de uma tela só.',
        example: exampleRef(
          "footer-simples",
          { "simples.tsx": simples, "links.tsx": links, "marca.tsx": marca },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Fundo",
        text: '`tone` é o mesmo da `Section`: <ApiValues of="Footer.tone" /> (padrão <ApiDefault of="Footer.tone" />). `plain` usa o fundo da página com um fio em cima; `muted` é a faixa cinza; `inverse` põe o rodapé no tema escuro, qualquer que seja o da página, e todos os papéis de cor trocam juntos.',
        example: exampleRef(
          "footer-fundos",
          { "fundos.tsx": fundos, "links.tsx": links, "marca.tsx": marca },
          { layout: "app", height: "content" },
        ),
      },
    ],
    examples: [
      {
        title: "Fim da página, com a chamada",
        text: "O par que fecha uma página de apresentação: o `CallToAction` na cor da marca e, logo depois, o rodapé no tema escuro, com as quatro colunas, as redes e o `ThemeToggle` na faixa de baixo. No Celular (pela barra do exemplo), as colunas ficam duas a duas e a faixa de baixo empilha.",
        example: exampleRef(
          "footer-fim-da-pagina",
          { "fim-da-pagina.tsx": fimDaPagina, "links.tsx": links, "marca.tsx": marca },
          { layout: "app", height: "content" },
        ),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action: "Passa pela marca, pelas redes, por cada link e pelos controles, na ordem da tela.",
      },
    ],
    notes: [
      "A raiz é o `footer` da página. Dentro dele há uma navegação só, com nome (“Rodapé”, de `messages.footerNavigation`): os links legais ficam fora dela, numa lista, para não repetir marco.",
      'Cada coluna é uma lista nomeada pelo título dela. O título é um `h2` por padrão (`headingLevel`, padrão <ApiDefault of="Footer.headingLevel" />).',
      "O link de rede mostra só o ícone: o `label` é obrigatório e vira o nome do link; sem ele, o kit avisa no console em desenvolvimento.",
      "No toque, cada link tem 44px de altura; no mouse, a lista fica mais densa.",
    ],
  },
  related: ["CallToAction", "Section", "AppBar"],
  whenToUse:
    "Use no fim de um site ou de uma página de apresentação.\n\n- Dentro do app (com `AppShell`), o rodapé quase nunca cabe: os links de ajuda e de conta vão na navegação.\n- Para a faixa de convite antes do rodapé, use o **CallToAction**.",
});
