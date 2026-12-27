import { StatusDot, statusDotParts } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import equipe from "../../../examples/status-dot/equipe.ts?raw";
import equipeDeVendas from "../../../examples/status-dot/equipe-de-vendas.example.tsx?raw";
import pulso from "../../../examples/status-dot/pulso.example.tsx?raw";
import tons from "../../../examples/status-dot/tons.example.tsx?raw";

export default defineComponentDoc({
  name: "StatusDot",
  slug: "status-dot",
  category: "dados",
  summary:
    "Um ponto colorido com o estado de algo e o texto que o diz: online, ao vivo, sincronizando.",
  thumbnail: (
    <div className="flex w-56 flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <StatusDot label="Online" />
      <StatusDot label="Sincronizando estoque" color="progress" />
      <StatusDot label="Offline" color="neutral" />
    </div>
  ),
  usage: {
    component: StatusDot,
    codeProps: { label: '"Online"' },
    controls: [
      {
        prop: "color",
        kind: "color",
        options: ["success", "warning", "danger", "progress", "neutral"],
        initial: "success",
      },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"] },
      { prop: "pulse", kind: "switch" },
      { prop: "hideLabel", kind: "switch" },
    ],
  },
  api: ["StatusDot"],
  anatomy: {
    parts: statusDotParts,
    labels: { dot: "Ponto", label: "Rótulo" },
    render: (classNames) => <StatusDot label="Online" classNames={classNames} />,
  },
  guide: {
    props: [
      {
        title: "Tons",
        text: '`color` é um tom do kit ou uma cor CSS (padrão <ApiDefault of="StatusDot.color" />). O texto ao lado diz o estado: a cor reforça, nunca diz sozinha.',
        example: exampleRef("status-dot-tons", { "tons.tsx": tons }),
      },
      {
        title: "Pulso",
        text: "`pulse` solta uma onda do ponto, em laço: use só para o que acontece agora (ao vivo, sincronizando, gravando). Mais de um ou dois pulsos na tela disputam a atenção. No movimento reduzido, o ponto fica parado.",
        example: exampleRef("status-dot-pulso", { "pulso.tsx": pulso }),
      },
    ],
    examples: [
      {
        title: "Equipe de vendas",
        text: "No canto do `Avatar` (pelo `badge`), o ponto vai com `hideLabel`: o rótulo fica para o leitor de tela. Na ponta da linha, o mesmo estado por extenso.",
        example: exampleRef("status-dot-equipe-de-vendas", {
          "equipe-de-vendas.tsx": equipeDeVendas,
          "equipe.ts": equipe,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      "O `label` é obrigatório: é ele que o leitor de tela lê. Com `hideLabel`, some da tela e continua no texto da página.",
      "O ponto é decorativo (`aria-hidden`): a cor nunca é o único sinal do estado.",
      "A troca de estado não é anunciada sozinha: para avisar a pessoa de uma mudança, use o `toast` ou o `useAnnounce`.",
    ],
  },
  related: ["Chip", "Avatar", "Progress"],
  whenToUse:
    "Use para um estado curto ao lado de um nome ou numa linha densa: presença, conexão, ao vivo, sincronização.\n\n- Para o estado com mais peso, ou com ação, use o **Chip**.\n- Para o andamento de uma tarefa, use o **Progress**.\n- Para a situação de uma linha de tabela, a coluna `status` da **DataTable** já desenha o selo.",
});
