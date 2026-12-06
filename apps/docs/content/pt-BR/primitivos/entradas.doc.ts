import { exampleRef } from "../../../app/doc/define";
import { definePrimitiveFamily } from "../../../app/doc/primitive-family";
import aviso from "../../../examples/entradas/aviso.example.tsx?raw";
import busca from "../../../examples/entradas/busca.example.tsx?raw";
import campo from "../../../examples/entradas/campo.example.tsx?raw";
import desconto from "../../../examples/entradas/desconto.example.tsx?raw";
import entrega from "../../../examples/entradas/entrega.example.tsx?raw";
import input from "../../../examples/entradas/input.example.tsx?raw";
import notaPorEmail from "../../../examples/entradas/nota-por-email.example.tsx?raw";
import observacoes from "../../../examples/entradas/observacoes.example.tsx?raw";
import pagamento from "../../../examples/entradas/pagamento.example.tsx?raw";
import produto from "../../../examples/entradas/produto.example.tsx?raw";
import rotulo from "../../../examples/entradas/rotulo.example.tsx?raw";
import selecao from "../../../examples/entradas/selecao.example.tsx?raw";

export default definePrimitiveFamily({
  name: "Entradas",
  slug: "entradas",
  summary:
    "Os controles crus de entrada, sobre o Base UI, para montar um campo fora do padrão. No formulário do dia a dia, use os [campos do kit](/componentes#formulario), que já trazem rótulo, erro e validação.",
  sections: [
    {
      title: "Field",
      text: "Junta rótulo, controle e descrição num campo, com o espaçamento e o estado de erro do kit.",
      api: ["Field", "FieldLabel", "FieldDescription"],
      example: exampleRef("entradas-campo", { "campo.tsx": campo }),
    },
    {
      title: "Label",
      text: "O rótulo solto de um controle. Com `htmlFor` apontando para o `id`, clicar no texto foca o campo.",
      api: ["Label"],
      example: exampleRef("entradas-rotulo", { "rotulo.tsx": rotulo }),
    },
    {
      title: "Input",
      text: "A caixa de texto de uma linha. Ligue o rótulo pelo `id` (`Label` com `htmlFor`).",
      api: ["Input"],
      example: exampleRef("entradas-input", { "input.tsx": input }),
    },
    {
      title: "InputGroup",
      text: "Uma caixa com peças dentro: ícone, prefixo, botão. O `InputGroupAddon` fica no início ou no fim.",
      api: ["InputGroup", "InputGroupAddon"],
      example: exampleRef("entradas-busca", { "busca.tsx": busca }),
    },
    {
      title: "Textarea",
      text: "Texto de várias linhas, que cresce com o conteúdo.",
      api: ["Textarea"],
      example: exampleRef("entradas-observacoes", { "observacoes.tsx": observacoes }),
    },
    {
      title: "Checkbox",
      text: "Liga ou desliga uma opção. Dentro do `Label`, o texto inteiro vira área de clique.",
      api: ["Checkbox"],
      example: exampleRef("entradas-nota-por-email", { "nota-por-email.tsx": notaPorEmail }),
    },
    {
      title: "RadioGroup",
      text: "Uma escolha entre poucas opções à vista; as setas andam entre elas.",
      api: ["RadioGroup", "RadioGroupItem"],
      example: exampleRef("entradas-pagamento", { "pagamento.tsx": pagamento }),
    },
    {
      title: "Switch",
      text: "Liga ou desliga algo que vale na hora, sem botão de salvar.",
      api: ["Switch"],
      example: exampleRef("entradas-aviso", { "aviso.tsx": aviso }),
    },
    {
      title: "Select",
      text: "Uma escolha numa lista fechada. Passe as opções em `items` para o `SelectValue` mostrar o rótulo.",
      api: ["SelectTrigger"],
      example: exampleRef("entradas-selecao", { "selecao.tsx": selecao }),
    },
    {
      title: "Combobox",
      text: "Uma escolha numa lista longa, com busca ao digitar. A lista recebe `items` e desenha cada um por função.",
      api: ["ComboboxInput", "ComboboxItem"],
      example: exampleRef("entradas-produto", { "produto.tsx": produto }),
    },
    {
      title: "Slider",
      text: 'Um valor numa faixa. `showValue="always"` mostra o número acima do marcador.',
      api: ["Slider"],
      example: exampleRef("entradas-desconto", { "desconto.tsx": desconto }),
    },
    {
      title: "Calendar",
      text: "Os dias de um mês para escolher uma data ou um período. O idioma vem do `KitProvider`; `holidays` marca os feriados.",
      api: ["Calendar"],
      example: exampleRef("entradas-entrega", { "entrega.tsx": entrega }),
    },
  ],
});
