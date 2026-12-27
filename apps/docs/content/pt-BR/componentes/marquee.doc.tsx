import { Marquee, marqueeParts, type MarqueeProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import depoimentos from "../../../examples/marquee/depoimentos.example.tsx?raw";
import { Brand, brands } from "../../../examples/marquee/marcas";
import faixaDeMarcas from "../../../examples/marquee/faixa-de-marcas.example.tsx?raw";
import marcasFonte from "../../../examples/marquee/marcas.tsx?raw";
import semEsmaecer from "../../../examples/marquee/sem-esmaecer.example.tsx?raw";
import sentidoETempo from "../../../examples/marquee/sentido-e-tempo.example.tsx?raw";

const items = brands.map((brand) => <Brand key={brand.name} {...brand} />);

// O Uso desenha a faixa de marcas na largura do quadro.
function FaixaDoUso(props: Omit<MarqueeProps, "children">) {
  return (
    <div className="w-full max-w-xl">
      <Marquee {...props}>{items}</Marquee>
    </div>
  );
}

export default defineComponentDoc({
  name: "Marquee",
  slug: "marquee",
  category: "apresentacao",
  summary:
    "Faixa que anda sozinha, em laço: logos de clientes, selos, depoimentos curtos. Para no hover e no foco, e não anda no movimento reduzido.",
  thumbnail: (
    <div className="w-96">
      <Marquee duration={30}>{items.slice(0, 4)}</Marquee>
    </div>
  ),
  thumbnailScale: 0.6,
  usage: {
    component: FaixaDoUso,
    children: "{brands.map((brand) => (\n  <Brand key={brand.name} {...brand} />\n))}",
    controls: [
      { prop: "direction", kind: "segment", options: ["left", "right"] },
      { prop: "pauseOnHover", kind: "switch", initial: true },
      { prop: "fade", kind: "switch", initial: true },
    ],
  },
  api: ["Marquee"],
  anatomy: {
    parts: marqueeParts,
    labels: {
      root: "Raiz (a janela da faixa)",
      track: "Faixa que anda (duas cópias)",
      item: "Item",
    },
    render: (classNames) => (
      <div className="w-96 max-w-full">
        <Marquee classNames={classNames}>{items.slice(0, 4)}</Marquee>
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Faixa de marcas",
        text: "Os filhos são os itens; a peça os desenha duas vezes para o laço não ter emenda. A faixa ocupa a largura do contêiner, e as pontas esmaecem (`fade`) para os itens entrarem e saírem aos poucos.",
        example: exampleRef(
          "marquee-faixa-de-marcas",
          { "faixa-de-marcas.tsx": faixaDeMarcas, "marcas.tsx": marcasFonte },
          "wide",
        ),
      },
      {
        title: "Sentido, tempo e espaço",
        text: '`direction` é <ApiValues of="Marquee.direction" /> (padrão <ApiDefault of="Marquee.direction" />). `duration` é o tempo de uma volta completa, em segundos (padrão <ApiDefault of="Marquee.duration" />): mais itens pedem mais tempo para a mesma velocidade. `gap` é o espaço entre os itens, em rem (padrão <ApiDefault of="Marquee.gap" />).',
        example: exampleRef(
          "marquee-sentido-e-tempo",
          { "sentido-e-tempo.tsx": sentidoETempo },
          "wide",
        ),
      },
      {
        title: "Sem esmaecer e sem parar",
        text: 'Por padrão a faixa para com o mouse ou o foco em cima (`pauseOnHover`, padrão <ApiDefault of="Marquee.pauseOnHover" />). Numa barra de avisos de ponta a ponta, sem nada clicável, `fade={false}` e `pauseOnHover={false}` deixam a faixa cheia e contínua.',
        example: exampleRef("marquee-sem-esmaecer", { "sem-esmaecer.tsx": semEsmaecer }, "wide"),
      },
    ],
    examples: [
      {
        title: "Depoimentos curtos",
        text: "Qualquer peça cabe como item: aqui, `Testimonial` com largura fixa. Cartões com texto pedem uma volta lenta, e o mouse em cima para a faixa para dar tempo de ler.",
        example: exampleRef("marquee-depoimentos", { "depoimentos.tsx": depoimentos }, "wide"),
      },
    ],
  },
  a11y: {
    notes: [
      "A segunda cópia da lista é só desenho: fica fora do leitor de tela e do Tab (`aria-hidden` e `inert`). Cada item é lido uma vez.",
      "No movimento reduzido (`prefers-reduced-motion`) a faixa não anda: vira uma fileira que rola com o dedo ou o teclado, sem a cópia e sem o esmaecimento.",
      "Com `pauseOnHover`, a faixa para enquanto o mouse está em cima ou o foco está dentro dela. Sem ele não há como parar: não ponha ali texto que precise ser lido.",
      "Os itens são uma lista (`ul`); dê nome à faixa com `aria-label` quando ela não tiver um título visível por perto.",
    ],
  },
  related: ["Testimonial", "Section", "ScrollRow"],
  whenToUse:
    "Use como enfeite que dá prova social ou ritmo: a faixa de marcas de clientes, selos, depoimentos curtos.\n\n- Nada que a pessoa precise ler ou clicar com pressa vai aqui: o conteúdo passa.\n- Para uma fileira que a pessoa rola no ritmo dela (produtos, cartões), use a **ScrollRow**.\n- Uma faixa por tela: duas andando ao mesmo tempo disputam a atenção.",
});
