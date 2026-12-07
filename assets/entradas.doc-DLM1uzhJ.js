import{r as e}from"./define-BPsh7KBR.js";import{t}from"./primitive-family-DSvpAPrf.js";var n=t({name:`Entradas`,slug:`entradas`,summary:`Os controles crus de entrada, sobre o Base UI, para montar um campo fora do padrão. No formulário do dia a dia, use os [campos do kit](/componentes#formulario), que já trazem rótulo, erro e validação.`,sections:[{title:`Field`,text:`Junta rótulo, controle e descrição num campo, com o espaçamento e o estado de erro do kit.`,api:[`Field`,`FieldLabel`,`FieldDescription`],example:e(`entradas-campo`,{"campo.tsx":`import { Field, FieldDescription, FieldLabel, Input } from "@geminexus/reactify/primitives";

export default function CodigoDoProduto() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="codigo-do-produto">Código do produto</FieldLabel>
      <Input id="codigo-do-produto" placeholder="PRD-0042" />
      <FieldDescription>Aparece na etiqueta da caixa.</FieldDescription>
    </Field>
  );
}
`})},{title:`Label`,text:"O rótulo solto de um controle. Com `htmlFor` apontando para o `id`, clicar no texto foca o campo.",api:[`Label`],example:e(`entradas-rotulo`,{"rotulo.tsx":`import { Input, Label } from "@geminexus/reactify/primitives";

export default function InvoiceEmail() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="email-da-fatura">E-mail para a fatura</Label>
      <Input id="email-da-fatura" type="email" placeholder="financeiro@exemplo.com" />
    </div>
  );
}
`})},{title:`Input`,text:"A caixa de texto de uma linha. Ligue o rótulo pelo `id` (`Label` com `htmlFor`).",api:[`Input`],example:e(`entradas-input`,{"input.tsx":`import { Input, Label } from "@geminexus/reactify/primitives";

export default function CouponCode() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Label htmlFor="codigo-do-cupom">Código do cupom</Label>
      <Input
        id="codigo-do-cupom"
        autoComplete="off"
        spellCheck={false}
        placeholder="FRETEGRATIS"
        className="uppercase"
      />
    </div>
  );
}
`})},{title:`InputGroup`,text:"Uma caixa com peças dentro: ícone, prefixo, botão. O `InputGroupAddon` fica no início ou no fim.",api:[`InputGroup`,`InputGroupAddon`],example:e(`entradas-busca`,{"busca.tsx":`import { InputGroup, InputGroupAddon, InputGroupInput } from "@geminexus/reactify/primitives";
import { SearchIcon } from "lucide-react";

export default function BuscarPedidos() {
  return (
    <InputGroup className="w-full max-w-xs">
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput aria-label="Buscar pedidos" placeholder="Buscar pedidos" />
    </InputGroup>
  );
}
`})},{title:`Textarea`,text:`Texto de várias linhas, que cresce com o conteúdo.`,api:[`Textarea`],example:e(`entradas-observacoes`,{"observacoes.tsx":`import { Label, Textarea } from "@geminexus/reactify/primitives";

export default function ObservacoesDaEntrega() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="observacoes">Observações da entrega</Label>
      <Textarea id="observacoes" placeholder="Portão azul; tocar o interfone 12." />
    </div>
  );
}
`})},{title:`Checkbox`,text:"Liga ou desliga uma opção. Dentro do `Label`, o texto inteiro vira área de clique.",api:[`Checkbox`],example:e(`entradas-nota-por-email`,{"nota-por-email.tsx":`import { Checkbox, Label } from "@geminexus/reactify/primitives";

export default function NotaPorEmail() {
  return (
    <Label className="flex items-center gap-2">
      <Checkbox defaultChecked />
      Enviar a nota fiscal por e-mail
    </Label>
  );
}
`})},{title:`RadioGroup`,text:`Uma escolha entre poucas opções à vista; as setas andam entre elas.`,api:[`RadioGroup`,`RadioGroupItem`],example:e(`entradas-pagamento`,{"pagamento.tsx":`import { Label, RadioGroup, RadioGroupItem } from "@geminexus/reactify/primitives";

const formas = [
  { value: "pix", label: "Pix" },
  { value: "cartao", label: "Cartão de crédito" },
  { value: "boleto", label: "Boleto" },
];

export default function FormaDePagamento() {
  return (
    <RadioGroup defaultValue="pix" aria-label="Forma de pagamento">
      {formas.map((forma) => (
        <Label key={forma.value} className="flex items-center gap-2">
          <RadioGroupItem value={forma.value} />
          {forma.label}
        </Label>
      ))}
    </RadioGroup>
  );
}
`})},{title:`Switch`,text:`Liga ou desliga algo que vale na hora, sem botão de salvar.`,api:[`Switch`],example:e(`entradas-aviso`,{"aviso.tsx":`import { Label, Switch } from "@geminexus/reactify/primitives";

export default function AvisoDeSaida() {
  return (
    <Label className="flex items-center gap-2">
      <Switch defaultChecked />
      Avisar o cliente quando o pedido sair
    </Label>
  );
}
`})},{title:`Select`,text:"Uma escolha numa lista fechada. Passe as opções em `items` para o `SelectValue` mostrar o rótulo.",api:[`SelectTrigger`],example:e(`entradas-selecao`,{"selecao.tsx":`import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@geminexus/reactify/primitives";

const depositos = [
  { value: "centro", label: "Depósito Centro" },
  { value: "contagem", label: "Depósito Contagem" },
  { value: "betim", label: "Depósito Betim" },
];

export default function DepositoDeSaida() {
  return (
    <Select items={depositos} defaultValue="centro">
      <SelectTrigger aria-label="Depósito de saída" className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {depositos.map((deposito) => (
          <SelectItem key={deposito.value} value={deposito.value}>
            {deposito.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
`})},{title:`Combobox`,text:"Uma escolha numa lista longa, com busca ao digitar. A lista recebe `items` e desenha cada um por função.",api:[`ComboboxInput`,`ComboboxItem`],example:e(`entradas-produto`,{"produto.tsx":`import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@geminexus/reactify/primitives";

const products = [
  "Caderno universitário",
  "Caneta esferográfica azul",
  "Papel A4 (500 folhas)",
  "Grampeador de mesa",
  "Pasta com elástico",
  "Marca-texto amarelo",
];

export default function ProductSearch() {
  return (
    <Combobox items={products}>
      <ComboboxInput
        aria-label="Produto"
        placeholder="Buscar produto"
        className="w-full max-w-xs"
      />
      <ComboboxContent>
        <ComboboxEmpty>Nenhum produto encontrado.</ComboboxEmpty>
        <ComboboxList>
          {(product: string) => (
            <ComboboxItem key={product} value={product}>
              {product}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
`})},{title:`Slider`,text:'Um valor numa faixa. `showValue="always"` mostra o número acima do marcador.',api:[`Slider`],example:e(`entradas-desconto`,{"desconto.tsx":`import { Slider } from "@geminexus/reactify/primitives";

export default function DescontoDoPedido() {
  return (
    <Slider
      aria-label="Desconto do pedido, em %"
      defaultValue={[10]}
      max={30}
      showValue="always"
      className="w-full max-w-xs"
    />
  );
}
`})},{title:`Calendar`,text:"Os dias de um mês para escolher uma data ou um período. O idioma vem do `KitProvider`; `holidays` marca os feriados.",api:[`Calendar`],example:e(`entradas-entrega`,{"entrega.tsx":`import { Calendar } from "@geminexus/reactify/primitives";
import { useState } from "react";

export default function DeliveryDay() {
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 11, 15));
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      defaultMonth={new Date(2026, 11, 1)}
      disabled={{ dayOfWeek: [0] }}
      holidays={[{ date: new Date(2026, 11, 25), name: "Natal" }]}
      className="rounded-lg border border-border"
    />
  );
}
`})}]});export{n as default};