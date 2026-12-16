import{t as e}from"./currency-field-BDQXWucJ.js";import{t}from"./number-field-CadYmeGN.js";import{t as n}from"./otp-field-D_37MG-B.js";import{t as r}from"./secret-field-_Y0wTJF4.js";import{t as i}from"./textarea-field-BmoSSB3y.js";import{t as a}from"./text-field-BPp0jKBk.js";import{r as o,t as s}from"./define-CIHRzsRu.js";import{On as c}from"./base-ui-BfAuwm1M.js";var l=`import { Button, SearchField, SelectField, TextField } from "@geminexus/reactify";
import { SlidersHorizontalIcon } from "lucide-react";

const views = ["Pedidos abertos", "Entregues", "Todos"];

// Uma barra de filtros: a busca em pílula sem rótulo à vista (o nome segue
// para o leitor de tela), o seletor com o rótulo ao lado e na largura dele, e
// o botão na mesma linha. No celular, a busca ocupa a linha toda.
export default function SearchBar() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-end gap-3">
        <SearchField
          label="Buscar pedidos"
          labelPlacement="hidden"
          placeholder="Cliente, número ou produto"
          variant="tonal"
          rounded="full"
          width={{ base: "full", md: "80" }}
        />
        <SelectField
          label="Ver"
          labelPlacement="inline"
          width="auto"
          options={views}
          defaultValue="Pedidos abertos"
        />
        <Button variant="outlined" prependIcon={<SlidersHorizontalIcon aria-hidden />}>
          Filtros
        </Button>
      </div>
      {/* Atributos nativos do input: o limite corta a digitação, e o Enter do
          teclado do celular diz "Enviar". */}
      <TextField
        className="max-w-sm"
        label="Apelido da entrega"
        counter={20}
        slotProps={{ input: { maxLength: 20, enterKeyHint: "send", autoComplete: "off" } }}
      />
    </div>
  );
}
`,u=`import { OtpField, toast } from "@geminexus/reactify";

// O código que o cliente recebe por SMS confirma a entrega.
export default function DeliveryCode() {
  return (
    <OtpField
      label="Código de confirmação da entrega"
      length={6}
      hint="O cliente recebeu o código por SMS."
      onComplete={(code) => {
        toast.success(\`Entrega confirmada com o código \${code}\`);
      }}
    />
  );
}
`,d=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  code: z.string().length(6, "O código tem 6 dígitos."),
});

