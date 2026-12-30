import{t as e}from"./image-DiMbIy1x.js";import{r as t,t as n}from"./define-C6gg7Qwt.js";import{r,t as i}from"./products-CD7IRwvH.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import { Image } from "@geminexus/reactify";

import { products } from "./products";

const product = products[0]!;

export default function ZoomablePhoto() {
  return (
    <div className="w-full max-w-xs">
      {/* \`zoom\` abre a foto em tela cheia; \`caption\` é a legenda dela lá. */}
      <Image
        src={product.photo}
        alt={product.name}
        caption={product.name}
        aspect="square"
        rounded="xl"
        zoom
      />
    </div>
  );
}
`,s=`// Fotos ilustradas em SVG (data URI), para o exemplo não depender de rede.
// No app, \`photo\` é a URL da foto do produto.
const picture = (width: number, height: number, background: string, shape: string) =>
  \`data:image/svg+xml,\${encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \${width} \${height}" width="\${width}" height="\${height}"><rect width="\${width}" height="\${height}" fill="\${background}"/>\${shape}</svg>\`,
  )}\`;

export interface Product {
  id: string;
  name: string;
  price: string;
  photo?: string;
}

export const products: Product[] = [
  {
    id: "caneca",
    name: "Caneca de cerâmica 350 ml",
    price: "R$ 49,90",
    photo: picture(
      480,
      480,
      "#E8DFD3",
      '<rect x="150" y="150" width="150" height="190" rx="18" fill="#3D6FA8"/><path d="M300 190h28a40 40 0 0 1 0 80h-28" fill="none" stroke="#3D6FA8" stroke-width="22"/><ellipse cx="240" cy="355" rx="130" ry="14" fill="#CBBFAE"/>',
    ),
  },
  {
    id: "mochila",
    name: "Mochila de lona com bolso para notebook de até 15 polegadas",
    price: "R$ 289,00",
    photo: picture(
      480,
      480,
      "#DCE7F3",
      '<rect x="140" y="120" width="200" height="250" rx="40" fill="#4F7F52"/><rect x="175" y="240" width="130" height="90" rx="14" fill="#3F6842"/><path d="M190 120v-24a50 50 0 0 1 100 0v24" fill="none" stroke="#3F6842" stroke-width="16"/>',
    ),
  },
  { id: "luminaria", name: "Luminária de mesa articulada", price: "R$ 159,00" },
  {
    id: "vaso",
    name: "Vaso de barro",
    price: "R$ 79,90",
    photo: picture(
      480,
      480,
      "#EFE3D3",
      '<path d="M190 140h100l-12 40c50 30 60 120 20 180H182c-40-60-30-150 20-180z" fill="#B0603F"/><path d="M240 140c-10-40 10-70 40-90" fill="none" stroke="#4F7F52" stroke-width="10"/>',
    ),
  },
];

/** A vitrine da loja, larga (16:9). */
export const banner = picture(
  1280,
  720,
  "#DCE7F3",
  '<circle cx="1010" cy="200" r="120" fill="#F1C7A8"/><path d="M0 560l280-220 240 170 200-130 560 300v40H0z" fill="#4F7F52"/><path d="M0 640l360-160 320 120 600-60v180H0z" fill="#3F6842"/>',
);

/** Uma foto que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
`,c=`import { Image } from "@geminexus/reactify";

import { products } from "./products";

const aspects = ["square", "photo", "portrait", "video"] as const;
const [, mochila] = products;

export default function Aspects() {
  return (
    <div className="flex flex-wrap items-end gap-4">
      {aspects.map((aspect) => (
        <div key={aspect} className="flex w-32 flex-col gap-2">
          {/* A caixa já tem a proporção antes da foto chegar: nada salta. */}
          <Image src={mochila.photo} alt={mochila.name} aspect={aspect} rounded="lg" />
          <span className="text-meta text-muted-foreground">{aspect}</span>
        </div>
      ))}
    </div>
  );
}
`,l=`import { Image } from "@geminexus/reactify";

import { brokenPhoto, products } from "./products";

const [caneca, , luminaria] = products;

export default function Fallbacks() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Image src={caneca.photo} alt={caneca.name} aspect="square" rounded="lg" />
      {/* Sem \`src\`: a placa neutra com o ícone \`image\`, lida pelo \`alt\`. */}
      <Image alt={luminaria.name} aspect="square" rounded="lg" />
      {/* A foto que falha mostra a reserva no mesmo tamanho. */}
      <Image
        src={brokenPhoto}
        alt={caneca.name}
        aspect="square"
        rounded="lg"
        fallback={(_, renderDefault) => (
          <span className="flex flex-col items-center gap-1 text-center">
            {renderDefault()}
            <span className="text-caption">Foto indisponível</span>
          </span>
        )}
      />
      {/* \`fallbackColor\` pinta a placa inteira: a capa sem foto. */}
      <Image alt={luminaria.name} aspect="square" rounded="lg" fallbackColor="#0f766e" />
    </div>
  );
}
`,u=`import { Card, Image } from "@geminexus/reactify";

import { banner, products } from "./products";

export default function Showcase() {
  return (
    <div className="flex flex-col gap-6">
      {/* A imagem do topo da página carrega já, com prioridade. */}
      <Card
        media={<Image src={banner} alt="" aspect="video" loading="eager" fetchPriority="high" />}
        title="Coleção de outono"
        subtitle="32 produtos"
        href="#colecao"
      />
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-4">
        {products.map((product) => (
          <li key={product.id} className="flex min-w-0 flex-col gap-2">
            {/* O nome está escrito embaixo: a imagem é decorativa. */}
            <Image
              src={product.photo}
              alt=""
              aspect={{ base: "square", md: "photo" }}
              rounded="lg"
            />
            <span className="text-ui line-clamp-2">{product.name}</span>
            <span className="text-meta text-muted-foreground tabular-nums">{product.price}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,d=a(),[f,p]=r;function m(t){return(0,d.jsx)(e,{...t,alt:`Caneca de cerâmica 350 ml`,className:`w-48`})}var h=n({name:`Image`,slug:`image`,category:`dados`,summary:`Imagem com a caixa reservada antes de carregar, entrada suave e uma reserva no mesmo tamanho quando não há foto ou ela falha.`,thumbnail:(0,d.jsxs)(`div`,{className:`grid w-72 grid-cols-3 gap-3`,children:[(0,d.jsx)(e,{src:i,alt:``,aspect:`video`,rounded:`lg`,className:`col-span-3`}),(0,d.jsx)(e,{src:f.photo,alt:``,aspect:`square`,rounded:`lg`}),(0,d.jsx)(e,{src:p.photo,alt:``,aspect:`square`,rounded:`lg`}),(0,d.jsx)(e,{alt:``,aspect:`square`,rounded:`lg`})]}),thumbnailScale:.8,usage:{component:m,codeProps:{src:`produto.foto`,alt:`"Caneca de cerâmica 350 ml"`,className:`"w-48"`},controls:[{prop:`src`,kind:`switch`,label:`src (foto)`,initial:!0,on:{value:f.photo,code:`produto.foto`}},{prop:`aspect`,kind:`segment`,options:[`auto`,`square`,`photo`,`portrait`,`video`],initial:`square`},{prop:`fit`,kind:`segment`,options:[`cover`,`contain`],initial:`cover`},{prop:`rounded`,kind:`segment`,options:[`none`,`md`,`xl`,`full`],initial:`xl`}]},api:[`Image`],guide:{props:[{title:`Proporção`,text:'O padrão é `"auto"`: a caixa segue a imagem, ou a proporção de `width` e `height` quando os dois vêm. `square`, `photo` (4:3), `portrait` (3:4) e `video` (16:9) reservam a caixa antes da imagem chegar, sobre o fundo neutro. Sem `aspect` nem `width` e `height`, não há o que reservar: a caixa só aparece com a imagem. `width` e `height` dão só a proporção; a largura vem do `className` ou do pai. Aceita valor por breakpoint.',example:t(`image-proporcoes`,{"proporcoes.tsx":c,"products.ts":s})},{title:`Reserva`,text:"Sem `src` ou com erro, a placa neutra com o ícone `image` do provider toma a caixa, no mesmo tamanho, e é lida pelo `alt`. `fallback` troca a placa; em função, recebe o `renderDefault` para somar um texto ao ícone. `fallbackColor` pinta a placa inteira numa cor (a capa de um álbum sem foto).",example:t(`image-reserva`,{"reserva.tsx":l,"products.ts":s})},{title:`Ampliar`,text:"Com `zoom`, clicar na imagem (ou Enter nela) a abre em tela cheia, no [Lightbox](/componentes/lightbox), que só é baixado na primeira abertura. `zoomSrc` aponta a versão em alta e `caption` é a legenda. Várias imagens com `zoom` dentro de um `LightboxGroup` viram uma galeria só. A imagem que falhou não amplia.",example:t(`image-ampliar`,{"ampliar.tsx":o,"products.ts":s})}],examples:[{title:`Vitrine`,text:'A capa de um `Card` e a grade de produtos. A imagem do topo passa `loading="eager"` e `fetchPriority="high"`; as outras carregam preguiçosas. Com o nome escrito ao lado, `alt=""`.',example:t(`image-vitrine`,{"vitrine.tsx":u,"products.ts":s})}]},a11y:{notes:['`alt` é obrigatório: o texto da imagem, ou `""` quando o texto ao lado já diz.',"Com erro ou sem `src`, a reserva é uma imagem com o nome do `alt`; o conteúdo dela fica fora da leitura.",`A entrada por opacidade some com o movimento reduzido.`,"Com `zoom`, um botão cobre a imagem e se chama “Ampliar: ” mais o `alt`; é ele que recebe o foco, o Enter e o toque.","A raiz leva `ref` e as props nativas, e expõe `data-loading` enquanto a imagem carrega no cliente (o HTML do servidor não esconde a imagem) e `data-error` com a reserva à vista."]},related:[`Card`,`Avatar`,`Lightbox`],whenToUse:`Use para a foto de um produto, a capa de um cartão ou a imagem de um conteúdo, quando a caixa precisa existir antes da imagem chegar.

- Para a foto de uma pessoa ou o logo de uma marca, use o **Avatar**.
- Para um ícone, use o ícone direto, sem caixa nem reserva.`});export{h as default};