import{t as e}from"./currency-field-Dxwilc8d.js";import{t}from"./number-field-DXcF2fGa.js";import{t as n}from"./otp-field-BetfWwN7.js";import{t as r}from"./secret-field-DkwTqpA6.js";import{t as i}from"./tags-field-BtL8KGju.js";import{t as a}from"./textarea-field-BcQTl3T9.js";import{t as o}from"./text-field-Cix731X2.js";import{r as s,t as c}from"./define-C6gg7Qwt.js";import{Nn as l}from"./base-ui-DhyQ_J3G.js";var u=`import { Button, SearchField, SelectField, TextField } from "@geminexus/reactify";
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
`,d=`import { TagsField } from "@geminexus/reactify";
import { useState } from "react";

const categories = [
  "Bebidas",
  "Café e chá",
  "Mercearia",
  "Limpeza",
  "Higiene",
  "Pet",
  "Utilidades",
];

export default function ProductCategories() {
  const [chosen, setChosen] = useState<string[]>(["Bebidas", "Café e chá"]);
  return (
    <TagsField
      className="w-full max-w-sm"
      label="Categorias do produto"
      // Só as categorias da loja entram ("cafe" escolhe "Café e chá"), até três.
      suggestions={categories}
      allowCustom={false}
      max={3}
      value={chosen}
      onChange={setChosen}
      hint={\`\${chosen.length} de 3 categorias\`}
    />
  );
}
`,f=`import { OtpField, toast } from "@geminexus/reactify";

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
`,p=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,m=`import { TagsField } from "@geminexus/reactify";
import { useState } from "react";

const isEmail = (text: string) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(text);

export default function InviteByEmail() {
  const [emails, setEmails] = useState<string[]>(["compras@bompreco.com.br"]);
  return (
    <TagsField
      className="w-full max-w-md"
      label="Convidar para a loja"
      placeholder="nome@empresa.com.br"
      hint="Cole uma lista: vírgula, ponto e vírgula, espaço e quebra de linha separam os e-mails."
      value={emails}
      onChange={setEmails}
      // E-mail não tem espaço: ele fecha a etiqueta, como a vírgula.
      separators={[",", ";", " "]}
      // Ajusta antes de validar; o recusado fica no campo, com o motivo.
      transform={(email) => email.toLowerCase()}
      validate={(email) => isEmail(email) || "Digite um e-mail válido."}
      slotProps={{ input: { inputMode: "email", autoCapitalize: "none", spellCheck: false } }}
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
`,g=`import { useState } from "react";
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
`,_=`import { FormBuilder, rules, toast } from "@geminexus/reactify";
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
`,v=`import {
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
`,y=`import { TagsField, toast } from "@geminexus/reactify";

// As etiquetas mais usadas na loja; texto fora da lista também entra.
const commonTags = ["Frágil", "Urgente", "Presente", "Retirada na loja", "Pago na entrega"];

export default function OrderTags() {
  return (
    <TagsField
      className="w-full max-w-sm"
      label="Etiquetas do pedido"
      hint="Enter ou vírgula criam a etiqueta; Backspace tira a última."
      suggestions={commonTags}
      defaultValue={["Frágil"]}
      clearable
      onChange={(tags) => {
        toast.success(tags.length > 0 ? \`Etiquetas: \${tags.join(", ")}\` : "Pedido sem etiquetas");
      }}
    />
  );
}
`,b=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  // Sem etiqueta, o campo entrega \`undefined\`; o limite do envio é regra do schema.
  tags: z.array(z.string()).max(5, { error: "Use no máximo 5 etiquetas." }).optional(),
});

