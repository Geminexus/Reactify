import{n as e,t}from"./footer-WopRbapE.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{i,n as a,r as o,t as s}from"./marca-e43TiuwM.js";import{Nn as c}from"./base-ui-DhyQ_J3G.js";var l=`import { Button, Footer, TextField, ThemeToggle, toast } from "@geminexus/reactify";
import { useState } from "react";

import { columns, legal, social } from "./links";
import { Brand } from "./marca";

// A assinatura da novidade: um campo e um botão, na coluna da marca.
function Newsletter() {
  const [email, setEmail] = useState<string>();
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!email) return;
        toast.success("Inscrição feita", { description: \`Vamos escrever para \${email}.\` });
        setEmail(undefined);
      }}
    >
      <TextField
        label="Novidades por e-mail"
        placeholder="voce@loja.com.br"
        inputType="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
      />
      <Button type="submit" variant="tonal">
        Assinar
      </Button>
    </form>
  );
}

export default function SiteFooter() {
  return (
    // #region rodape
    <Footer
      brand={<Brand />}
      brandHref="/"
      description="Pedidos, estoque e faturas da sua loja num só lugar."
      columns={columns}
      social={social}
      copyright="© 2026 Balcão Sistemas. Todos os direitos reservados."
      legal={legal}
      actions={<ThemeToggle />}
    >
      <Newsletter />
    </Footer>
    // #endregion
  );
}
`,u=`import { CallToAction, Footer, ThemeToggle } from "@geminexus/reactify";

import { columns, legal, social } from "./links";
import { Brand } from "./marca";

export default function PageEnd() {
  return (
    <div className="w-full bg-background">
      {/* A chamada repete o convite; o rodapé vem logo depois, no tema escuro. */}
      <CallToAction
        color="primary"
        title="Pronto para fechar o mês mais cedo?"
        description="Crie a conta em dois minutos e importe o catálogo hoje."
        actions={[
          { label: "Começar grátis", href: "/cadastro" },
          { label: "Falar com vendas", href: "/contato" },
        ]}
      />
      <Footer
        tone="inverse"
        brand={<Brand />}
        brandHref="/"
        description="Pedidos, estoque e faturas da sua loja num só lugar."
        columns={columns}
        social={social}
        copyright="© 2026 Balcão Sistemas. Todos os direitos reservados."
        legal={legal}
        actions={<ThemeToggle />}
      />
    </div>
  );
}
`,d=`import { ButtonToggle, Footer, type FooterProps } from "@geminexus/reactify";
import { useState } from "react";

import { columns, legal } from "./links";
import { Brand } from "./marca";

type Tone = NonNullable<FooterProps["tone"]>;

export default function FooterTones() {
  const [tone, setTone] = useState<Tone>("inverse");
  return (
    <div className="flex w-full flex-col gap-4 pt-4">
      <ButtonToggle
        label="Fundo do rodapé"
        mandatory
        className="self-start"
        value={[tone]}
        onValueChange={([value]) => setTone(value as Tone)}
        items={[
          { value: "plain", label: "plain" },
          { value: "muted", label: "muted" },
          { value: "inverse", label: "inverse" },
        ]}
      />
      <Footer
        tone={tone}
        brand={<Brand />}
        description="Pedidos, estoque e faturas da sua loja num só lugar."
        columns={columns.slice(0, 3)}
        copyright="© 2026 Balcão Sistemas"
        legal={legal}
      />
    </div>
  );
}
`,f=`import {
  Chip,
  type FooterColumn,
  type FooterLink,
  type FooterSocialLink,
} from "@geminexus/reactify";
import { CameraIcon, MessageCircleIcon, PlayIcon, RssIcon } from "lucide-react";

export const columns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Pedidos", href: "/recursos/pedidos" },
      { label: "Estoque", href: "/recursos/estoque" },
      { label: "Faturas", href: "/recursos/faturas" },
      {
        label: "Entregas",
        href: "/recursos/entregas",
        badge: (
          <Chip variant="tonal" color="primary" density="compact">
            Novo
          </Chip>
        ),
      },
      { label: "Preços", href: "/precos" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "/sobre" },
      { label: "Clientes", href: "/clientes" },
      { label: "Trabalhe com a gente", href: "/vagas" },
      { label: "Imprensa", href: "/imprensa" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Fale com o suporte", href: "/contato" },
      // Outro host: o kit abre em nova aba e avisa o leitor de tela.
      { label: "Status do serviço", href: "https://status.example.com" },
      { label: "Documentação da API", href: "https://docs.example.com" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Termos de uso", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];

// O ícone é de qualquer biblioteca; o \`label\` é o nome que o leitor de tela diz.
export const social: FooterSocialLink[] = [
  { label: "Fotos da Balcão no Instagram", href: "https://instagram.com", icon: <CameraIcon /> },
  { label: "Canal da Balcão no YouTube", href: "https://youtube.com", icon: <PlayIcon /> },
  {
    label: "Comunidade de lojistas",
    href: "https://chat.example.com",
    icon: <MessageCircleIcon />,
  },
  { label: "Blog da Balcão", href: "https://blog.example.com", icon: <RssIcon /> },
];

export const legal: FooterLink[] = [
  { label: "Termos", href: "/termos" },
  { label: "Privacidade", href: "/privacidade" },
];
`,p=`import { StoreIcon } from "lucide-react";

/** A marca do rodapé: o ícone e o nome. */
export function Brand() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary-outline" />
      Balcão
    </span>
  );
}
`,m=`import { Footer } from "@geminexus/reactify";

import { social } from "./links";
import { Brand } from "./marca";

export default function SimpleFooter() {
  return (
    // No \`simple\`, os links das colunas viram uma linha só, sem os títulos.
    <Footer
      layout="simple"
      brand={<Brand />}
      brandHref="/"
      columns={[
        {
          title: "Links",
          links: [
            { label: "Recursos", href: "/recursos" },
            { label: "Preços", href: "/precos" },
            { label: "Ajuda", href: "/ajuda" },
            { label: "Privacidade", href: "/privacidade" },
          ],
        },
      ]}
      social={social.slice(0, 3)}
      copyright="© 2026 Balcão Sistemas"
    />
  );
}
`,h=c();function g(e){return(0,h.jsx)(t,{...e,headingLevel:3,className:`rounded-xl border border-border`,brand:(0,h.jsx)(s,{}),description:`Pedidos, estoque e faturas da sua loja num só lugar.`,columns:a.slice(0,3),social:i.slice(0,3),copyright:`© 2026 Balcão Sistemas`,legal:o})}var _=r({name:`Footer`,slug:`footer`,category:`apresentacao`,summary:`O rodapé do site: a marca com a frase dela, as colunas de links, as redes sociais e a faixa de baixo com os direitos e os links legais.`,thumbnail:(0,h.jsx)(t,{headingLevel:3,className:`w-[44rem] rounded-xl border border-border`,brand:(0,h.jsx)(s,{}),description:`Pedidos, estoque e faturas da sua loja num só lugar.`,columns:a.slice(0,3),copyright:`© 2026 Balcão Sistemas`,legal:o}),thumbnailScale:.4,usage:{component:g,codeProps:{brand:`<Brand />`,description:`"Pedidos, estoque e faturas da sua loja num só lugar."`,columns:`columns`,social:`social`,copyright:`"© 2026 Balcão Sistemas"`,legal:`legal`},controls:[{prop:`layout`,kind:`segment`,options:[`columns`,`simple`]},{prop:`tone`,kind:`segment`,options:[`plain`,`muted`,`inverse`]}]},api:[`Footer`],anatomy:{parts:e,labels:{root:`Raiz (footer)`,container:`Contêiner de largura`,main:`Faixa de cima`,intro:`Bloco da marca`,brand:`Marca`,description:`Frase da marca`,content:`Conteúdo próprio (children)`,social:`Redes sociais`,socialLink:`Link de rede`,nav:`Navegação`,column:`Coluna`,columnTitle:`Título da coluna`,links:`Lista de links`,link:`Link`,badge:`Selo do link`,bottom:`Faixa de baixo`,copyright:`Direitos`,legal:`Links legais`,actions:`Controles`},render:e=>(0,h.jsx)(t,{headingLevel:3,classNames:e,brand:(0,h.jsx)(s,{}),description:`Pedidos, estoque e faturas da sua loja.`,columns:a.slice(0,2),social:i.slice(0,2),copyright:`© 2026 Balcão Sistemas`,legal:o})},guide:{props:[{title:`Colunas, redes e faixa de baixo`,text:"`columns` é a lista de colunas, cada uma com `title` e `links` (`label`, `href` e, se quiser, `badge`). Os links passam pelo `linkRenderer` do `KitProvider`, como toda navegação do kit. `social` recebe ícones de qualquer biblioteca com o `label` que o leitor de tela diz. A faixa de baixo junta `copyright`, `legal` (links ou um nó seu) e `actions` (o `ThemeToggle`, o seletor de idioma). O `children` entra junto da marca: aqui, a assinatura da novidade. O kit não escreve o ano sozinho: no servidor ele não sabe a data da pessoa.\n\nO link que sai do site é decidido pelo `href`: outro host ou outro esquema (`isExternalHref`) abre em nova aba, com `rel` seguro, e o leitor de tela ouve “abre em nova aba” depois do texto (veja “Status do serviço”). `external` no link força um lado ou o outro (`external: false` num subdomínio seu, `true` num PDF). As redes de `social` sempre abrem em nova aba.",example:n(`footer-completo`,{"completo.tsx":l,"links.tsx":f,"marca.tsx":p},{layout:`app`,height:`content`})},{title:`Rodapé simples`,text:'`layout` é `"columns"`, `"simple"` (padrão `"columns"`). No `simple`, tudo fica centrado numa coluna: a marca, os links de todas as colunas numa linha só (sem os títulos), as redes e os direitos. Serve ao app pequeno e à página de uma tela só.',example:n(`footer-simples`,{"simples.tsx":m,"links.tsx":f,"marca.tsx":p},{layout:`app`,height:`content`})},{title:`Fundo`,text:'`tone` é o mesmo da `Section`: `"plain"`, `"muted"`, `"inverse"` (padrão `"plain"`). `plain` usa o fundo da página com um fio em cima; `muted` é a faixa cinza; `inverse` põe o rodapé no tema escuro, qualquer que seja o da página, e todos os papéis de cor trocam juntos.',example:n(`footer-fundos`,{"fundos.tsx":d,"links.tsx":f,"marca.tsx":p},{layout:`app`,height:`content`})}],examples:[{title:`Fim da página, com a chamada`,text:"O par que fecha uma página de apresentação: o `CallToAction` na cor da marca e, logo depois, o rodapé no tema escuro, com as quatro colunas, as redes e o `ThemeToggle` na faixa de baixo. No Celular (pela barra do exemplo), as colunas ficam duas a duas e a faixa de baixo empilha.",example:n(`footer-fim-da-pagina`,{"fim-da-pagina.tsx":u,"links.tsx":f,"marca.tsx":p},{layout:`app`,height:`content`})}]},a11y:{keys:[{keys:[`Tab`],action:`Passa pela marca, pelas redes, por cada link e pelos controles, na ordem da tela.`}],notes:["A raiz é o `footer` da página. Dentro dele há uma navegação só, com nome (“Rodapé”, de `messages.footerNavigation`): os links legais ficam fora dela, numa lista, para não repetir marco.","Cada coluna é uma lista nomeada pelo título dela. O título é um `h2` por padrão (`headingLevel`, padrão `2`).","O link de rede mostra só o ícone: o `label` é obrigatório e vira o nome do link; sem ele, o kit avisa no console em desenvolvimento.",`No toque, cada link tem 44px de altura; no mouse, a lista fica mais densa.`]},related:[`CallToAction`,`Section`,`AppBar`],whenToUse:`Use no fim de um site ou de uma página de apresentação.

- Dentro do app (com \`AppShell\`), o rodapé quase nunca cabe: os links de ajuda e de conta vão na navegação.
- Para a faixa de convite antes do rodapé, use o **CallToAction**.`});export{_ as default};