// \`submitOnComplete\` envia o formulário assim que a última casa é preenchida.
export default function DeliveryCodeForm() {
  return (
    <FormBuilder
      schema={schema}
      fields={[
        {
          name: "code",
          type: "otp",
          label: "Código de confirmação da entrega",
          length: 6,
          submitOnComplete: true,
          hint: "O cliente recebeu o código por SMS.",
        },
      ]}
      submitLabel="Confirmar entrega"
      onSubmit={(values) => {
        toast.success(\`Entrega confirmada com o código \${values.code}\`);
      }}
    />
  );
}
`,f=`import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// Cada campo desabilitado diz o motivo na ajuda, que segue legível.
export default function LockedInvoice() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField
        label="Razão social"
        defaultValue="Padaria Bom Pão"
        disabled
        hint="Vem do cadastro na Receita: atualize por lá."
      />
      <TextareaField
        label="Observações da fatura"
        disabled
        hint="A fatura já foi enviada ao cliente."
      />
      <SecretField
        label="Chave da API de cobrança"
        disabled
        hint="Só quem administra a conta troca a chave."
      />
      <OtpField label="Código de liberação" length={4} disabled hint="Pedido sem pendência." />
      <NumberField
        label="Parcelas"
        defaultValue={1}
        disabled
        hint="Pagamento por Pix é sempre à vista."
      />
      <CurrencyField
        label="Desconto"
        defaultValue={0}
        disabled
        hint="O cupom já aplicado não soma com outro desconto."
      />
    </div>
  );
}
`,p=`import { useState } from "react";
import { TextField } from "@geminexus/reactify";

export default function DeliveryAddress() {
  // O \`onChange\` recebe o texto, não o evento; limpo, o campo solto entrega \`""\`.
  const [complement, setComplement] = useState("Loja 3");
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="CEP" mask="cep" defaultValue="30140071" autoComplete="postal-code" />
      <TextField label="Número" defaultValue="1250" />
      <TextField
        label="Complemento"
        hint="Opcional."
        clearable
        value={complement}
        onChange={setComplement}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(complement)}</code>
      </p>
    </div>
  );
}
`,m=`import { FormBuilder, rules, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  zipCode: rules.cep({ message: "O CEP tem 8 dígitos." }),
  number: z.string().min(1, "Informe o número."),
  // Vazio, o texto chega ao \`onSubmit\` como \`undefined\`: o \`.optional()\` aceita.
  complement: z.string().optional(),
});

export default function DeliveryAddressForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ zipCode: "30140071", number: "1250", complement: "Loja 3" }}
      fields={[
        { name: "zipCode", type: "text", label: "CEP", mask: "cep", autoComplete: "postal-code" },
        { name: "number", type: "text", label: "Número" },
        {
          name: "complement",
          type: "text",
          label: "Complemento",
          hint: "Opcional.",
          clearable: true,
        },
      ]}
      submitLabel="Salvar endereço"
      onSubmit={(values) => {
        toast.success(
          values.complement === undefined
            ? "Endereço salvo, sem complemento"
            : \`Endereço salvo: \${values.complement}\`,
        );
      }}
    />
  );
}
`,h=`import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// O erro vem de quem valida (o schema, o servidor): o campo só o mostra.
export default function InvoiceWithErrors() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField
        label="CNPJ"
        mask="cnpj"
        defaultValue="12345678000100"
        required
        error="O CNPJ não confere: revise os dígitos."
      />
      <TextareaField
        label="Observações da fatura"
        counter={120}
        defaultValue="Pagamento em duas parcelas, com 30 e 60 dias, boleto enviado para o financeiro e cópia para o setor de compras da loja do centro."
        error="Use até 120 caracteres."
      />
      <SecretField
        label="Senha do portal do cliente"
        defaultValue="1234"
        revealable
        error={["Use pelo menos 8 caracteres.", "Misture letras e números."]}
      />
      <OtpField
        label="Código de liberação"
        length={4}
        defaultValue="7311"
        error="Código errado. Peça um novo ao financeiro."
      />
      <NumberField label="Parcelas" defaultValue={14} max={12} error="Parcele em até 12 vezes." />
      <CurrencyField label="Valor da parcela" required error="Informe o valor da parcela." />
    </div>
  );
}
`,g=`import { useState } from "react";
import { CurrencyField } from "@geminexus/reactify";

// A moeda e o formato vêm do \`KitProvider\`; o \`onChange\` recebe o número puro.
export default function CreditLimit() {
  const [limit, setLimit] = useState<number | undefined>(15000);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <CurrencyField
        label="Limite de crédito"
        clearable
        hint="Revisado a cada 6 meses."
        value={limit}
        onChange={setLimit}
      />
      <p className="m-0 text-meta text-muted-foreground">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono tabular-nums">{JSON.stringify(limit) ?? "undefined"}</code>
      </p>
    </div>
  );
}
`,_=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  creditLimit: z
    .number({ error: "Informe o limite." })
    .max(50000, "Acima de R$ 50 mil, peça aprovação."),
});

export default function CreditLimitForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ creditLimit: 15000 }}
      fields={[
        {
          name: "creditLimit",
          type: "currency",
          label: "Limite de crédito",
          clearable: true,
          hint: "Revisado a cada 6 meses.",
        },
      ]}
      submitLabel="Salvar limite"
      onSubmit={() => {
        toast.success("Limite salvo");
      }}
    />
  );
}
`,v=`import { TextField } from "@geminexus/reactify";

export default function SupplierContact() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="CNPJ" mask="cnpj" defaultValue="12345678000190" />
      <TextField label="Telefone" mask="phone" inputType="tel" hint="Com DDD." />
      <TextField label="Site" prefix="https://" inputType="url" defaultValue="bompreco.com.br" />
      <TextField
        label="Código de rastreio"
        counter={13}
        defaultValue="BR123456789"
        hint="Como vem na etiqueta da transportadora."
      />
    </div>
  );
}
`,y=`import { useState } from "react";
import { TextareaField } from "@geminexus/reactify";

