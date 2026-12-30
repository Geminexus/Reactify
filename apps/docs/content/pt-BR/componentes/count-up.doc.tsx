import { CountUp, countUpParts, type CountUpProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import formatos from "../../../examples/count-up/formatos.example.tsx?raw";
import provaSocial from "../../../examples/count-up/prova-social.example.tsx?raw";
import valorQueMuda from "../../../examples/count-up/valor-que-muda.example.tsx?raw";

// O Uso mostra o número com o destaque que o elemento em volta dá.
function PedidosEntregues(props: Omit<CountUpProps, "value">) {
  return (
    <span className="text-display font-semibold text-foreground">
      <CountUp {...props} value={12480} />
    </span>
  );
}

export default defineComponentDoc({
  name: "CountUp",
  slug: "count-up",
  category: "dados",
  summary:
    "O número que conta até o valor quando entra na tela: pedidos entregues, lojas atendidas, a prova social de uma página de apresentação.",
  thumbnail: (
    <div className="flex flex-col items-center gap-1">
      <span className="text-display font-semibold text-foreground">
        <CountUp value={12480} animate={false} suffix="+" />
      </span>
      <span className="text-meta text-muted-foreground">pedidos entregues</span>
    </div>
  ),
  usage: {
    component: PedidosEntregues,
    codeProps: { value: "12480" },
    controls: [
      {
        prop: "format",
        kind: "segment",
        options: ["integer", "compact", "currency"],
        initial: "integer",
      },
      { prop: "animate", kind: "switch", initial: true },
    ],
  },
  api: ["CountUp"],
  anatomy: {
    parts: countUpParts,
    labels: { value: "Número", prefix: "Prefixo", suffix: "Sufixo" },
    render: (classNames) => (
      <span className="text-display font-semibold text-foreground">
        <CountUp
          value={12480}
          animate={false}
          prefix="+"
          suffix=" pedidos"
          classNames={classNames}
        />
      </span>
    ),
  },
  guide: {
    props: [
      {
        title: "Números de uma página de apresentação",
        text: "O caso comum é uma linha: `value`. O número parte do `from` (padrão 0) e conta até o valor na primeira vez que entra na tela. É texto em linha: herda a fonte, o tamanho e a cor de onde está, então o destaque vem do elemento em volta. `duration` é o tempo da contagem em milissegundos (padrão 400; um número grande de vitrine pede mais).",
        example: exampleRef("count-up-prova-social", { "prova-social.tsx": provaSocial }, "wide"),
      },
      {
        title: "Formato, prefixo e sufixo",
        text: '`format` é <ApiValues of="CountUp.format" />, no `locale` e na `currency` do `KitProvider` (`currency` troca a moeda de uma instância). O `percent` recebe a fração (0,875 vira 87,5%). `prefix` e `suffix` vão colados ao número e aceitam nó.',
        example: exampleRef("count-up-formatos", { "formatos.tsx": formatos }),
      },
      {
        title: "Valor que muda",
        text: "Quando o `value` muda, o número conta de onde estava até o novo. Com `from` igual ao valor inicial, ele já aparece pronto e só as mudanças contam: o total de um painel que se atualiza.",
        example: exampleRef("count-up-valor-que-muda", { "valor-que-muda.tsx": valorQueMuda }),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      "O leitor de tela lê só o valor final, desde o primeiro desenho; o número que corre fica fora da leitura.",
      "No movimento reduzido do sistema o valor aparece pronto, sem contar. `animate={false}` faz o mesmo sempre.",
      "A largura é a do valor final desde o início, e os dígitos têm largura fixa (`tabular-nums`): nada em volta se mexe durante a contagem.",
      "Sem JavaScript, o número à vista fica no `from`. Onde o valor é o conteúdo principal da página, use `animate={false}` ou `from` igual ao valor.",
      "Diga o que o número conta num texto ao lado (“pedidos entregues”): o número sozinho não informa.",
    ],
  },
  agent: {
    extras: [
      {
        name: "useCountUp",
        text: "O número que conta até o valor, sem a peça: `useCountUp(valor, { duration?, from?, enabled?, paused? })` devolve o número de cada passo, desacelerando no fim. Sem `from`, o primeiro valor já aparece pronto e só as mudanças contam; `paused` segura no `from` (para começar quando entra na tela, com `useInView`). No movimento reduzido e no servidor, devolve o valor direto. Mostre o valor final ao leitor de tela e o número animado com `aria-hidden`.",
        usage:
          'const shown = useCountUp(total);\n<span aria-hidden>{formatNumber("integer", shown)}</span>',
      },
    ],
  },
  related: ["Metric", "Countdown", "Feature", "Section"],
  whenToUse:
    "Use para o número de destaque de uma página de apresentação ou de um resumo: prova social, resultado de uma campanha, um total que acabou de mudar.\n\n- Para o indicador de um painel, com rótulo, variação e gráfico, use a **Metric** (que conta com `animate`).\n- Para uma tabela ou uma lista de valores, mostre o número pronto com `formatNumber` do `useFormat()`: muitos números correndo juntos cansam.",
});
