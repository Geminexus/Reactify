import{t as e}from"./chip-4CU719Up.js";import{n as t,r as n,t as r}from"./scroll-row-Dta4Z5U_.js";import{r as i,t as a}from"./define-CIHRzsRu.js";import{On as o}from"./base-ui-BfAuwm1M.js";var s=`import { Card, Container, Image, ScrollRow, useFormat } from "@geminexus/reactify";

import { produtos } from "./produtos";

export default function MaisVendidos() {
  const { formatNumber } = useFormat();
  return (
    <Container className="flex flex-col gap-3 py-6">
      <h2 className="text-title">Mais vendidos</h2>
      {/* #region fileira */}
      <ScrollRow
        label="Mais vendidos"
        // Ao soltar o gesto, o card para alinhado ao início.
        snap="start"
        gap="md"
        // Todos os cards da mesma largura: 176px no celular, 208px a partir de \`md\`.
        itemWidth={{ base: "44", md: "52" }}
        bleed={{ mobile: true }}
      >
        {produtos.map((produto) => (
          // Cada filho é um item; cards de alturas diferentes ficam iguais.
          <Card
            key={produto.id}
            href={\`#produto-\${produto.id}\`}
            media={<Image src={produto.foto} alt="" aspect="photo" />}
            title={produto.nome}
            subtitle={
              <span className="tabular-nums">{formatNumber("currency", produto.preco)}</span>
            }
          />
        ))}
      </ScrollRow>
      {/* #endregion */}
    </Container>
  );
}
`,c=`import { useState } from "react";
import {
  Chip,
  Container,
  Image,
  List,
  ScrollRow,
  ScrollRowItem,
  useFormat,
} from "@geminexus/reactify";
import {
  ArmchairIcon,
  BackpackIcon,
  CookingPotIcon,
  LampIcon,
  LayoutGridIcon,
  ShirtIcon,
  SparklesIcon,
  ToyBrickIcon,
} from "lucide-react";

import { produtos } from "./produtos";

const categorias = [
  { id: "todas", nome: "Todas", icone: <LayoutGridIcon aria-hidden /> },
  { id: "cozinha", nome: "Cozinha", icone: <CookingPotIcon aria-hidden /> },
  { id: "decoracao", nome: "Decoração", icone: <SparklesIcon aria-hidden /> },
  { id: "iluminacao", nome: "Iluminação", icone: <LampIcon aria-hidden /> },
  { id: "acessorios", nome: "Acessórios", icone: <BackpackIcon aria-hidden /> },
  { id: "moveis", nome: "Móveis", icone: <ArmchairIcon aria-hidden /> },
  { id: "roupas", nome: "Roupa de cama e banho", icone: <ShirtIcon aria-hidden /> },
  // Sem produto no estoque: o item não se marca, e o chip mostra o motivo.
  {
    id: "brinquedos",
    nome: "Brinquedos",
    icone: <ToyBrickIcon aria-hidden />,
    esgotada: "Sem estoque até a próxima entrega",
  },
];

export default function CategoriasDaLoja() {
  const [categoria, setCategoria] = useState("todas");
  const { formatPlural, formatNumber } = useFormat();
  const filtrados =
    categoria === "todas"
      ? produtos
      : produtos.filter((produto) => produto.categoria === categoria);
  return (
    // O \`Container\` dá a calha da página (\`--page-gutter\`), que a sangria usa.
    <Container className="flex flex-col gap-3 py-6">
      <h2 className="text-title">Produtos</h2>
      {/* #region fileira */}
      <ScrollRow
        label="Categorias de produto"
        value={categoria}
        onValueChange={setCategoria}
        // A categoria marcada vai ao centro, também ao clicar.
        centerActive
        snap="center"
        // No celular, a fileira corre até a borda da tela.
        bleed={{ mobile: true }}
      >
        {categorias.map((c) => (
          <ScrollRowItem key={c.id} value={c.id} disabled={c.esgotada}>
            {({ selected, select, disabled }) => (
              <Chip
                selected={selected}
                // O motivo (texto) abre num tooltip; \`true\` só desabilita.
                disabled={disabled}
                prependIcon={c.icone}
                onClick={select}
              >
                {c.nome}
              </Chip>
            )}
          </ScrollRowItem>
        ))}
      </ScrollRow>
      {/* #endregion */}
      <p className="text-meta text-muted-foreground tabular-nums">
        {formatPlural(filtrados.length, {
          0: "Nenhum produto nesta categoria",
          one: "# produto",
          other: "# produtos",
        })}
      </p>
      {filtrados.length > 0 && (
        <List
          label="Produtos da categoria"
          layout="media"
          divider="inset"
          items={filtrados}
          render={(produto) => ({
            id: produto.id,
            title: produto.nome,
            media: <Image src={produto.foto} alt="" aspect="square" rounded="sm" />,
            details: (
              <span className="tabular-nums">{formatNumber("currency", produto.preco)}</span>
            ),
          })}
        />
      )}
    </Container>
  );
}
`,l=`// No app, \`foto\` é a URL da foto do produto. Aqui as ilustrações vão
// embutidas em SVG (data URI), para o exemplo não depender de rede.
const ilustracao = (fundo: string, peca: string) =>
  \`data:image/svg+xml,\${encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="\${fundo}"/><ellipse cx="160" cy="200" rx="92" ry="10" fill="#0000001a"/>\${peca}</svg>\`,
  )}\`;

export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  foto: string;
}

export const produtos: Produto[] = [
  {
    id: "caneca",
    nome: "Caneca de cerâmica 350 ml",
    categoria: "cozinha",
    preco: 39.9,
    foto: ilustracao(
      "#EDE6DC",
      '<path d="M190 96h16a28 28 0 0 1 0 56h-16" fill="none" stroke="#B0603F" stroke-width="12"/><path d="M110 76h84v100a18 18 0 0 1-18 18h-48a18 18 0 0 1-18-18z" fill="#C7775A"/>',
    ),
  },
  {
    id: "luminaria",
    nome: "Luminária de mesa articulada com cúpula de metal",
    categoria: "iluminacao",
    preco: 189,
    foto: ilustracao(
      "#E2E6EC",
      '<rect x="96" y="180" width="80" height="14" rx="7" fill="#3E4650"/><path d="M136 180 168 104 230 84" fill="none" stroke="#56606C" stroke-width="9" stroke-linecap="round"/><path d="M214 70h34l22 56h-78z" fill="#D2A64B"/>',
    ),
  },
  {
    id: "mochila",
    nome: "Mochila de lona",
    categoria: "acessorios",
    preco: 289,
    foto: ilustracao(
      "#DDE5DA",
      '<rect x="112" y="66" width="96" height="128" rx="24" fill="#5E7A55"/><rect x="128" y="124" width="64" height="44" rx="10" fill="#4C6645"/><path d="M136 66a24 24 0 0 1 48 0" fill="none" stroke="#4C6645" stroke-width="8"/>',
    ),
  },
  {
    id: "vaso",
    nome: "Vaso de barro",
    categoria: "decoracao",
    preco: 79.9,
    foto: ilustracao(
      "#F0E3D6",
      '<path d="M130 92h60l-8 100h-44z" fill="#B5643C"/><rect x="124" y="84" width="72" height="16" rx="4" fill="#9C5332"/><path d="M160 84c-6-26 10-44 30-52M160 84c4-22-14-36-30-40" fill="none" stroke="#5E7A55" stroke-width="7" stroke-linecap="round"/>',
    ),
  },
  {
    id: "garrafa",
    nome: "Garrafa térmica 1 litro",
    categoria: "cozinha",
    preco: 119,
    foto: ilustracao(
      "#DCE6EE",
      '<rect x="134" y="62" width="52" height="132" rx="20" fill="#3F6F8F"/><rect x="142" y="46" width="36" height="20" rx="6" fill="#2D536B"/>',
    ),
  },
  {
    id: "almofada",
    nome: "Almofada de linho 45 × 45 cm",
    categoria: "decoracao",
    preco: 69.9,
    foto: ilustracao(
      "#EEE8DF",
      '<rect x="96" y="80" width="128" height="104" rx="22" fill="#C9B79C"/><path d="M110 132h100" stroke="#B3A084" stroke-width="4" stroke-dasharray="8 8"/>',
    ),
  },
  {
    id: "relogio",
    nome: "Relógio de parede",
    categoria: "decoracao",
    preco: 149,
    foto: ilustracao(
      "#E6E4EE",
      '<circle cx="160" cy="124" r="64" fill="#FFFFFF" stroke="#4B4867" stroke-width="10"/><path d="M160 124V88M160 124l26 16" stroke="#4B4867" stroke-width="7" stroke-linecap="round"/>',
    ),
  },
  {
    id: "tabua",
    nome: "Tábua de corte em madeira",
    categoria: "cozinha",
    preco: 59.9,
    foto: ilustracao(
      "#ECE5D8",
      '<rect x="84" y="100" width="152" height="80" rx="16" fill="#B98A5A"/><circle cx="216" cy="140" r="8" fill="#ECE5D8"/>',
    ),
  },
];
`,u=o(),d=[`Todas`,`Cozinha`,`Decoração`,`Iluminação`,`Acessórios`,`Móveis`,`Roupa de cama e banho`,`Jardim`,`Papelaria`];function f(t){return(0,u.jsx)(r,{...t,label:`Categorias`,defaultValue:`Todas`,className:`w-full max-w-md`,children:d.map(t=>(0,u.jsx)(n,{value:t,children:({selected:n,select:r})=>(0,u.jsx)(e,{selected:n,onClick:r,children:t})},t))})}function p({classNames:t}){return(0,u.jsx)(r,{label:`Categorias`,defaultValue:`Cozinha`,arrows:`always`,className:`w-[22rem]`,classNames:t,children:d.slice(0,6).map(t=>(0,u.jsx)(n,{value:t,children:({selected:n,select:r})=>(0,u.jsx)(e,{selected:n,onClick:r,children:t})},t))})}var m=a({name:`ScrollRow`,slug:`scroll-row`,category:`casca`,summary:`Fileira que rola na horizontal: chips, avatares, cards e capas, com setas nas pontas, gesto, esmaecimento e seleção opcional.`,thumbnail:(0,u.jsx)(p,{}),thumbnailScale:.7,usage:{component:f,codeProps:{label:`"Categorias"`,defaultValue:`"Todas"`},children:`{categorias.map((nome) => (
    <ScrollRowItem key={nome} value={nome}>
      {({ selected, select }) => (
        <Chip selected={selected} onClick={select}>{nome}</Chip>
      )}
    </ScrollRowItem>
  ))}`,controls:[{prop:`arrows`,kind:`segment`,options:[`auto`,`always`,`never`]},{prop:`swipe`,kind:`switch`,initial:!0},{prop:`step`,kind:`segment`,options:[`page`,`item`]},{prop:`snap`,kind:`switch`,label:`snap`,on:{value:`center`}},{prop:`centerActive`,kind:`switch`},{prop:`gap`,kind:`segment`,options:[`xs`,`sm`,`md`],initial:`sm`}]},api:[`ScrollRow`,`ScrollRowItem`],members:[{name:`ScrollRowItem`,text:"Dá valor e estado a um item. Como filho direto da fileira, recebe `value` e `disabled` (o motivo em texto segue para o conteúdo), e o conteúdo é uma função de `selected`, `select`, `disabled` e `reveal`. Marcar é explícito, pelo `select()`: o clique num botão secundário do card não marca.",example:i(`scroll-row-categorias`,{"categorias.tsx":c,"produtos.ts":l},{layout:`app`,width:`mobile`,height:`content`})}],anatomy:{parts:t,labels:{viewport:`Área que rola`,list:`Lista`,item:`Item`,scrollButton:`Seta`},render:e=>(0,u.jsx)(p,{classNames:e})},guide:{props:[{title:`Capas com snap e sangria`,text:'Qualquer filho vira item: aqui, `Card`s de produto, que ficam da mesma altura. `itemWidth` dá a mesma largura a todos (token de espaço ou valor CSS, por breakpoint; padrão em `KitDefaults.ScrollRow`), e o card ocupa o item inteiro. `snap="start"` para o card alinhado ao soltar o gesto. Com `bleed={{ mobile: true }}`, abaixo de 768px (`md`) a fileira corre até a borda da tela (a calha `--page-gutter` da `Page` e do `Container`) e o primeiro card segue alinhado ao título. As setas aparecem só a partir de `md` e só com estouro; no celular, o gesto e o esmaecimento bastam.',example:i(`scroll-row-capas`,{"capas.tsx":s,"produtos.ts":l},{layout:`app`,width:`mobile`,height:`content`})}],examples:[]},a11y:{keys:[{keys:[`Tab`],action:`Sem seleção, passa por cada controle dos itens; com seleção, uma parada só, no item marcado.`},{keys:[`←`,`→`],action:`Com seleção, vai de item em item (invertidas em RTL).`},{keys:[`Home`,`End`],action:`Com seleção, vai ao primeiro e ao último item.`}],notes:["A lista é um `ul` com o nome do `label`: o leitor de tela anuncia a contagem.","O estado marcado é do controle de dentro: `selected` no `Chip` (`aria-pressed`) ou `aria-current` no link.","As setas são botões com nome (`Itens anteriores`, `Próximos itens`) e `aria-controls`, fora da ordem do Tab: o teclado rola pelo foco.",`Itens sem nada focável (imagens, texto): a área que rola vira uma parada de Tab, e as setas do teclado a rolam.`,"O link ativo (`aria-current`) entra à vista a cada render da fileira: a rota vem do `currentPath` do `KitProvider`."]},related:[`ChipGroup`,`Tabs`,`ButtonToggle`],whenToUse:`Use para uma fileira de itens que não cabe na largura e pode rolar: categorias, parceiros, produtos em destaque, links recentes.

- Para filtros que marcam vários e quebram de linha, use o **ChipGroup**.
- Para trocar o painel da tela, use as **Tabs**; para poucas opções de forma, o **ButtonToggle**.
- Para uma faixa própria que rola, com esmaecimento e passo, use o \`useScrollRegion\` de \`helpers\`.`});export{m as default};