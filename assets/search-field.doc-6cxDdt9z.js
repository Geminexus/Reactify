import{t as e}from"./highlight-DMJdj8K2.js";import{t}from"./search-field-4-AySn3l.js";import{r as n,t as r}from"./define-CIHRzsRu.js";import{On as i}from"./base-ui-BfAuwm1M.js";var a=`/** Um produto ou uma marca do catálogo, como a API de sugestões devolve. */
export interface CatalogHit {
  id: string;
  kind: "product" | "brand";
  name: string;
  /** Categoria do produto ou número de produtos da marca. */
  detail: string;
  stock?: number;
}

export const catalog: CatalogHit[] = [
  { id: "101", kind: "product", name: "Caneca esmaltada 350 ml", detail: "Cozinha", stock: 42 },
  { id: "102", kind: "product", name: "Caneca térmica com tampa", detail: "Cozinha", stock: 8 },
  { id: "103", kind: "product", name: "Cafeteira italiana 6 xícaras", detail: "Cozinha", stock: 0 },
  {
    id: "204",
    kind: "product",
    name: "Luminária de mesa articulada",
    detail: "Escritório",
    stock: 7,
  },
  { id: "205", kind: "product", name: "Organizador de gaveta", detail: "Escritório", stock: 25 },
  { id: "301", kind: "product", name: "Vaso autoirrigável", detail: "Jardim", stock: 12 },
  { id: "ceramica-sol", kind: "brand", name: "Cerâmica Sol", detail: "18 produtos" },
  { id: "casa-cafe", kind: "brand", name: "Casa Café", detail: "6 produtos" },
];

/** A busca da API, sem caixa nem acento, com até 8 resultados. */
export function searchCatalog(query: string): CatalogHit[] {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\\p{Diacritic}/gu, "")
      .toLowerCase();
  const term = normalize(query);
  return catalog.filter((hit) => normalize(hit.name).includes(term)).slice(0, 8);
}
`,o=`import { useState } from "react";
import { Highlight, TextField } from "@geminexus/reactify";

import { catalog } from "./catalogo";

// O termo em destaque fora do campo de busca: sem caixa nem acento ("cafe"
// marca "Café"), com o texto inteiro para o leitor de tela.
export default function HighlightedList() {
  const [query, setQuery] = useState("ca");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TextField label="Filtrar" value={query} onChange={(next) => setQuery(next ?? "")} />
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-body">
        {catalog.map((hit) => (
          <li key={hit.id}>
            <Highlight text={hit.name} query={query} />
          </li>
        ))}
      </ul>
    </div>
  );
}
`,s=`import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ term: z.string({ error: "Digite o que buscar." }).min(2) });

// No \`FormBuilder\`, \`type: "search"\` guarda o texto; o Enter sem sugestão
// destacada envia o formulário, e a sugestão escolhida preenche o campo.
export default function OrderSearchForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "term",
          type: "search",
          label: "Buscar pedidos",
          placeholder: "Número, cliente ou produto",
          items: ["Mercado Bom Preço", "Padaria Central", "Hortifruti Vila Nova"],
          filter: true,
        },
      ]}
      submitLabel="Buscar"
      onSubmit={(values) => {
        toast.success(\`Buscando “\${values.term}”\`);
      }}
    />
  );
}
`,c=`import { useState } from "react";
import { Button, SearchField, type SearchItem } from "@geminexus/reactify";

import { searchCatalog } from "./catalogo";

// Com o campo vazio, o painel abre no foco com as buscas recentes; o Tab
// leva ao "Limpar" do cabeçalho, que pede confirmação na mesma linha.
export default function RecentSearches() {
  const [text, setText] = useState("");
  const [recent, setRecent] = useState(["caneca térmica", "luminária", "vaso"]);
  const [confirming, setConfirming] = useState(false);
  const empty = text.trim() === "";
  // Vazio: as buscas recentes, num grupo; com texto, os nomes do catálogo.
  const items: (SearchItem | string)[] = empty
    ? recent.map((term) => ({ id: term, label: term, group: "Buscas recentes", removable: true }))
    : searchCatalog(text).map((hit) => hit.name);

  return (
    <SearchField
      className="w-full max-w-md"
      label="Buscar no catálogo"
      classNames={{ label: "sr-only" }}
      variant="underlined"
      openOnFocus
      value={text}
      onChange={(next) => setText(next ?? "")}
      items={items}
      onItemRemove={(item) =>
        typeof item !== "string" && setRecent((list) => list.filter((t) => t !== item.id))
      }
      onSubmit={(term) =>
        setRecent((list) => [term, ...list.filter((t) => t !== term)].slice(0, 5))
      }
      // #region cabecalho
      popupHeader={
        empty && recent.length > 0
          ? ({ focusInput }) =>
              confirming ? (
                <>
                  <span className="mr-auto text-muted-foreground">Apagar o histórico?</span>
                  <Button size="sm" variant="text" onClick={() => setConfirming(false)}>
                    Cancelar
                  </Button>
                  <Button
                    size="sm"
                    variant="text"
                    color="destructive"
                    onClick={() => {
                      setRecent([]);
                      setConfirming(false);
                      focusInput();
                    }}
                  >
                    Apagar
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant="text"
                  className="ml-auto"
                  onClick={() => setConfirming(true)}
                >
                  Limpar histórico
                </Button>
              )
          : undefined
      }
      // #endregion
    />
  );
}
`,l=`import { useEffect, useState } from "react";
import { Avatar, SearchField } from "@geminexus/reactify";
import { Package } from "lucide-react";

import { searchCatalog, type CatalogHit } from "./catalogo";

// As sugestões vêm da "API" 600 ms depois da pausa na digitação; Enter busca o
// texto, e cada sugestão leva à página do produto ou da marca.
export default function CatalogSearch() {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<CatalogHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState<string>();

  useEffect(() => {
    if (query === "") {
      setHits([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      setHits(searchCatalog(query));
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {/* #region sugestoes */}
      <SearchField
        label="Buscar no catálogo"
        placeholder="Produto ou marca"
        onQueryChange={setQuery}
        loading={loading}
        items={hits}
        render={(hit) => ({
          id: hit.id,
          label: hit.name,
          description:
            hit.kind === "brand"
              ? hit.detail
              : \`\${hit.detail} · \${hit.stock ? \`\${hit.stock} em estoque\` : "sem estoque"}\`,
          media:
            hit.kind === "brand" ? (
              <Avatar name={hit.name} size="sm" alt="" />
            ) : (
              <Package aria-hidden />
            ),
          href: hit.kind === "brand" ? \`#marcas/\${hit.id}\` : \`#produtos/\${hit.id}\`,
          group: hit.kind === "brand" ? "Marcas" : "Produtos",
        })}
        onSubmit={setSearched}
      />
      {/* #endregion */}
      <p className="m-0 text-meta text-muted-foreground">
        {searched
          ? \`Buscou “\${searched}”.\`
          : "Digite “ca” e aperte Enter, ou escolha uma sugestão."}
      </p>
    </div>
  );
}
`,u=i(),d=[`caneca esmaltada`,`caneca térmica`,`cafeteira italiana`,`jogo de facas`];function f(e){return(0,u.jsx)(t,{...e,className:`w-72 max-w-full`,label:`Buscar produtos`,items:d,filter:!0,onSubmit:()=>{}})}var p=r({name:`SearchField`,slug:`search-field`,category:`formulario`,summary:`Busca de texto livre com sugestões: Enter busca o que foi digitado, e as sugestões são atalhos (link, ação ou preencher e buscar).`,thumbnail:(0,u.jsx)(t,{className:`w-72`,label:`Buscar no catálogo`,defaultValue:`caneca`}),thumbnailScale:.75,usage:{component:f,codeProps:{label:`"Buscar produtos"`,items:`suggestions`,filter:`true`,onSubmit:"(text) => navigate(`/busca?q=${encodeURIComponent(text)}`)"},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`filled`,`underlined`]},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`],initial:`default`},{prop:`loading`,kind:`switch`},{prop:`readonly`,kind:`switch`},{prop:`disabled`,kind:`switch`}]},api:[`SearchField`],members:[{name:`Highlight`,text:"O termo em destaque fora do campo, sem caixa nem acento: “cafe” marca “Café”. Para outro desenho, `highlightMatch` de `helpers` devolve os trechos.",example:n(`search-field-destaque`,{"destaque.tsx":o,"catalogo.ts":a}),thumbnail:(0,u.jsx)(`p`,{className:`m-0 w-60 text-body`,children:(0,u.jsx)(e,{text:`Caneca esmaltada 350 ml`,query:`cane`})}),thumbnailScale:.9}],guide:{props:[{title:`Sugestões do servidor`,text:"O app busca as sugestões: `onQueryChange` sai depois da pausa na digitação (`debounce`, padrão do `KitDefaults.SearchField`), `loading` liga o traço e o “Buscando…”, e `items` traz o resultado. Com `render`, o registro da API vira a sugestão (rótulo, descrição, `media`, `href` e `group`); o termo sai destacado no rótulo. Enter sem sugestão destacada chama `onSubmit` com o texto. A sugestão com `href` é o link e fecha o painel; sem `href`, vai ao `onSelect(item)`; sem `onSelect`, preenche o campo e vai ao `onSubmit`. O texto digitado nunca é reescrito ao fechar o painel. `emptyText` troca o texto do painel sem sugestões: use-o também quando a busca delas falha.",example:n(`search-field-sugestoes`,{"sugestoes.tsx":l,"catalogo.ts":a})},{title:`No formulário`,text:'No `FormBuilder`, `type: "search"` guarda o texto e o Enter sem sugestão destacada envia o formulário. A sugestão escolhida (texto, sem `onSelect`) preenche o campo; o envio segue com o botão ou o Enter.',example:n(`search-field-formulario`,{"formulario.tsx":s})},{title:`Cabeçalho e rodapé do painel`,text:'`popupHeader` e `popupFooter` ficam fixos em volta da lista e entram no Tab depois do campo. Em função, recebem `{ value, close, clear, focusInput }` para agir no campo. A sugestão com `removable` ganha um X, e a tecla Delete tira a destacada: as duas chamam `onItemRemove(item)`, e o app a tira de `items`. Aqui, com o campo vazio, as buscas recentes e o “Limpar histórico”, no sublinhado (`variant="underlined"`) com o rótulo só para o leitor de tela.',example:n(`search-field-recentes`,{"recentes.tsx":c,"catalogo.ts":a})}],examples:[]},a11y:{keys:[{keys:[`↓`,`↑`],action:`Abre o painel e anda entre as sugestões.`},{keys:[`Enter`],action:`Sem sugestão destacada, busca o texto; com uma destacada, a escolhe.`},{keys:[`Delete`],action:"Com uma sugestão `removable` destacada e o cursor no fim do texto, tira a sugestão da lista."},{keys:[`Esc`],action:`Fecha o painel; com ele fechado, apaga o texto.`},{keys:[`Tab`],action:"Com `popupHeader` ou `popupFooter`, vai às ações do painel aberto; senão, sai do campo e fecha o painel."}],notes:['O campo é um `combobox` de `type="search"`; sem `label`, o nome é “Buscar”. A lista é um `listbox`, e cada grupo, um `group` com o nome dele.',"A sugestão desabilitada com texto em `disabled` lê o motivo como descrição.",`A contagem de sugestões é anunciada depois da pausa na digitação; o “Buscando…” e o vazio ficam numa região de status do painel.`,'As sugestões têm 44px de altura mínima abaixo de `md` e 32px a partir dele; com `density="comfortable"` no campo, ficam mais altas.',"O X da sugestão `removable` é para o ponteiro e o toque; o leitor de tela recebe o atalho Delete na opção, e a nova contagem é anunciada. Num aparelho só de toque, com leitor de tela, dê também um “Limpar” no `popupHeader`.",'`backdrop="content"` desfoca só o conteúdo do `AppShell` em volta, com o campo na `AppBar`; o toque no fundo fecha o painel sem acionar o que está por baixo.',"`onOpenChange` relata o pedido de abrir ou fechar; o aberto de fato sai em `data-open` na moldura (o painel sem nada a mostrar fica fechado)."]},related:[`AutocompleteField`,`CommandPalette`,`TableFilters`],whenToUse:`Use quando o texto digitado é a busca (Enter procura) e as sugestões são atalhos.

- Para escolher um valor de uma lista, use o **AutocompleteField**.
- Para buscar ações e páginas do app num atalho de teclado, use a **CommandPalette**.
- Para filtrar uma tabela, use os **TableFilters**.`});export{p as default};