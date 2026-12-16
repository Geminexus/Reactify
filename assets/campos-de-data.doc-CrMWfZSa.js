import{t as e}from"./date-field-BVPe6gZC.js";import{r as t,t as n}from"./define-CIHRzsRu.js";import{On as r}from"./base-ui-BfAuwm1M.js";var i=`import { DateField } from "@geminexus/reactify";

// A coleta vale de amanhã até 30 dias à frente, só em dia útil.
const today = new Date();
const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
const lastDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export default function PickupSchedule() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Data da coleta"
      min={tomorrow}
      max={lastDay}
      isDateDisabled={isWeekend}
      hint="Dias úteis, nos próximos 30 dias."
    />
  );
}
`,a=`import { DateField, toast, useFormat } from "@geminexus/reactify";

export default function DeliveryDate() {
  const { formatDate } = useFormat();
  return (
    <DateField
      className="w-full max-w-xs"
      label="Data de entrega"
      defaultValue={new Date(2026, 11, 15)}
      clearable
      onChange={(date) => {
        toast.success(date ? \`Entrega para \${formatDate(date, "date")}\` : "Entrega sem data");
      }}
    />
  );
}
`,o=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  deliveryDate: z.date({ error: "Escolha uma data válida." }),
});

export default function DeliveryDateForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ deliveryDate: new Date(2026, 11, 15) }}
      fields={[{ name: "deliveryDate", type: "date", label: "Data de entrega", clearable: true }]}
      submitLabel="Agendar entrega"
      onSubmit={() => {
        toast.success("Entrega agendada");
      }}
    />
  );
}
`,s=`import { DateField } from "@geminexus/reactify";

export default function OrderDates() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <DateField
        label="Data do pedido"
        defaultValue={new Date(2026, 11, 2)}
        readonly
        hint="Registrada na abertura do pedido."
      />
      <DateField label="Data da entrega" disabled hint="Agende depois da separação do estoque." />
      <DateField
        label="Vencimento da fatura"
        defaultValue={new Date(2026, 10, 20)}
        required
        error="O vencimento não pode ser antes da data do pedido."
      />
    </div>
  );
}
`,c=`import { DateField, type DateHoliday } from "@geminexus/reactify";

const holidays: DateHoliday[] = [
  { date: new Date(2026, 11, 25), name: "Natal" },
  { date: new Date(2027, 0, 1), name: "Confraternização Universal" },
];

// O feriado ganha uma marca e o nome; para bloqueá-lo, use \`isDateDisabled\`.
export default function YearEndShipping() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Despacho do pedido"
      defaultValue={new Date(2026, 11, 23)}
      holidays={holidays}
      hint="Nos feriados, a transportadora não coleta."
    />
  );
}
`,l=`import { DateField } from "@geminexus/reactify";

export default function SalesPeriod() {
  return (
    <DateField
      className="w-full max-w-xs"
      label="Período das vendas"
      range
      defaultValue={{ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }}
      clearable
      hint="O relatório soma os pedidos faturados no período."
    />
  );
}
`,u=`import { useState } from "react";
import { DateField } from "@geminexus/reactify";

// O valor viaja como o texto \`yyyy-MM-dd\`, que a API guarda: sem passar por UTC.
export default function InvoiceDueDate() {
  const [dueDate, setDueDate] = useState<string | undefined>("2026-12-28");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <DateField
        label="Vencimento da fatura"
        valueFormat="iso"
        value={dueDate}
        onChange={setDueDate}
        clearable
      />
      <p className="m-0 text-meta text-muted-foreground">
        Vai à API como <code className="font-mono tabular-nums">{dueDate ?? "undefined"}</code>
      </p>
    </div>
  );
}
`,d=r(),f=new Date(2026,11,15);function p(t){return(0,d.jsx)(e,{...t,className:`w-64 max-w-full`,label:`Data de entrega`,defaultValue:f})}var m=n({name:`DateField`,title:`Campo de data`,slug:`campos-de-data`,category:`formulario`,summary:'Uma data ou um intervalo, digitado na máscara do `locale` ou escolhido no calendário, com limites, dias bloqueados e feriados. Serve solto ou no `FormBuilder`, pelo `type: "date"`.',thumbnail:(0,d.jsx)(e,{className:`w-64`,label:`Data de entrega`,defaultValue:f}),thumbnailScale:.75,usage:{component:p,codeProps:{label:`"Data de entrega"`,defaultValue:`new Date(2026, 11, 15)`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`filled`,`underlined`]},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`clearable`,kind:`switch`},{prop:`required`,kind:`switch`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`}]},api:[`DateField`],guide:{props:[{title:`Solto ou no formulário`,text:'O mesmo campo nos dois modos: solto, com `defaultValue` e `onChange`, que recebe o `Date` (e `undefined` ao limpar); no `FormBuilder`, uma entrada `type: "date"`, validada pelo `z.date()`. Digite a data ou abra o calendário.',example:t(`campos-de-data-entrega`,{"convencional.tsx":a,"schema.tsx":o})},{title:`Limites e dias bloqueados`,text:"`min` e `max` param a navegação do calendário; `isDateDisabled` bloqueia dias (aqui, o fim de semana). O dia fora da regra fica desabilitado no calendário e, digitado, mostra o erro.",example:t(`campos-de-data-agendamento`,{"agendamento.tsx":i})},{title:`Intervalo`,text:"Com `range`, o valor vira `{ from, to }`: o primeiro clique marca uma ponta e o segundo fecha o intervalo e o calendário. O intervalo se escolhe só no calendário.",example:t(`campos-de-data-periodo`,{"periodo.tsx":l})},{title:`Feriados`,text:"`holidays` marca o dia, com o nome no tooltip e no nome acessível. Não bloqueia: para isso, `isDateDisabled`.",example:t(`campos-de-data-feriados`,{"feriados.tsx":c})},{title:`Data em texto`,text:'Com `valueFormat="iso"`, o valor é o texto `yyyy-MM-dd`, o que a API e o `z.iso.date()` esperam, sem passar por UTC. Limpe o campo: o valor vira `undefined`.',example:t(`campos-de-data-vencimento`,{"vencimento.tsx":u})},{title:`Somente leitura, desabilitado e erro`,text:"`readonly` deixa a data à vista e focável, sem abrir o calendário. `disabled` esmaece e tira do Tab: diga o motivo na `hint`. `error` mostra a mensagem com ícone e marca o controle como inválido.",example:t(`campos-de-data-estados`,{"estados.tsx":s})}],examples:[]},a11y:{keys:[{keys:[`←`,`→`],action:`No calendário, anda um dia.`},{keys:[`↑`,`↓`],action:`No calendário, anda uma semana.`},{keys:[`Enter`],action:`Escolhe o dia em foco e fecha o calendário.`},{keys:[`Esc`],action:`Fecha o calendário sem trocar a data.`}],notes:["A data digitada segue a máscara do `locale` (dd/mm/aaaa em pt-BR); o calendário é opcional.",`O nome acessível de cada dia traz a data por extenso e, no feriado, o nome dele.`,`O rótulo, a ajuda e o erro se ligam ao controle; o erro entra na descrição acessível.`]},related:[`FormBuilder`,`TextField`,`SelectField`],whenToUse:`Use para um dia (prazo, entrega, vencimento) ou um período de dias. Para hora, use um **TextField** com máscara; para um mês ou ano soltos, um **SelectField**.`});export{m as default};