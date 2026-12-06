import { exampleRef } from "../../../app/doc/define";
import { definePrimitiveFamily } from "../../../app/doc/primitive-family";
import avisoDeEnvio from "../../../examples/estado/aviso-de-envio.example.tsx?raw";
import cartaoCarregando from "../../../examples/estado/cartao-carregando.example.tsx?raw";
import frete from "../../../examples/estado/frete.example.tsx?raw";
import semFaturas from "../../../examples/estado/sem-faturas.example.tsx?raw";
import separacao from "../../../examples/estado/separacao.example.tsx?raw";

export default definePrimitiveFamily({
  name: "Estado",
  slug: "estado",
  summary:
    "As peças cruas de progresso, carga, vazio e aviso. No dia a dia, os [componentes de feedback](/componentes#feedback) já trazem tons, anúncio ao leitor de tela e movimento reduzido.",
  sections: [
    {
      title: "Progress",
      text: "Uma barra de quanto já foi feito, com rótulo e valor. O `ProgressValue` aceita uma função para escrever o texto.",
      api: ["Progress", "ProgressValue"],
      example: exampleRef("estado-separacao", { "separacao.tsx": separacao }),
    },
    {
      title: "Skeleton",
      text: "Um bloco que pulsa no lugar do conteúdo, na forma exata da peça que vai chegar.",
      api: ["Skeleton"],
      example: exampleRef("estado-cartao-carregando", {
        "cartao-carregando.tsx": cartaoCarregando,
      }),
    },
    {
      title: "Spinner",
      text: "O indicador de carga solto, com o ícone `loading` do kit e o nome acessível do idioma. Para um botão, prefira o `loading` do Button.",
      api: ["Spinner"],
      example: exampleRef("estado-frete", { "frete.tsx": frete }),
    },
    {
      title: "Empty",
      text: "O estado vazio por partes: ícone, título, descrição e uma ação.",
      api: ["Empty", "EmptyMedia"],
      example: exampleRef("estado-sem-faturas", { "sem-faturas.tsx": semFaturas }),
    },
    {
      title: "Toaster",
      text: "O host do `sonner` com as cores do tema. O `KitProvider` já o monta (prop `toaster`): monte o primitivo só com `toaster={false}`, e dispare os avisos pelo `toast` do kit.",
      api: ["Toaster"],
      example: exampleRef("estado-aviso-de-envio", { "aviso-de-envio.tsx": avisoDeEnvio }),
    },
  ],
});
