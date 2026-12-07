import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-BPsh7KBR.js";import{n as i,t as a}from"./details-CFsyAnrR.js";import{t as o}from"./doc-example-5E_SVwDw.js";var s=t(),c=`import {
  Col,
  List,
  Pagination,
  Row,
  SelectField,
  TextField,
  useCollection,
  useFormat,
} from "@geminexus/reactify";

import { catalog, type Product } from "./produtos";

// #region options
// Fora do render: o mesmo objeto a cada render.
const catalogOptions = {
  // "Mais vendidos" não é um campo: é uma ordem própria do catálogo.
  sortBy: { bestSellers: (a: Product, b: Product) => b.sold - a.sold },
  search: { keys: ["name", "category"] },
  defaultState: { pageSize: 6, sort: { id: "bestSellers", desc: false } },
} as const;
// #endregion

const sorts = [
  { value: "bestSellers", label: "Mais vendidos" },
  { value: "price", label: "Menor preço" },
  { value: "name", label: "Nome (A–Z)" },
];

export default function ProductCatalog() {
  const { formatNumber, formatCount } = useFormat();
  // #region collection
  const products = useCollection(catalog, catalogOptions);
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4">
      <Row gap="sm">
        <Col cols={12} sm={8}>
          <TextField
            label="Buscar produto"
            placeholder="Nome ou categoria"
            value={products.state.search ?? ""}
            onChange={(text) => products.setSearch(text ?? "")}
          />
        </Col>
        <Col cols={12} sm={4}>
          <SelectField
            label="Ordenar por"
            options={sorts}
            value={products.state.sort?.id ?? "bestSellers"}
            onChange={(id) => products.setSort({ id: id ?? "bestSellers", desc: false })}
          />
        </Col>
      </Row>
      <List
        layout="grid"
        label="Produtos"
        items={products.items}
        empty={{ title: "Nenhum produto encontrado", description: "Tente outro nome." }}
        render={(product) => ({
          id: product.id,
          title: product.name,
          description: product.category,
          details: (
            <>
              <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
              <span className="tabular-nums">{formatCount(product.sold)} vendidos</span>
            </>
          ),
        })}
      />
      {products.pageCount > 1 && (
        <Pagination
          page={products.page}
          pageCount={products.pageCount}
          onPageChange={products.setPage}
        />
      )}
    </div>
  );
}
`,l=`import {
  ButtonToggle,
  TextField,
  applyMask,
  maskPresets,
  unmask,
  type MaskPreset,
} from "@geminexus/reactify";
import { useState } from "react";

const presetLabels = {
  cpf: "CPF",
  cnpj: "CNPJ",
  phone: "Telefone",
  cep: "CEP",
} satisfies Record<MaskPreset, string>;

// Um valor de amostra por preset; o CNPJ alfanumérico mostra as letras em maiúscula.
const samples = {
  cpf: "52998224725",
  cnpj: "12abc34501de35",
  phone: "31987654321",
  cep: "30130100",
} satisfies Record<MaskPreset, string>;

export default function MaskHelpers() {
  const [preset, setPreset] = useState<MaskPreset>("cnpj");
  const [typed, setTyped] = useState<string | undefined>(samples.cnpj);
  const value = typed ?? "";
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ButtonToggle
        label="Preset"
        mandatory
        value={[preset]}
        onValueChange={([next]) => {
          if (!next) return;
          setPreset(next as MaskPreset);
          setTyped(samples[next as MaskPreset]);
        }}
        items={maskPresets.map((item) => ({ value: item, label: presetLabels[item] }))}
      />
      <TextField label="Texto digitado" value={typed} onChange={setTyped} />
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">applyMask</dt>
        <dd className="m-0 font-mono">{applyMask(value, preset)}</dd>
        <dt className="text-muted-foreground">unmask</dt>
        <dd className="m-0 font-mono">{unmask(value, preset)}</dd>
      </dl>
    </div>
  );
}
`,u=`export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  /** Unidades vendidas no mês: a ordem "mais vendidos". */
  sold: number;
}