export default function OrderTagsForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ tags: ["Frágil"] }}
      fields={[
        {
          name: "tags",
          type: "tags",
          label: "Etiquetas do pedido",
          suggestions: ["Frágil", "Urgente", "Presente", "Retirada na loja", "Pago na entrega"],
          max: 5,
        },
      ]}
      submitLabel="Salvar etiquetas"
      onSubmit={(values) => {
        toast.success(\`\${values.tags?.length ?? 0} etiqueta(s) salva(s)\`);
      }}
    />
  );
}
`,x=`import { useState } from "react";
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
`,S=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,C=`import { TextField } from "@geminexus/reactify";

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
`,w=`import { useState } from "react";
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
`,T=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,E=`import { useState } from "react";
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
`,D=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,O=`import { useState } from "react";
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
`,k=`import { FormBuilder, toast } from "@geminexus/reactify";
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
`,A=`import {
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
`,j=`import { TextField } from "@geminexus/reactify";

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
`,M=l(),N=`Mercado Bom Preço Ltda.`;function P(e){return(0,M.jsx)(o,{...e,className:`w-72 max-w-full`,label:`Razão social`,defaultValue:N})}var F=c({name:`TextField`,title:`Campos de texto e número`,slug:`campos-de-texto`,category:`formulario`,summary:"Digitar texto, senha, código, número e dinheiro, com máscara, contador e formato do `locale`. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.",thumbnail:(0,M.jsx)(o,{className:`w-72`,label:`Razão social`,defaultValue:N}),thumbnailScale:.75,usage:{component:P,codeProps:{label:`"Razão social"`,defaultValue:`"${N}"`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`filled`,`tonal`,`underlined`]},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`clearable`,kind:`switch`},{prop:`required`,kind:`switch`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`},{prop:`loading`,kind:`switch`}]},api:[`TextField`,`TextareaField`,`SecretField`,`OtpField`,`TagsField`,`NumberField`,`CurrencyField`],members:[{name:`TextareaField`,text:"Texto longo, que cresce com o conteúdo entre `rows` e `maxRows`; o contador mostra quanto falta.",example:s(`campos-de-texto-observacoes`,{"convencional.tsx":w,"schema.tsx":T}),thumbnail:(0,M.jsx)(a,{className:`w-72`,label:`Observações da entrega`,rows:3,defaultValue:`Entregar após as 14h, pela doca 2.`}),thumbnailScale:.75},{name:`SecretField`,text:"Senha e chave de acesso: o texto fica oculto e `revealable` põe o botão de mostrar. O `autoComplete` padrão é `new-password`; num login, use `current-password`.",example:s(`campos-de-texto-senha`,{"convencional.tsx":O,"schema.tsx":k}),thumbnail:(0,M.jsx)(r,{className:`w-72`,label:`Senha do portal do cliente`,defaultValue:`estoque2026`,revealable:!0}),thumbnailScale:.75},{name:`OtpField`,text:"Um código curto, uma casa por dígito; colar preenche todas. `onComplete` recebe o código inteiro, e `submitOnComplete` envia o formulário.",example:s(`campos-de-texto-codigo-de-entrega`,{"convencional.tsx":f,"schema.tsx":p}),thumbnail:(0,M.jsx)(n,{label:`Código de confirmação`,length:6,defaultValue:`4821`}),thumbnailScale:.75},{name:`TagsField`,text:"Uma lista de textos livres: etiquetas, palavras-chave, e-mails. Enter ou vírgula criam a etiqueta, Backspace no campo vazio tira a última, e colar uma lista cria várias de uma vez. O valor é `string[]`; sem etiqueta, `undefined` no formulário.",example:s(`campos-de-texto-etiquetas`,{"convencional.tsx":y,"schema.tsx":b}),thumbnail:(0,M.jsx)(i,{className:`w-72`,label:`Etiquetas do pedido`,defaultValue:[`Frágil`,`Urgente`]}),thumbnailScale:.75},{name:`NumberField`,text:'Um número exato, com − e + nas pontas e as setas do teclado, parando em `min` e `max`. Para peso e preço, `controls="hidden"` e `precision`.',example:s(`campos-de-texto-quantidade`,{"convencional.tsx":E,"schema.tsx":D}),thumbnail:(0,M.jsx)(t,{className:`w-56`,label:`Quantidade`,min:1,defaultValue:6,suffix:`cx.`}),thumbnailScale:.75},{name:`CurrencyField`,text:"Dinheiro no formato do `locale`, com a moeda do `KitProvider`; o valor vai como número puro, e vazio vai como `undefined`.",example:s(`campos-de-texto-limite-de-credito`,{"convencional.tsx":x,"schema.tsx":S}),thumbnail:(0,M.jsx)(e,{className:`w-56`,label:`Limite de crédito`,defaultValue:15e3}),thumbnailScale:.75}],guide:{props:[{title:`Solto ou no formulário`,text:'O mesmo endereço nos dois modos: solto, com `defaultValue` e `onChange` (que recebe o valor, nunca o evento); no `FormBuilder`, uma entrada `type: "text"` por campo. No formulário, o texto vazio vai ao `onSubmit` como `undefined`, o que o `.optional()` do schema aceita: limpe o Complemento e salve.',example:s(`campos-de-texto-endereco`,{"convencional.tsx":g,"schema.tsx":_})},{title:`Estilo da moldura`,text:'`variant` troca a moldura de todo campo: `outlined` (o padrão, a borda inteira), `filled` (fundo e fio de baixo), `tonal` (fundo, fio apagado em volta e o raio inteiro: com `rounded="full"`, a pílula preenchida) e `underlined` (só o fio de baixo, que engrossa no foco e fica tracejado no `readonly`), para a busca numa barra ou um formulário enxuto. No `underlined`, o `rounded` não vale.',example:s(`campos-de-texto-variantes`,{"variantes.tsx":j})},{title:`Rótulo, largura e atributos do input`,text:'`labelPlacement="hidden"` deixa o rótulo só para o leitor de tela (a busca em pílula); `"inline"` o põe ao lado do controle, numa barra. `width` dá a largura do campo numa fileira: `"auto"` (o tamanho do controle), um token ou um valor CSS, também por breakpoint. `slotProps.input` leva os atributos nativos do input (`maxLength`, `autoComplete`, `enterKeyHint`). O `labelPlacement` e o `slotProps.input` aceitam padrão pela chave `Field` do `KitDefaults`.',example:s(`campos-de-texto-barra-de-busca`,{"barra-de-busca.tsx":u})},{title:`Máscara, prefixo e contador`,text:'`mask` formata a digitação (`cnpj`, `phone`, `cep` ou um padrão como `"AAA-####"`) e guarda só os dígitos. `prefix` e `suffix` ficam fora do valor; `counter` mostra os caracteres, e passa a vermelho acima do número.',example:s(`campos-de-texto-mascaras`,{"mascaras.tsx":C})},{title:`Etiquetas: validar, ajustar e colar`,text:"`validate` decide se o texto vira etiqueta (`false` ou a mensagem do erro) e `transform` o ajusta antes; o recusado fica no campo, com o motivo, para a pessoa corrigir. `separators` diz o que fecha a etiqueta ao digitar e o que separa o texto colado (aqui, vírgula, ponto e vírgula e espaço). Repetida não entra, sem caixa nem acento (`unique`). Cole “ana@loja.com; bruno@loja.com carla”.",example:s(`campos-de-texto-convidar-por-email`,{"convidar-por-email.tsx":m})},{title:`Etiquetas: só as sugestões e limite`,text:"`suggestions` abre uma lista filtrada pelo texto, sem as que já entraram. Com `allowCustom={false}`, só elas entram: o texto igual a uma sugestão a escolhe, com a grafia dela. `max` é quantas cabem; no limite, o campo avisa e a lista não abre. Para escolher entre opções com valor e rótulo diferentes, use o **AutocompleteField** com `multiple`.",example:s(`campos-de-texto-categorias-do-produto`,{"categorias-do-produto.tsx":d})},{title:`Somente leitura`,text:"Com `readonly`, o valor fica visível, focável e selecionável, sem edição: a moldura fica tracejada e o botão de limpar some.",example:s(`campos-de-texto-somente-leitura`,{"somente-leitura.tsx":A})},{title:`Desabilitado, com o motivo`,text:"Com `disabled`, o campo esmaece e sai do Tab. Diga o motivo na `hint`: ela segue legível e é a descrição acessível do controle.",example:s(`campos-de-texto-desabilitado`,{"desabilitado.tsx":h})},{title:`Erro`,text:"`error` mostra a mensagem com ícone sob o campo e marca o controle como inválido. Com uma lista, a primeira fica à vista e as outras vão ao selo “+N”.",example:s(`campos-de-texto-erro`,{"erro.tsx":v})}],examples:[]},a11y:{keys:[{keys:[`↑`,`↓`],action:"No número, soma ou tira um passo, parando em `min` e `max`."},{keys:[`←`,`→`],action:`No código, anda entre as casas.`},{keys:[`Backspace`],action:`No código, apaga a casa; numa casa vazia, apaga a anterior. Nas etiquetas, com o campo vazio, tira a última.`}],notes:[`Cada campo liga o rótulo, a ajuda, o contador e o erro ao controle; o erro entra na descrição acessível.`,"O `prefix` e o `suffix` entram na descrição acessível: “R$” e “kg” são lidos junto do valor.","O botão de mostrar a senha diz o estado (`aria-pressed`); o de limpar devolve o foco ao campo.",`Nas etiquetas, ← e → andam do campo para as etiquetas, e Backspace ou Delete tiram a que está em foco; cada entrada e saída é anunciada ao leitor de tela, e o motivo da recusada também.`]},related:[`FormBuilder`,`SelectField`,`DateField`,`FileField`],whenToUse:`- Uma linha de texto: **TextField**; várias linhas: **TextareaField**.
- Senha ou chave: **SecretField**; código enviado por SMS ou e-mail: **OtpField**.
- Lista de textos livres (etiquetas, e-mails de convite): **TagsField**.
- Quantidade ou medida: **NumberField**; dinheiro: **CurrencyField**.
- Data: o **DateField**; uma opção de uma lista: o **SelectField**.`});export{F as default};