export default function DeliveryNotes() {
  // O \`onChange\` recebe o texto a cada tecla.
  const [notes, setNotes] = useState(
    "Entregar após as 14h, pela doca 2. Avisar o Sr. Ricardo na portaria.",
  );
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TextareaField
        label="Observações da entrega"
        rows={3}
        maxRows={6}
        counter={200}
        value={notes}
        onChange={setNotes}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        O <code className="font-mono">onChange</code> recebeu {notes.length} caracteres.
      </p>
    </div>
  );
}
`,b=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

export default function DeliveryNotesForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{
        notes: "Entregar após as 14h, pela doca 2. Avisar o Sr. Ricardo na portaria.",
      }}
      fields={[
        {
          name: "notes",
          type: "textarea",
          label: "Observações da entrega",
          rows: 3,
          maxRows: 6,
          counter: 200,
        },
      ]}
      submitLabel="Salvar observações"
      onSubmit={() => {
        toast.success("Observações salvas");
      }}
    />
  );
}
`,x=`import { useState } from "react";
import { NumberField } from "@geminexus/reactify";

export default function ItemQuantity() {
  // O \`onChange\` recebe o número; limpo, \`undefined\`.
  const [quantity, setQuantity] = useState<number | undefined>(6);
  const [weight, setWeight] = useState<number | undefined>(12.5);
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <NumberField
        label="Quantidade"
        min={1}
        max={48}
        suffix="cx."
        value={quantity}
        onChange={setQuantity}
      />
      <NumberField
        label="Peso bruto"
        controls="hidden"
        precision={2}
        suffix="kg"
        hint="Da etiqueta da caixa."
        clearable
        value={weight}
        onChange={setWeight}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        O <code className="font-mono">onChange</code> recebeu{" "}
        <code className="font-mono">{JSON.stringify(quantity) ?? "undefined"}</code> e{" "}
        <code className="font-mono">{JSON.stringify(weight) ?? "undefined"}</code>
      </p>
    </div>
  );
}
`,S=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  quantity: z.number({ error: "Informe a quantidade." }).int().min(1).max(48, "Até 48 caixas."),
  // Vazio, o número chega ao \`onSubmit\` como \`undefined\`.
  grossWeight: z.number().positive("O peso é maior que zero.").optional(),
});

export default function ItemQuantityForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ quantity: 6, grossWeight: 12.5 }}
      fields={[
        { name: "quantity", type: "number", label: "Quantidade", min: 1, max: 48, suffix: "cx." },
        {
          name: "grossWeight",
          type: "number",
          label: "Peso bruto",
          controls: "hidden",
          precision: 2,
          suffix: "kg",
          hint: "Da etiqueta da caixa.",
        },
      ]}
      submitLabel="Adicionar ao pedido"
      onSubmit={() => {
        toast.success("Item adicionado");
      }}
    />
  );
}
`,C=`import { useState } from "react";
import { SecretField } from "@geminexus/reactify";

