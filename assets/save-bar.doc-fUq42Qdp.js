import{n as e,t}from"./save-bar-iJ17NvIp.js";import{n}from"./toast-b10g3EUE.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import {
  CurrencyField,
  NumberField,
  SaveBar,
  TextareaField,
  TextField,
  confirm,
  useDraft,
} from "@geminexus/reactify";

import { saveProduct, savedProduct } from "./produto";

export default function ProductEdit() {
  // O rascunho guarda o salvo (a base) e o editado: \`dirty\` sai da diferença.
  const { draft, setDraft, dirty, reset, commit } = useDraft(savedProduct);
  return (
    // A tela ocupa a altura toda: a barra fica no pé dela, sobre o que rola.
    <div className="flex h-full flex-col gap-4 p-4">
      <p className="text-title text-foreground">Editar produto</p>
      <TextField
        label="Nome"
        value={draft.name}
        onChange={(name) => setDraft((current) => ({ ...current, name }))}
      />
      <div className="grid grid-cols-2 gap-4">
        <CurrencyField
          label="Preço"
          value={draft.price}
          onChange={(price) => setDraft((current) => ({ ...current, price }))}
        />
        <NumberField
          label="Estoque mínimo"
          suffix="un."
          min={0}
          value={draft.minStock}
          onChange={(minStock) => setDraft((current) => ({ ...current, minStock }))}
        />
      </div>
      <TextareaField
        label="Descrição"
        rows={4}
        counter={280}
        value={draft.description}
        onChange={(description) => setDraft((current) => ({ ...current, description }))}
      />
      <SaveBar
        className="mt-auto"
        dirty={dirty}
        onSave={async () => {
          await saveProduct(draft);
          commit(draft);
        }}
        onDiscard={async () => {
          const confirmed = await confirm({
            title: "Descartar as alterações?",
            description: "O produto volta ao que estava salvo.",
            confirmLabel: "Descartar",
            destructive: true,
          });
          if (confirmed) reset();
        }}
      />
    </div>
  );
}
`,s=`export interface Product {
  name?: string;
  price?: number;
  minStock?: number;
  description?: string;
}

export const savedProduct: Product = {
  name: "Café torrado em grãos 1 kg",
  price: 64.9,
  minStock: 30,
  description: "Torra média, 100% arábica, do sul de Minas. Pacote com válvula.",
};

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
export async function saveProduct(product: Product) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return product;
}
`,c=`import { Button, SaveBar, TextField, useDraft, useUnsavedChanges } from "@geminexus/reactify";
import { ArrowLeftIcon } from "lucide-react";
import { useState } from "react";

export default function CustomerName() {
  const [saved, setSaved] = useState("Mercado Bom Preço");
  const [left, setLeft] = useState(false);
  const { draft, setDraft, dirty, reset, commit } = useDraft(saved);
  // Com \`dirty\`, o navegador pergunta antes de fechar a aba (a \`SaveBar\` já
  // liga isso sozinha); o \`confirmLeave\` cobre a saída dentro do app.
  const { confirmLeave } = useUnsavedChanges(dirty);

  if (left) {
    return (
      <div className="flex w-full max-w-md flex-col items-start gap-3">
        <p className="text-body text-muted-foreground">Você voltou para a lista de clientes.</p>
        <Button variant="outlined" onClick={() => setLeft(false)}>
          Abrir o cliente de novo
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Button
        variant="text"
        className="self-start"
        prependIcon={<ArrowLeftIcon aria-hidden />}
        onClick={async () => {
          // Sem alteração, sai na hora; com alteração, pergunta antes.
          if (!(await confirmLeave())) return;
          reset();
          setLeft(true);
        }}
      >
        Clientes
      </Button>
      <TextField
        label="Nome do cliente"
        value={draft}
        onChange={(value) => setDraft(value ?? "")}
      />
      <SaveBar
        placement="bottom-end"
        dirty={dirty}
        onDiscard={reset}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          setSaved(draft);
          commit(draft);
        }}
      />
    </div>
  );
}
`,l=`import { SaveBar, TextareaField, useDraft } from "@geminexus/reactify";
import { useState } from "react";

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
async function saveNote(note: string) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return note;
}

export default function OrderNote() {
  const [saved, setSaved] = useState("Entregar pela portaria lateral, das 9h às 12h.");
  const { draft, setDraft, dirty, reset, commit } = useDraft(saved);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TextareaField
        label="Observação do pedido PED-1042"
        rows={4}
        value={draft}
        onChange={(value) => setDraft(value ?? "")}
      />
      {/* \`persistent\`: sem alteração, a barra segue à vista com "Alterações
          salvas" e os botões desabilitados; a pessoa sabe o estado o tempo todo. */}
      <SaveBar
        persistent
        placement="bottom-end"
        dirty={dirty}
        onDiscard={reset}
        onSave={async () => {
          setSaved(await saveNote(draft));
          commit(draft);
        }}
      />
    </div>
  );
}
`,u=`import { SaveBar, SwitchField, useDraft } from "@geminexus/reactify";
import { useState } from "react";

const savedSettings = {
  notifyCustomer: true,
  signatureRequired: false,
  allowPickup: true,
};

type Settings = typeof savedSettings;

const labels: Record<keyof Settings, string> = {
  notifyCustomer: "Avisar o cliente quando o pedido sair",
  signatureRequired: "Pedir assinatura na entrega",
  allowPickup: "Permitir retirada na loja",
};

