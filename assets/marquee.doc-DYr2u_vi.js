import{n as e,t}from"./marquee-fRfozlTR.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{n as i,t as a}from"./marcas-BrNYvhee.js";import{Nn as o}from"./base-ui-DhyQ_J3G.js";var s=`import { Marquee, Testimonial } from "@geminexus/reactify";

const testimonials = [
  {
    quote: "Fechamos o mês dois dias antes.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto em falta.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
  },
  {
    quote: "Treinei a equipe nova em uma manhã.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
  },
  {
    quote: "Abrimos a terceira loja sem aumentar o administrativo.",
    name: "Rafael Nogueira",
    role: "Sócio, Rede Bom Preço",
  },
];

export default function TestimonialStrip() {
  return (
    // Cartões largos pedem uma volta mais lenta; o mouse em cima para a faixa
    // para dar tempo de ler.
    <Marquee
      duration={60}
      gap={1}
      aria-label="Depoimentos de clientes"
      // Os cartões da faixa ficam com a mesma altura.
      classNames={{ track: "items-stretch", item: "flex" }}
    >
      {testimonials.map((testimonial) => (
        <Testimonial key={testimonial.name} {...testimonial} className="w-80" />
      ))}
    </Marquee>
  );
}
`,c=`import { Marquee, Stack } from "@geminexus/reactify";

import { Brand, brands } from "./marcas";

export default function Brands() {
  return (
    <Stack gap="md" className="w-full">
      <p className="text-center text-meta text-muted-foreground">
        Mais de 2.400 lojas vendem com a gente
      </p>
      {/* #region marcas */}
      <Marquee aria-label="Lojas clientes">
        {brands.map((brand) => (
          <Brand key={brand.name} {...brand} />
        ))}
      </Marquee>
      {/* #endregion */}
    </Stack>
  );
}
`,l=`import {
  CakeSliceIcon,
  FlowerIcon,
  HammerIcon,
  MountainIcon,
  NotebookPenIcon,
  ShirtIcon,
  ShoppingBasketIcon,
  SproutIcon,
} from "lucide-react";
import type { ReactNode } from "react";

/** As lojas clientes: sem arquivo de imagem, a "marca" é um ícone e o nome. */
export const brands: { name: string; icon: ReactNode }[] = [
  { name: "Papelaria Modelo", icon: <NotebookPenIcon aria-hidden /> },
  { name: "Casa das Ferragens", icon: <HammerIcon aria-hidden /> },
  { name: "Empório Serra Azul", icon: <MountainIcon aria-hidden /> },
  { name: "Rede Bom Preço", icon: <ShoppingBasketIcon aria-hidden /> },
  { name: "Ateliê Girassol", icon: <FlowerIcon aria-hidden /> },
  { name: "Doceria Aurora", icon: <CakeSliceIcon aria-hidden /> },
  { name: "Malharia Litoral", icon: <ShirtIcon aria-hidden /> },
  { name: "Viveiro Boa Terra", icon: <SproutIcon aria-hidden /> },
];

export function Brand({ name, icon }: { name: string; icon: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-title whitespace-nowrap text-muted-foreground [&_svg]:size-5">
      {icon}
      {name}
    </span>
  );
}
`,u=`import { Marquee } from "@geminexus/reactify";
import { ShieldCheckIcon, TruckIcon, UndoIcon, WalletIcon } from "lucide-react";

const perks = [
  { icon: <TruckIcon aria-hidden />, text: "Frete grátis acima de R$ 199" },
  { icon: <UndoIcon aria-hidden />, text: "Troca em até 30 dias" },
  { icon: <WalletIcon aria-hidden />, text: "Até 6 vezes sem juros" },
  { icon: <ShieldCheckIcon aria-hidden />, text: "Compra protegida" },
];

export default function NoticeBar() {
  return (
    // A faixa de avisos da loja: de ponta a ponta, sem esmaecer e sem parar.
    <Marquee
      fade={false}
      pauseOnHover={false}
      duration={25}
      gap={4}
      className="rounded-lg bg-primary py-2.5 text-primary-foreground"
    >
      {perks.map((perk) => (
        <span
          key={perk.text}
          className="flex items-center gap-2 text-ui font-medium whitespace-nowrap [&_svg]:size-4"
        >
          {perk.icon}
          {perk.text}
        </span>
      ))}
    </Marquee>
  );
}
`,d=`import { Chip, Marquee, Stack } from "@geminexus/reactify";

const categories = [
  "Papelaria",
  "Ferragens",
  "Moda",
  "Mercado",
  "Floricultura",
  "Confeitaria",
  "Pet shop",
  "Farmácia",
  "Livraria",
  "Brinquedos",
];