export const catalog: Product[] = [
  { id: "p01", name: "Café torrado em grãos 250 g", category: "Cafés", price: 38.9, sold: 412 },
  { id: "p02", name: "Café moído extraforte 500 g", category: "Cafés", price: 29.5, sold: 655 },
  { id: "p03", name: "Caneca de cerâmica 350 ml", category: "Utensílios", price: 54, sold: 98 },
  { id: "p04", name: "Filtro de papel nº 102", category: "Acessórios", price: 12.5, sold: 870 },
  { id: "p05", name: "Prensa francesa 600 ml", category: "Utensílios", price: 149, sold: 41 },
  { id: "p06", name: "Moedor manual de café", category: "Utensílios", price: 219, sold: 27 },
  {
    id: "p07",
    name: "Garrafa térmica de inox 1 l",
    category: "Utensílios",
    price: 129.9,
    sold: 133,
  },
  { id: "p08", name: "Chá-mate tostado 250 g", category: "Chás", price: 14.9, sold: 302 },
  { id: "p09", name: "Açúcar demerara 1 kg", category: "Mercearia", price: 9.8, sold: 520 },
  { id: "p10", name: "Biscoito amanteigado 200 g", category: "Mercearia", price: 11.9, sold: 377 },
  { id: "p11", name: "Coador de pano com cabo", category: "Acessórios", price: 18, sold: 64 },
  { id: "p12", name: "Chaleira de bico fino 1 l", category: "Utensílios", price: 189, sold: 19 },
];
`,d={toc:[{id:`máscaras`,title:`Máscaras`,level:2},{id:`os-quatro-presets`,title:`Os quatro presets`,level:3},{id:`motor-de-dados`,title:`Motor de dados`,level:2},{id:`catálogo-com-busca-ordem-e-página`,title:`Catálogo com busca, ordem e página`,level:3},{id:`estado-e-edição`,title:`Estado e edição`,level:2},{id:`erro-navegação-classes`,title:`Erro, navegação, classes`,level:2}]};function f(e){let t={a:`a`,code:`code`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(t.p,{children:[`O que o kit usa por dentro e serve ao app sai de um lugar só: `,(0,s.jsx)(t.code,{children:`@geminexus/reactify/helpers`}),` (e a raiz do pacote). O que não está lá é interno e pode mudar sem aviso.`]}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Área`}),(0,s.jsx)(t.th,{children:`O que tem`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Máscaras`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`applyMask`}),`, `,(0,s.jsx)(t.code,{children:`unmask`}),`, `,(0,s.jsx)(t.code,{children:`maskPresets`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.a,{href:`/recursos/validacao`,children:`Validação`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`rules`}),`, `,(0,s.jsx)(t.code,{children:`createKitErrorMap`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.a,{href:`/recursos/idioma-e-formatacao`,children:`Formatação`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useFormat`}),`, `,(0,s.jsx)(t.code,{children:`formatNumber`}),`, `,(0,s.jsx)(t.code,{children:`formatDate`}),`, `,(0,s.jsx)(t.code,{children:`formatCount`}),`, `,(0,s.jsx)(t.code,{children:`formatBytes`}),`, `,(0,s.jsx)(t.code,{children:`formatMoney`}),`, `,(0,s.jsx)(t.code,{children:`parseMoney`}),`, `,(0,s.jsx)(t.code,{children:`compareText`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Datas digitadas`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`dateInputFormat`}),`, `,(0,s.jsx)(t.code,{children:`formatDateInput`}),`, `,(0,s.jsx)(t.code,{children:`parseDateInput`}),`, `,(0,s.jsx)(t.code,{children:`toLocalDate`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.a,{href:`/recursos/breakpoints-e-responsividade`,children:`Breakpoints`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useDisplay`}),`, `,(0,s.jsx)(t.code,{children:`useBreakpoint`}),`, `,(0,s.jsx)(t.code,{children:`useContainerDisplay`}),`, `,(0,s.jsx)(t.code,{children:`useResponsiveValue`}),`, `,(0,s.jsx)(t.code,{children:`useResponsiveClasses`}),`, `,(0,s.jsx)(t.code,{children:`hideClass`}),`…`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Motor de dados`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useCollection`}),` e as funções puras (`,(0,s.jsx)(t.code,{children:`queryItems`}),`, `,(0,s.jsx)(t.code,{children:`sortItems`}),`…)`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Estado e edição`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useControllableState`}),`, `,(0,s.jsx)(t.code,{children:`useDraft`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Erro e navegação`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`errorStatus`}),`, `,(0,s.jsx)(t.code,{children:`errorDetail`}),`, `,(0,s.jsx)(t.code,{children:`findActiveNavId`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Classes e movimento`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`cn`}),`, `,(0,s.jsx)(t.code,{children:`listItemPresence`})]})]})]})]}),`
`,(0,s.jsx)(t.h2,{id:`máscaras`,children:`Máscaras`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`applyMask(valor, preset)`}),` formata e `,(0,s.jsx)(t.code,{children:`unmask(valor, preset)`}),` devolve só o que caiu nos tokens. Os presets são `,(0,s.jsx)(t.code,{children:`cpf`}),`, `,(0,s.jsx)(t.code,{children:`cnpj`}),`, `,(0,s.jsx)(t.code,{children:`phone`}),` e `,(0,s.jsx)(t.code,{children:`cep`}),`; o CNPJ aceita letras nas 12 primeiras posições e as põe em maiúscula. O campo de texto usa o mesmo preset em `,(0,s.jsx)(t.code,{children:`mask`}),`.`]}),`
`,(0,s.jsx)(o,{title:`Os quatro presets`,example:r(`utilitarios-mascaras`,{"mascaras.tsx":l}),id:`os-quatro-presets`}),`
`,(0,s.jsx)(t.h2,{id:`motor-de-dados`,children:`Motor de dados`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`useCollection(itens, opções)`}),` busca, ordena e pagina em memória: é o mesmo motor do modo cliente da `,(0,s.jsx)(t.code,{children:`DataTable`}),`. A `,(0,s.jsx)(t.code,{children:`List`}),` só mostra; o app compõe o motor com os campos, a `,(0,s.jsx)(t.code,{children:`List`}),` e a `,(0,s.jsx)(t.code,{children:`Pagination`}),`. A busca ignora caixa e acento ("cafe" acha "Café").`]}),`
`,(0,s.jsx)(o,{title:`Catálogo com busca, ordem e página`,example:r(`utilitarios-catalogo`,{"catalogo.tsx":c,"produtos.ts":u}),id:`catálogo-com-busca-ordem-e-página`}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// Fora do render: o mesmo objeto a cada render.
const catalogOptions = {
  // "Mais vendidos" não é um campo: é uma ordem própria do catálogo.
  sortBy: { bestSellers: (a: Product, b: Product) => b.sold - a.sold },
  search: { keys: ["name", "category"] },
  defaultState: { pageSize: 6, sort: { id: "bestSellers", desc: false } },
} as const;
`})}),`
`,(0,s.jsxs)(t.p,{children:[`Sem `,(0,s.jsx)(t.code,{children:`fields`}),`, o motor lê as propriedades do item. Ele devolve a página (`,(0,s.jsx)(t.code,{children:`items`}),`), `,(0,s.jsx)(t.code,{children:`filtered`}),`, `,(0,s.jsx)(t.code,{children:`total`}),`, `,(0,s.jsx)(t.code,{children:`page`}),`, `,(0,s.jsx)(t.code,{children:`pageCount`}),`, o `,(0,s.jsx)(t.code,{children:`state`}),` e os setters (`,(0,s.jsx)(t.code,{children:`setPage`}),`, `,(0,s.jsx)(t.code,{children:`setPageSize`}),`, `,(0,s.jsx)(t.code,{children:`setSort`}),`, `,(0,s.jsx)(t.code,{children:`setFilters`}),`, `,(0,s.jsx)(t.code,{children:`setSearch`}),`; os quatro últimos voltam à página 1). `,(0,s.jsx)(t.code,{children:`manual: true`}),` só guarda o estado, para a página que vem do servidor (com `,(0,s.jsx)(t.code,{children:`total`}),`). O tamanho padrão da página vem do `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` (`,(0,s.jsx)(t.code,{children:`Collection: { pageSize }`}),`, padrão 10).`]}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Sem React`}),(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`filterItems`}),`, `,(0,s.jsx)(t.code,{children:`searchItems`}),`, `,(0,s.jsx)(t.code,{children:`sortItems`}),`, `,(0,s.jsx)(t.code,{children:`paginateItems`}),` e `,(0,s.jsx)(t.code,{children:`queryItems`}),` fazem o mesmo, puras, e recebem o `,(0,s.jsx)(t.code,{children:`locale`}),`: para um script, um teste ou o servidor.`]})]}),`
`,(0,s.jsx)(t.h2,{id:`estado-e-edição`,children:`Estado e edição`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useControllableState({ value, defaultValue, onChange, name })`})}),`: o estado que aceita os dois modos, controlado por `,(0,s.jsx)(t.code,{children:`value`}),` ou não controlado por `,(0,s.jsx)(t.code,{children:`defaultValue`}),`. É o contrato de toda peça do kit; use na peça própria.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useDraft(valorSalvo)`})}),`: o rascunho de um valor salvo para editar fora do `,(0,s.jsx)(t.code,{children:`FormBuilder`}),`, com a `,(0,s.jsx)(t.code,{children:`SaveBar`}),`. Devolve `,(0,s.jsx)(t.code,{children:`draft`}),`, `,(0,s.jsx)(t.code,{children:`setDraft`}),`, `,(0,s.jsx)(t.code,{children:`dirty`}),`, `,(0,s.jsx)(t.code,{children:`reset()`}),` e `,(0,s.jsx)(t.code,{children:`commit(enviado)`}),`; o valor salvo novo vira a base, e o rascunho o segue só sem alteração pendente.`]}),`
`]}),`
`,(0,s.jsx)(t.h2,{id:`erro-navegação-classes`,children:`Erro, navegação, classes`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[(0,s.jsx)(t.code,{children:`errorStatus(erro)`}),` e `,(0,s.jsx)(t.code,{children:`errorDetail(erro)`})]}),`: o status HTTP e o detalhe do servidor, lidos por estrutura (`,(0,s.jsx)(t.code,{children:`status`}),`, `,(0,s.jsx)(t.code,{children:`problem.detail`}),`, `,(0,s.jsx)(t.code,{children:`detail`}),`), nunca pela `,(0,s.jsx)(t.code,{children:`message`}),` crua. É o que o `,(0,s.jsx)(t.code,{children:`QueryState`}),` mostra.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`findActiveNavId(nav, caminho)`})}),`: o `,(0,s.jsx)(t.code,{children:`id`}),` do item da navegação cujo `,(0,s.jsx)(t.code,{children:`href`}),` casa o caminho, o mesmo cálculo da `,(0,s.jsx)(t.code,{children:`Drawer`}),` e da `,(0,s.jsx)(t.code,{children:`BottomNav`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`toLocalDate(valor)`})}),`: `,(0,s.jsx)(t.code,{children:`Date`}),`, timestamp ou texto ISO; `,(0,s.jsx)(t.code,{children:`yyyy-MM-dd`}),` vira a meia-noite local, não UTC.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`cn(...)`})}),`: junta classes e resolve os conflitos do Tailwind, ciente da escala do kit. Use este, nunca o pacote `,(0,s.jsx)(t.code,{children:`cn`}),` direto.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`listItemPresence()`})}),`: as props de `,(0,s.jsx)(t.code,{children:`motion`}),` para um item de lista que entra e sai com fade; no movimento reduzido, a troca é direta.`]}),`
`]})]})}var p=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(f,{...e})}):f(e)});export{p as default,d as handle};