export default function DeliverySettings() {
  // O salvo muda a cada envio; o \`useDraft\` o recebe como a nova base.
  const [saved, setSaved] = useState(savedSettings);
  const { draft, setDraft, dirty, reset } = useDraft(saved);
  const keys = Object.keys(labels) as (keyof Settings)[];
  const changed = keys.filter((key) => draft[key] !== saved[key]).length;
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {keys.map((key) => (
        <SwitchField
          key={key}
          label={labels[key]}
          value={draft[key]}
          onChange={(value) => setDraft((current) => ({ ...current, [key]: value === true }))}
        />
      ))}
      <SaveBar
        dirty={dirty}
        placement="bottom-end"
        slots={{
          text: ({ saving, saved }) => (
            <p className="text-ui text-foreground">
              {saved
                ? "Configurações salvas"
                : saving
                  ? "Salvando…"
                  : \`\${changed} \${changed === 1 ? "configuração alterada" : "configurações alteradas"}\`}
            </p>
          ),
        }}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          setSaved(draft);
        }}
        onDiscard={reset}
      />
    </div>
  );
}
`,d=a();function f(e){return(0,d.jsx)(`div`,{className:`flex w-full flex-col`,children:(0,d.jsx)(t,{...e,dirty:!0,warnOnUnload:!1,onSave:()=>{n.success(`Produto atualizado`)},onDiscard:()=>{n(`Alterações descartadas`)}})})}var p=i({name:`SaveBar`,slug:`save-bar`,category:`formulario`,summary:`A barra arredondada de alterações não salvas, com Descartar e Salvar (desce para uma segunda linha quando o texto não cabe), presa ao pé (ou ao topo) da área que rola.`,thumbnail:(0,d.jsx)(t,{dirty:!0,warnOnUnload:!1,onSave:()=>{},onDiscard:()=>{}}),thumbnailScale:.55,usage:{component:f,codeProps:{dirty:`dirty`,onSave:`save`,onDiscard:`reset`},controls:[{prop:`placement`,kind:`segment`,options:[`bottom`,`bottom-start`,`bottom-end`,`top`]},{prop:`saving`,kind:`switch`},{prop:`persistent`,kind:`switch`}]},api:[`SaveBar`],anatomy:{parts:e,labels:{indicator:`Ponto de aviso`,text:`Texto`,actions:`Linha dos botões`,discard:`Descartar`,save:`Salvar`},render:e=>(0,d.jsx)(t,{dirty:!0,warnOnUnload:!1,classNames:e,onSave:()=>{},onDiscard:()=>{}})},guide:{props:[{title:`Texto próprio`,text:'`slots.text` troca o texto e recebe `{ saving, saved }`. Aqui, a barra conta as configurações alteradas e fica no fim da linha (`placement="bottom-end"`). Se o `onSave` devolve uma `Promise`, a barra fica em salvando até ela terminar.',example:r(`save-bar-texto-proprio`,{"texto-proprio.tsx":u})},{title:`Confirmação de salvo e barra sempre à vista`,text:"Depois de um salvar que deu certo, a barra confirma “Alterações salvas” pelo `Timing.success` (2000 ms) e sai sozinha: não precisa de toast. Se o salvar falha, o `dirty` continua e nada é confirmado; descartar também não confirma. Com `persistent`, a barra fica à vista também sem alteração, com os botões desabilitados: serve ao editor e à tela de configurações, onde a pessoa quer ver o estado o tempo todo. Edite a observação e salve.",example:r(`save-bar-sempre-a-vista`,{"sempre-a-vista.tsx":l})},{title:`Sair sem salvar`,text:"Com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba (`warnOnUnload={false}` desliga). Para a saída dentro do app, o `useUnsavedChanges(dirty)` dá o `confirmLeave()`: sem alteração resolve `true` na hora; com alteração, abre a confirmação do kit. Ligue-o ao botão de voltar e ao bloqueador do seu roteador. Mude o nome e clique em “Clientes”.",example:r(`save-bar-sair-sem-salvar`,{"sair-sem-salvar.tsx":c})}],examples:[{title:`Edição de produto com descartar`,text:"Fora do `FormBuilder`, o `useDraft` dá o `dirty`, o `reset` e o `commit` da base depois de salvar; a barra confirma o salvo sozinha. Descartar pede confirmação com `confirm()`. Mude o preço.",example:r(`save-bar-edicao-de-produto`,{"edicao-de-produto.tsx":o,"produto.ts":s},`app`)}]},a11y:{keys:[{keys:[`Tab`],action:`Chega ao Descartar e ao Salvar, na ordem.`}],notes:["A barra é uma região com nome (“Alterações não salvas”) e só existe com `dirty`; com `persistent`, o nome muda para “Alterações salvas” quando não há pendência.",`A confirmação de salvo é anunciada ao leitor de tela e traz o ✓ além da cor.`,`Salvando, o Descartar fica desabilitado e o Salvar mostra o carregando sem perder o foco.`]},related:[`FormBuilder`,`Page`],whenToUse:"Use numa tela de edição em que as mudanças se acumulam antes de salvar.\n\n- No `FormBuilder`, ligue a `saveBar` dele em vez de montar a barra.\n- Para salvar uma mudança só, na hora, prefira o botão da própria ação."});export{p as default};