export default function DirectionAndDuration() {
  return (
    <Stack gap="sm" className="w-full">
      {/* Duas faixas em sentidos opostos, a de baixo mais lenta. */}
      <Marquee duration={30} gap={0.75} aria-label="Segmentos atendidos">
        {categories.map((category) => (
          <Chip key={category} variant="outlined">
            {category}
          </Chip>
        ))}
      </Marquee>
      <Marquee duration={45} gap={0.75} direction="right" aria-hidden>
        {[...categories].reverse().map((category) => (
          <Chip key={category} variant="tonal">
            {category}
          </Chip>
        ))}
      </Marquee>
    </Stack>
  );
}
`,f=o(),p=i.map(e=>(0,f.jsx)(a,{...e},e.name));function m(e){return(0,f.jsx)(`div`,{className:`w-full max-w-xl`,children:(0,f.jsx)(t,{...e,children:p})})}var h=r({name:`Marquee`,slug:`marquee`,category:`apresentacao`,summary:`Faixa que anda sozinha, em laço: logos de clientes, selos, depoimentos curtos. Para no hover e no foco, e não anda no movimento reduzido.`,thumbnail:(0,f.jsx)(`div`,{className:`w-96`,children:(0,f.jsx)(t,{duration:30,children:p.slice(0,4)})}),thumbnailScale:.6,usage:{component:m,children:`{brands.map((brand) => (
  <Brand key={brand.name} {...brand} />
))}`,controls:[{prop:`direction`,kind:`segment`,options:[`left`,`right`]},{prop:`pauseOnHover`,kind:`switch`,initial:!0},{prop:`fade`,kind:`switch`,initial:!0}]},api:[`Marquee`],anatomy:{parts:e,labels:{root:`Raiz (a janela da faixa)`,track:`Faixa que anda (duas cópias)`,item:`Item`},render:e=>(0,f.jsx)(`div`,{className:`w-96 max-w-full`,children:(0,f.jsx)(t,{classNames:e,children:p.slice(0,4)})})},guide:{props:[{title:`Faixa de marcas`,text:"Os filhos são os itens; a peça os desenha duas vezes para o laço não ter emenda. A faixa ocupa a largura do contêiner, e as pontas esmaecem (`fade`) para os itens entrarem e saírem aos poucos.",example:n(`marquee-faixa-de-marcas`,{"faixa-de-marcas.tsx":c,"marcas.tsx":l},`wide`)},{title:`Sentido, tempo e espaço`,text:'`direction` é `"left"`, `"right"` (padrão `"left"`). `duration` é o tempo de uma volta completa, em segundos (padrão `40`): mais itens pedem mais tempo para a mesma velocidade. `gap` é o espaço entre os itens, em rem (padrão `3`).',example:n(`marquee-sentido-e-tempo`,{"sentido-e-tempo.tsx":d},`wide`)},{title:`Sem esmaecer e sem parar`,text:"Por padrão a faixa para com o mouse ou o foco em cima (`pauseOnHover`, padrão `true`). Numa barra de avisos de ponta a ponta, sem nada clicável, `fade={false}` e `pauseOnHover={false}` deixam a faixa cheia e contínua.",example:n(`marquee-sem-esmaecer`,{"sem-esmaecer.tsx":u},`wide`)}],examples:[{title:`Depoimentos curtos`,text:"Qualquer peça cabe como item: aqui, `Testimonial` com largura fixa. Cartões com texto pedem uma volta lenta, e o mouse em cima para a faixa para dar tempo de ler.",example:n(`marquee-depoimentos`,{"depoimentos.tsx":s},`wide`)}]},a11y:{notes:["A segunda cópia da lista é só desenho: fica fora do leitor de tela e do Tab (`aria-hidden` e `inert`). Cada item é lido uma vez.","No movimento reduzido (`prefers-reduced-motion`) a faixa não anda: vira uma fileira que rola com o dedo ou o teclado, sem a cópia e sem o esmaecimento.","Com `pauseOnHover`, a faixa para enquanto o mouse está em cima ou o foco está dentro dela. Sem ele não há como parar: não ponha ali texto que precise ser lido.","Os itens são uma lista (`ul`); dê nome à faixa com `aria-label` quando ela não tiver um título visível por perto."]},related:[`Testimonial`,`Section`,`ScrollRow`],whenToUse:`Use como enfeite que dá prova social ou ritmo: a faixa de marcas de clientes, selos, depoimentos curtos.

- Nada que a pessoa precise ler ou clicar com pressa vai aqui: o conteúdo passa.
- Para uma fileira que a pessoa rola no ritmo dela (produtos, cartões), use a **ScrollRow**.
- Uma faixa por tela: duas andando ao mesmo tempo disputam a atenção.`});export{h as default};