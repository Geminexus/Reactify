import{t as e}from"./truncated-text-Cs046z8o.js";import{r as t,t as n}from"./define-D4OSswxm.js";import{On as r}from"./base-ui-BfAuwm1M.js";var i=`import { Card, TruncatedText, TruncatedTextGroup } from "@geminexus/reactify";
import { UsersIcon } from "lucide-react";

const customers = [
  { name: "Joana Lima", email: "joana.lima@bompreco.com.br" },
  { name: "Júlio Andrade", email: "julio@livrariadobairro.com.br" },
  { name: "Distribuidora Horizonte de Materiais", email: "compras@horizontemateriais.ind.br" },
  { name: "Vida Plena", email: "contato@vidaplena.com.br" },
];

export default function RecentCustomers() {
  return (
    <Card
      className="w-60"
      density="compact"
      prependIcon={<UsersIcon aria-hidden />}
      title="Clientes recentes"
      subtitle="Últimos 7 dias"
    >
      <TruncatedTextGroup>
        <ul className="flex flex-col gap-3">
          {customers.map((customer) => (
            <li key={customer.email} className="flex min-w-0 flex-col">
              <TruncatedText className="text-ui" text={customer.name} />
              <TruncatedText className="text-meta text-muted-foreground" text={customer.email} />
            </li>
          ))}
        </ul>
      </TruncatedTextGroup>
    </Card>
  );
}
`,a=`import { TruncatedText, TruncatedTextGroup, useFormat } from "@geminexus/reactify";

const invoices = [
  {
    id: "FT-2026-1187",
    customer: "Distribuidora Horizonte de Materiais de Construção",
    total: 18_930.4,
  },
  { id: "FT-2026-1188", customer: "Mercado Central", total: 1_345.6 },
  {
    id: "FT-2026-1189",
    customer: "Empório Vida Plena Produtos Naturais e Orgânicos",
    total: 2_104,
  },
  { id: "FT-2026-1190", customer: "Livraria do Bairro e Papelaria Escolar", total: 712.4 },
];

export default function InvoiceCustomers() {
  const { formatNumber } = useFormat();
  return (
    // Os tooltips dividem o atraso: passar de um nome ao outro abre na hora.
    <TruncatedTextGroup>
      <table className="w-full max-w-md table-fixed text-ui">
        <thead>
          <tr className="border-b border-border text-start text-meta text-muted-foreground">
            <th className="w-28 py-2 text-start font-normal">Fatura</th>
            <th className="py-2 text-start font-normal">Cliente</th>
            <th className="w-28 py-2 text-end font-normal">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="border-b border-border last:border-b-0">
              <td className="py-2 font-mono text-meta">{invoice.id}</td>
              <td className="py-2 pe-3">
                <TruncatedText text={invoice.customer} />
              </td>
              <td className="py-2 text-end tabular-nums">
                {formatNumber("currency", invoice.total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TruncatedTextGroup>
  );
}
`,o=`import { TruncatedText } from "@geminexus/reactify";

export default function CustomerLink() {
  return (
    <div className="w-60">
      <TruncatedText
        text="Empório Vida Plena Produtos Naturais e Orgânicos"
        render={
          <a
            href="/clientes/emporio-vida-plena"
            className="text-ui underline decoration-brand underline-offset-4"
          />
        }
      />
    </div>
  );
}
`,s=`import { Card, TruncatedText, TruncatedTextGroup } from "@geminexus/reactify";

const products = [
  {
    name: "Garrafa térmica de inox 750 ml",
    price: "R$ 69,90",
    description:
      "Parede dupla de inox: mantém o café quente por 12 horas e a água gelada por 24. Tampa rosqueável com trava, alça dobrável e boca larga para pôr gelo e lavar com escova.",
  },
  {
    name: "Caneca de cerâmica 350 ml",
    price: "R$ 39,90",
    description: "Esmalte fosco, vai ao micro-ondas.",
  },
];

export default function ProductDescriptions() {
  return (
    <TruncatedTextGroup>
      <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4">
        {products.map((product) => (
          <Card
            key={product.name}
            title={product.name}
            classNames={{ actions: "mt-auto" }}
            actions={<span className="me-auto text-title tabular-nums">{product.price}</span>}
          >
            <TruncatedText
              lines={2}
              text={product.description}
              className="text-meta text-muted-foreground"
            />
          </Card>
        ))}
      </div>
    </TruncatedTextGroup>
  );
}
`,c=`import { TextField, TruncatedText, TruncatedTextGroup } from "@geminexus/reactify";
import { useState } from "react";

const products = [
  "Caneca de cerâmica 350 ml",
  "Jogo com 6 canecas esmaltadas e suporte de madeira para a cozinha",
  "Kit presente: caneca, coador de pano e café especial moído na hora",
  "Luminária de mesa articulada com cúpula giratória",
];

// Destaca cada ocorrência do termo, sem diferenciar maiúsculas.
function highlight(text: string, term: string) {
  if (!term) return text;
  const escaped = term.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");
  return text.split(new RegExp(\`(\${escaped})\`, "i")).map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className="rounded-xs bg-primary/15 text-foreground dark:bg-primary/35">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export default function ProductSearch() {
  const [term, setTerm] = useState("caneca");
  const found = products.filter((name) => name.toLowerCase().includes(term.toLowerCase()));
  return (
    <div className="flex w-72 flex-col gap-3">
      <TextField label="Buscar produto" value={term} onChange={(value) => setTerm(value ?? "")} />
      <TruncatedTextGroup>
        <ul aria-label="Produtos encontrados" className="flex flex-col gap-2 text-ui">
          {found.map((name) => (
            <li key={name}>
              <TruncatedText text={name}>{highlight(name, term)}</TruncatedText>
            </li>
          ))}
          {found.length === 0 && (
            <li className="text-meta text-muted-foreground">Nenhum produto com esse nome.</li>
          )}
        </ul>
      </TruncatedTextGroup>
    </div>
  );
}
`,l=`import { TruncatedText } from "@geminexus/reactify";

export default function CustomerName() {
  return (
    <div className="flex w-64 flex-col gap-1 rounded-lg border border-border p-3">
      <span className="text-meta text-muted-foreground">Cliente</span>
      <TruncatedText
        className="text-ui"
        text="Distribuidora Horizonte de Materiais de Construção e Acabamento Ltda."
      />
    </div>
  );
}
`,u=r(),d=`Distribuidora Horizonte de Materiais de Construção e Acabamento Ltda.`;function f(t){return(0,u.jsx)(e,{...t,className:`max-w-64 text-ui`,text:d})}var p=n({name:`TruncatedText`,slug:`truncated-text`,category:`dados`,summary:`Texto que corta com reticências quando não cabe, em uma linha ou em várias. Cortado, abre o texto inteiro num tooltip no mouse e no foco.`,thumbnail:(0,u.jsxs)(`div`,{className:`flex w-48 flex-col gap-2 rounded-lg border border-border bg-card p-3 text-ui`,children:[(0,u.jsx)(e,{text:d}),(0,u.jsx)(e,{text:`Empório Vida Plena Produtos Naturais`}),(0,u.jsx)(e,{text:`Mercado Central`})]}),thumbnailScale:.9,usage:{component:f,codeProps:{text:`cliente.nome`,className:`"max-w-64 text-ui"`},controls:[{prop:`lines`,kind:`switch`,label:`lines={2}`,on:{value:2}}]},api:[`TruncatedText`,`TruncatedTextGroup`],members:[{name:`TruncatedTextGroup`,text:`Envolve vários textos cortados na mesma área (as células de uma tabela): os tooltips dividem o atraso, e passar de um nome ao outro abre na hora.`,example:t(`truncated-text-grupo`,{"grupo.tsx":a},`wide`)}],guide:{props:[{title:`Uma linha`,text:"A largura vem do pai ou do `className` (`max-w-*`). Cortado, o texto vira parada de Tab e abre inteiro no tooltip; inteiro, nada muda. `slotProps.tooltip` ajusta o balão (`align`, `className`).",example:t(`truncated-text-uma-linha`,{"uma-linha.tsx":l})},{title:`Várias linhas`,text:"Com `lines`, o texto quebra e corta no fim da última linha. A descrição curta cabe e não vira parada de Tab.",example:t(`truncated-text-linhas`,{"linhas.tsx":s},`wide`)},{title:`Termo em destaque`,text:"Em `children`, o resultado da busca desenha o termo marcado; o `text` segue no tooltip e na medida, e precisa dizer o mesmo, só sem formatação. Mude a busca.",example:t(`truncated-text-termo`,{"termo.tsx":c})},{title:`Como link`,text:"Com `render`, o próprio link corta e abre o tooltip, com o foco do link.",example:t(`truncated-text-link`,{"link.tsx":o})}],examples:[{title:`Clientes numa coluna estreita`,text:`Nome e e-mail em cartão estreito, cada um cortado na própria linha; o grupo divide o atraso dos tooltips.`,example:t(`truncated-text-clientes`,{"clientes.tsx":i})}]},a11y:{keys:[{keys:[`Tab`],action:`Leva ao texto cortado e abre o tooltip com ele inteiro.`}],notes:[`O texto inteiro fica sempre no DOM: o leitor de tela lê tudo, cortado ou não.`,`O texto inteiro não vira parada de Tab nem abre tooltip.`,`O tooltip abre no mouse e no foco; no toque não há mouse, então não use o corte como a única forma de ler um nome no celular.`]},related:[`Tooltip`,`DataTable`],whenToUse:"Use para nome de cliente, produto ou arquivo numa célula, trilha ou cartão estreito, e para a descrição curta de um cartão (`lines`).\n\n- Para texto que a pessoa precisa ler inteiro (instrução, erro), deixe quebrar a linha.\n- Nunca use o `title` nativo: ele não abre no teclado nem no toque."});export{p as default};