export default function PortalPassword() {
  // O \`onChange\` recebe o texto; aqui só o tamanho aparece, nunca a senha.
  const [password, setPassword] = useState("");
  const ok = password.length >= 8;
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SecretField
        label="Senha do portal do cliente"
        revealable
        hint="Pelo menos 8 caracteres."
        value={password}
        onChange={setPassword}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        {password.length} de 8 caracteres{ok ? ": pronta para salvar." : "."}
      </p>
    </div>
  );
}
`,w=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  password: z.string().min(8, "Use pelo menos 8 caracteres."),
});

export default function PortalPasswordForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      validateOn="blur"
      fields={[
        {
          name: "password",
          type: "secret",
          label: "Senha do portal do cliente",
          revealable: true,
          hint: "Pelo menos 8 caracteres.",
        },
      ]}
      submitLabel="Criar acesso"
      onSubmit={() => {
        toast.success("Acesso criado");
      }}
    />
  );
}
`,T=`import {
  CurrencyField,
  NumberField,
  OtpField,
  SecretField,
  TextareaField,
  TextField,
} from "@geminexus/reactify";

// A fatura já emitida: os valores ficam à vista e focáveis, sem edição.
export default function IssuedInvoice() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <TextField label="Razão social" defaultValue="Mercado Bom Preço Ltda." readonly />
      <TextareaField
        label="Observações da fatura"
        defaultValue="Pagamento em duas parcelas, com 30 e 60 dias."
        readonly
      />
      <SecretField
        label="Chave da API de cobrança"
        defaultValue="sk_live_4821"
        revealable
        readonly
      />
      <OtpField label="Código de liberação" length={4} defaultValue="7310" readonly />
      <NumberField label="Parcelas" defaultValue={2} readonly />
      <CurrencyField label="Total da fatura" defaultValue={4832.9} readonly />
    </div>
  );
}
`,E=`import { TextField } from "@geminexus/reactify";

// As quatro molduras do mesmo campo: a borda inteira, o fundo com o fio de
// baixo, o fundo com o raio inteiro (aqui em pílula) e só o fio de baixo, que
// acende no foco.
export default function FieldVariants() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <TextField label="Cliente (outlined)" defaultValue="Mercado Bom Preço" />
      <TextField label="Cliente (filled)" variant="filled" defaultValue="Padaria Central" />
      <TextField
        label="Cliente (tonal)"
        variant="tonal"
        rounded="full"
        defaultValue="Empório Santa Luzia"
      />
      <TextField
        label="Cliente (underlined)"
        variant="underlined"
        defaultValue="Hortifruti Vila Nova"
      />
    </div>
  );
}
`,D=c(),O=`Mercado Bom Preço Ltda.`;function k(e){return(0,D.jsx)(a,{...e,className:`w-72 max-w-full`,label:`Razão social`,defaultValue:O})}var A=s({name:`TextField`,title:`Campos de texto e número`,slug:`campos-de-texto`,category:`formulario`,summary:"Digitar texto, senha, código, número e dinheiro, com máscara, contador e formato do `locale`. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.",thumbnail:(0,D.jsx)(a,{className:`w-72`,label:`Razão social`,defaultValue:O}),thumbnailScale:.75,usage:{component:k,codeProps:{label:`"Razão social"`,defaultValue:`"${O}"`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`filled`,`tonal`,`underlined`]},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`clearable`,kind:`switch`},{prop:`required`,kind:`switch`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`},{prop:`loading`,kind:`switch`}]},api:[`TextField`,`TextareaField`,`SecretField`,`OtpField`,`NumberField`,`CurrencyField`],members:[{name:`TextareaField`,text:"Texto longo, que cresce com o conteúdo entre `rows` e `maxRows`; o contador mostra quanto falta.",example:o(`campos-de-texto-observacoes`,{"convencional.tsx":y,"schema.tsx":b}),thumbnail:(0,D.jsx)(i,{className:`w-72`,label:`Observações da entrega`,rows:3,defaultValue:`Entregar após as 14h, pela doca 2.`}),thumbnailScale:.75},{name:`SecretField`,text:"Senha e chave de acesso: o texto fica oculto e `revealable` põe o botão de mostrar. O `autoComplete` padrão é `new-password`; num login, use `current-password`.",example:o(`campos-de-texto-senha`,{"convencional.tsx":C,"schema.tsx":w}),thumbnail:(0,D.jsx)(r,{className:`w-72`,label:`Senha do portal do cliente`,defaultValue:`estoque2026`,revealable:!0}),thumbnailScale:.75},{name:`OtpField`,text:"Um código curto, uma casa por dígito; colar preenche todas. `onComplete` recebe o código inteiro, e `submitOnComplete` envia o formulário.",example:o(`campos-de-texto-codigo-de-entrega`,{"convencional.tsx":u,"schema.tsx":d}),thumbnail:(0,D.jsx)(n,{label:`Código de confirmação`,length:6,defaultValue:`4821`}),thumbnailScale:.75},{name:`NumberField`,text:'Um número exato, com − e + nas pontas e as setas do teclado, parando em `min` e `max`. Para peso e preço, `controls="hidden"` e `precision`.',example:o(`campos-de-texto-quantidade`,{"convencional.tsx":x,"schema.tsx":S}),thumbnail:(0,D.jsx)(t,{className:`w-56`,label:`Quantidade`,min:1,defaultValue:6,suffix:`cx.`}),thumbnailScale:.75},{name:`CurrencyField`,text:"Dinheiro no formato do `locale`, com a moeda do `KitProvider`; o valor vai como número puro, e vazio vai como `undefined`.",example:o(`campos-de-texto-limite-de-credito`,{"convencional.tsx":g,"schema.tsx":_}),thumbnail:(0,D.jsx)(e,{className:`w-56`,label:`Limite de crédito`,defaultValue:15e3}),thumbnailScale:.75}],guide:{props:[{title:`Solto ou no formulário`,text:'O mesmo endereço nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "text"` por campo. No formulário, o texto vazio vai ao `onSubmit` como `undefined`, o que o `.optional()` do schema aceita: limpe o Complemento e salve.',example:o(`campos-de-texto-endereco`,{"convencional.tsx":p,"schema.tsx":m})},{title:`Estilo da moldura`,text:'`variant` troca a moldura de todo campo: `outlined` (o padrão, a borda inteira), `filled` (fundo e fio de baixo), `tonal` (fundo, fio apagado em volta e o raio inteiro: com `rounded="full"`, a pílula preenchida) e `underlined` (só o fio de baixo, que engrossa no foco e fica tracejado no `readonly`), para a busca numa barra ou um formulário enxuto. No `underlined`, o `rounded` não vale.',example:o(`campos-de-texto-variantes`,{"variantes.tsx":E})},{title:`Rótulo, largura e atributos do input`,text:'`labelPlacement="hidden"` deixa o rótulo só para o leitor de tela (a busca em pílula); `"inline"` o põe ao lado do controle, numa barra. `width` dá a largura do campo numa fileira: `"auto"` (o tamanho do controle), um token ou um valor CSS, também por breakpoint. `slotProps.input` leva os atributos nativos do input (`maxLength`, `autoComplete`, `enterKeyHint`). O `labelPlacement` e o `slotProps.input` aceitam padrão pela chave `Field` do `KitDefaults`.',example:o(`campos-de-texto-barra-de-busca`,{"barra-de-busca.tsx":l})},{title:`Máscara, prefixo e contador`,text:'`mask` formata a digitação (`cnpj`, `phone`, `cep` ou um padrão como `"AAA-####"`) e guarda só os dígitos. `prefix` e `suffix` ficam fora do valor; `counter` mostra os caracteres, e passa a vermelho acima do número.',example:o(`campos-de-texto-mascaras`,{"mascaras.tsx":v})},{title:`Somente leitura`,text:"Com `readonly`, o valor fica visível, focável e selecionável, sem edição: a moldura fica tracejada e o botão de limpar some.",example:o(`campos-de-texto-somente-leitura`,{"somente-leitura.tsx":T})},{title:`Desabilitado, com o motivo`,text:"Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.",example:o(`campos-de-texto-desabilitado`,{"desabilitado.tsx":f})},{title:`Erro`,text:"`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. Com uma lista, a primeira fica à vista e as outras vão ao selo “+N”.",example:o(`campos-de-texto-erro`,{"erro.tsx":h})}],examples:[]},a11y:{keys:[{keys:[`↑`,`↓`],action:"No número, soma ou tira um passo, parando em `min` e `max`."},{keys:[`←`,`→`],action:`No código, anda entre as casas.`},{keys:[`Backspace`],action:`No código, apaga a casa; numa casa vazia, apaga a anterior.`}],notes:[`Cada campo liga o rótulo, a ajuda, o contador e o erro ao controle; o erro entra na descrição acessível.`,"O `prefix` e o `suffix` entram na descrição acessível: “R$” e “kg” são lidos junto do valor.","O botão de mostrar a senha diz o estado (`aria-pressed`); o de limpar devolve o foco ao campo."]},related:[`FormBuilder`,`SelectField`,`DateField`,`FileField`],whenToUse:`- Uma linha de texto: **TextField**; várias linhas: **TextareaField**.
- Senha ou chave: **SecretField**; código enviado por SMS ou e-mail: **OtpField**.
- Quantidade ou medida: **NumberField**; dinheiro: **CurrencyField**.
- Data: o **DateField**; uma opção de uma lista: o **SelectField**.`});export{A as default};