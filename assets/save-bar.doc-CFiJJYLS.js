import{n as e,t}from"./save-bar-MvclUHQI.js";import{n}from"./toast-DmZQ90Gg.js";import{r,t as i}from"./define-144l1Jj-.js";import{bn as a}from"./base-ui-D1DvZW_E.js";var o=`import {
  CurrencyField,
  NumberField,
  SaveBar,
  TextareaField,
  TextField,
  confirm,
  toast,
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
          toast.success("Produto atualizado");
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
`,c=`import { SaveBar, SwitchField, toast, useDraft } from "@geminexus/reactify";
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
          text: ({ saving }) => (
            <p className="text-ui text-foreground">
              {saving
                ? "Salvando…"
                : \`\${changed} \${changed === 1 ? "configuração alterada" : "configurações alteradas"}\`}
            </p>
          ),
        }}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          setSaved(draft);
          toast.success("Configurações de entrega salvas");
        }}
        onDiscard={reset}
      />
    </div>
  );
}
`,l=a();function u(e){return(0,l.jsx)(`div`,{className:`flex w-full flex-col`,children:(0,l.jsx)(t,{...e,dirty:!0,onSave:()=>{n.success(`Produto atualizado`)},onDiscard:()=>{n(`Alterações descartadas`)}})})}var d=i({name:`SaveBar`,slug:`save-bar`,category:`formulario`,summary:`A barra arredondada de alterações não salvas, com Descartar e Salvar (desce para uma segunda linha quando o texto não cabe), presa ao pé (ou ao topo) da área que rola.`,thumbnail:(0,l.jsx)(t,{dirty:!0,onSave:()=>{},onDiscard:()=>{}}),thumbnailScale:.55,usage:{component:u,codeProps:{dirty:`dirty`,onSave:`save`,onDiscard:`reset`},controls:[{prop:`placement`,kind:`segment`,options:[`bottom`,`bottom-start`,`bottom-end`,`top`]},{prop:`saving`,kind:`switch`}]},api:[`SaveBar`],anatomy:{parts:e,labels:{indicator:`Ponto de aviso`,text:`Texto`,actions:`Linha dos botões`,discard:`Descartar`,save:`Salvar`},render:e=>(0,l.jsx)(t,{dirty:!0,classNames:e,onSave:()=>{},onDiscard:()=>{}})},guide:{props:[{title:`Texto próprio`,text:'`slots.text` troca o texto e recebe `{ saving }`. Aqui, a barra conta as configurações alteradas e fica no fim da linha (`placement="bottom-end"`). Se o `onSave` devolve uma `Promise`, a barra fica em salvando até ela terminar.',example:r(`save-bar-texto-proprio`,{"texto-proprio.tsx":c})}],examples:[{title:`Edição de produto com descartar`,text:"Fora do `FormBuilder`, o `useDraft` dá o `dirty`, o `reset` e o `commit` da base depois de salvar. Descartar pede confirmação com `confirm()`. Mude o preço.",example:r(`save-bar-edicao-de-produto`,{"edicao-de-produto.tsx":o,"produto.ts":s},`app`)}]},a11y:{keys:[{keys:[`Tab`],action:`Chega ao Descartar e ao Salvar, na ordem.`}],notes:["A barra é uma região com nome (“Alterações não salvas”) e só existe com `dirty`.",`Salvando, o Descartar fica desabilitado e o Salvar mostra o carregando sem perder o foco.`]},related:[`FormBuilder`,`Page`],whenToUse:"Use numa tela de edição em que as mudanças se acumulam antes de salvar.\n\n- No `FormBuilder`, ligue a `saveBar` dele em vez de montar a barra.\n- Para salvar uma mudança só, na hora, prefira o botão da própria ação."});export{d as default};