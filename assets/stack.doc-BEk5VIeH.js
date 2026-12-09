import{t as e}from"./stack-CRV_PLuG.js";import{r as t,t as n}from"./define-144l1Jj-.js";import{bn as r}from"./base-ui-D1DvZW_E.js";var i=`import { Button, Chip, Stack } from "@geminexus/reactify";
import { useState } from "react";

const todos = [
  "Situação: em separação",
  "Cidade: Goiânia",
  "Cidade: Anápolis",
  "Entrega: expressa",
  "Valor acima de R$ 500,00",
  "Cliente desde 2020",
];

export default function FiltrosAtivos() {
  const [filtros, setFiltros] = useState(todos);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {/* Fileira que quebra: 8px entre os filtros e 4px entre as linhas. */}
      <Stack direction="horizontal" gap={{ x: "sm", y: "xs" }} align="center">
        {filtros.map((filtro) => (
          <Chip key={filtro} variant="tonal" density="compact">
            {filtro}
          </Chip>
        ))}
        {filtros.length === 0 && (
          <span className="text-meta text-muted-foreground">Nenhum filtro: todos os pedidos.</span>
        )}
      </Stack>
      <Stack direction="horizontal" gap="sm">
        <Button
          size="sm"
          disabled={filtros.length === 0 ? "Não há filtro para tirar." : false}
          onClick={() => setFiltros((atuais) => atuais.slice(0, -1))}
        >
          Tirar o último
        </Button>
        <Button size="sm" variant="text" onClick={() => setFiltros(todos)}>
          Restaurar
        </Button>
      </Stack>
    </div>
  );
}
`,a=`import { Button, Card, Stack, toast, useFormat } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";

const fatura = { numero: "FT-2026-0331", subtotal: 1200, frete: 39.9, desconto: 60 };

export default function RodapeDaFatura() {
  const { formatNumber } = useFormat();
  const total = fatura.subtotal + fatura.frete - fatura.desconto;
  return (
    <Card title={\`Fatura \${fatura.numero}\`} subtitle="Mercado Bom Preço" className="w-full">
      {/* Pilha abaixo de 768px (\`md\`); dele para cima, totais à esquerda e ações à direita. */}
      <Stack
        direction={{ base: "vertical", md: "horizontal" }}
        justify="between"
        align={{ base: "stretch", md: "end" }}
        gap="lg"
      >
        <Stack gap="xs">
          <span className="text-meta text-muted-foreground tabular-nums">
            Subtotal {formatNumber("currency", fatura.subtotal)} · frete{" "}
            {formatNumber("currency", fatura.frete)} · desconto{" "}
            {formatNumber("currency", fatura.desconto)}
          </span>
          <span className="text-title font-semibold tabular-nums">
            {formatNumber("currency", total)}
          </span>
        </Stack>
        <Stack direction="horizontal" gap="sm">
          <Button prependIcon={<DownloadIcon aria-hidden />}>Baixar PDF</Button>
          <Button
            variant="flat"
            color="primary"
            prependIcon={<SendIcon aria-hidden />}
            onClick={() => toast.success(\`Fatura \${fatura.numero} enviada ao cliente\`)}
          >
            Enviar ao cliente
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}
`,o=`import { Button, Stack } from "@geminexus/reactify";
import { CalendarPlusIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

export default function SemEntregas() {
  const [agendada, setAgendada] = useState(false);
  return (
    // \`align\` e \`justify\` em \`center\` centram nos dois eixos.
    <Stack
      align="center"
      justify="center"
      gap="sm"
      className="min-h-64 w-full rounded-lg border border-dashed border-border p-6 text-center"
    >
      <TruckIcon aria-hidden className="size-8 text-muted-foreground" />
      <p className="m-0 font-semibold">
        {agendada ? "Entrega agendada para amanhã, 9h" : "Nenhuma entrega agendada"}
      </p>
      <p className="m-0 max-w-sm text-body text-muted-foreground">
        As entregas do dia aparecem aqui, na ordem da rota.
      </p>
      <Button
        prependIcon={<CalendarPlusIcon aria-hidden />}
        disabled={agendada ? "Já há uma entrega agendada para amanhã." : false}
        onClick={() => setAgendada(true)}
      >
        Agendar entrega
      </Button>
    </Stack>
  );
}
`,s=`import { CheckboxField, Stack } from "@geminexus/reactify";
import { useId } from "react";

const tarefas = [
  "Separar o pedido 4F2A9C",
  "Emitir a fatura FT-2026-0331",
  "Conferir o estoque de café de 500 g",
  "Ligar para a Padaria Estrela sobre a entrega atrasada",
];

export default function Tarefas() {
  const tituloId = useId();
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <h2 id={tituloId} className="m-0 text-title font-semibold">
        Tarefas de hoje
      </h2>
      {/* \`render\` troca a tag: a pilha vira a lista. O \`role\` devolve o anúncio
          de lista que o \`list-none\` tira no Safari com o VoiceOver. */}
      <Stack render={<ul />} role="list" aria-labelledby={tituloId} gap="xs" className="m-0 p-0">
        {tarefas.map((tarefa, indice) => (
          <li key={tarefa} className="list-none rounded-md border border-border px-3 py-2">
            <CheckboxField label={tarefa} defaultValue={indice === 0} />
          </li>
        ))}
      </Stack>
    </div>
  );
}
`,c=r(),l=[{titulo:`Separação`,detalhe:`6 itens`},{titulo:`Conferência`,detalhe:`Ana Souza`},{titulo:`Despacho`,detalhe:`rota 3, 14h`}];function u(t){return(0,c.jsx)(e,{...t,className:`w-full max-w-xl`,children:l.map(e=>(0,c.jsxs)(`div`,{className:`flex flex-col rounded-md border border-border bg-card px-3 py-2 text-ui`,children:[(0,c.jsx)(`span`,{className:`font-semibold`,children:e.titulo}),(0,c.jsx)(`span`,{className:`text-muted-foreground`,children:e.detalhe})]},e.titulo))})}var d=n({name:`Stack`,slug:`stack`,category:`casca`,summary:`Pilha ou fileira com o espaço da escala do kit; a direção, o espaço e o alinhamento podem mudar por breakpoint.`,thumbnail:(0,c.jsx)(`div`,{className:`w-[22rem]`,children:(0,c.jsx)(u,{gap:`sm`})}),thumbnailScale:.55,usage:{component:u,children:`<Etapa />
  <Etapa />
  <Etapa />`,controls:[{prop:`direction`,kind:`segment`,options:[`vertical`,`horizontal`]},{prop:`gap`,kind:`segment`,options:[`none`,`xs`,`sm`,`md`,`lg`,`xl`]},{prop:`align`,kind:`segment`,options:[`stretch`,`start`,`center`,`end`]}]},api:[`Stack`],guide:{props:[{title:`Direção por breakpoint`,text:'`direction={{ base: "vertical", md: "horizontal" }}`: abaixo de 768px (`md`), os totais ficam sobre as ações; dele para cima, lado a lado, com `justify="between"` levando as ações para a direita. `align` também muda: estica na pilha e alinha pela base na fileira. Troque a largura do quadro para Celular.',example:t(`stack-rodape-da-fatura`,{"rodape-da-fatura.tsx":a},`wide`)},{title:`Fileira que quebra`,text:'Na fileira, o que não cabe desce para a linha de baixo (`wrap`, padrão). `gap={{ x: "sm", y: "xs" }}` dá um espaço por eixo: 8px entre os filtros e 4px entre as linhas.',example:t(`stack-filtros-ativos`,{"filtros-ativos.tsx":i})},{title:`Centrar`,text:"`align` e `justify` em `center` centram nos dois eixos: o vazio de uma lista, um aviso no meio do painel.",example:t(`stack-sem-entregas`,{"sem-entregas.tsx":o},`wide`)},{title:`Lista`,text:"`render={<ul />}` troca a tag: a pilha vira a lista e cada filho é um `li`, e o leitor de tela anuncia quantos itens há.",example:t(`stack-tarefas`,{"tarefas.tsx":s})}],examples:[]},a11y:{notes:["A `Stack` não tem papel nem foco: é só layout. A ordem de leitura e do Tab é a do código, em qualquer direção.","Para uma lista de verdade, use `render={<ul />}` e filhos `li`: o leitor de tela anuncia a lista e o número de itens."]},related:[`Row`,`SplitLayout`],whenToUse:"Use para o espaço entre blocos sem classe solta: grupos apertados (`xs`, `sm`) e separação generosa (`lg`, `xl`).\n\n- Para colunas de largura definida, prefira a **Row** com **Col**.\n- Para um conteúdo com uma lateral fixa, use o **SplitLayout**.\n- Para uma lista de registros com busca e seleção, use a **List**."});export{d as default};