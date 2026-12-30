import{a as e}from"./components-CsAIZYM2.js";import{Nn as t}from"./base-ui-DhyQ_J3G.js";import{n}from"./lib-CfRc5yw9.js";import{r}from"./define-C6gg7Qwt.js";import{n as i,t as a}from"./details-DKWCI2QV.js";import{t as o}from"./doc-example-D3e4eLkC.js";var s=t(),c=`import {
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
`,u=`import { Chip, initials, useKit, useOnline } from "@geminexus/reactify";

const customers = ["Maria da Silva", "João Pedro Alves", "Mercado Central", "Érica Ônix"];

export default function NameAndNetwork() {
  const { locale } = useKit();
  const online = useOnline();
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Chip
        variant="tonal"
        color={online ? "success" : "warning"}
        density="compact"
        className="self-start"
      >
        {online ? "Com rede" : "Sem rede: as alterações ficam na fila"}
      </Chip>
      <table className="w-full text-body">
        <thead className="text-meta text-muted-foreground">
          <tr>
            <th className="pb-2 text-start font-medium">Cliente</th>
            <th className="pb-2 text-start font-medium">Iniciais</th>
            <th className="pb-2 text-start font-medium">max: 1</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((name) => (
            <tr key={name} className="border-t border-border">
              <td className="py-2">{name}</td>
              <td className="py-2">{initials(name, locale)}</td>
              <td className="py-2">{initials(name, locale, { max: 1 })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
`,d=`export interface Product {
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
`,f={toc:[{id:`máscaras`,title:`Máscaras`,level:2},{id:`os-quatro-presets`,title:`Os quatro presets`,level:3},{id:`motor-de-dados`,title:`Motor de dados`,level:2},{id:`catálogo-com-busca-ordem-e-página`,title:`Catálogo com busca, ordem e página`,level:3},{id:`estado-e-edição`,title:`Estado e edição`,level:2},{id:`interação`,title:`Interação`,level:2},{id:`cor`,title:`Cor`,level:2},{id:`medida-e-rota`,title:`Medida e rota`,level:2},{id:`erro-navegação-classes`,title:`Erro, navegação, classes`,level:2},{id:`rolagem-e-casca`,title:`Rolagem e casca`,level:2},{id:`nome-e-rede`,title:`Nome e rede`,level:2},{id:`iniciais-dos-clientes-e-o-estado-da-rede`,title:`Iniciais dos clientes e o estado da rede`,level:3}]};function p(e){let t={a:`a`,code:`code`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(t.p,{children:[`O que o kit usa por dentro e serve ao app sai de um lugar só: `,(0,s.jsx)(t.code,{children:`@geminexus/reactify/helpers`}),` (e a raiz do pacote). O que não está lá é interno e pode mudar sem aviso.`]}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Área`}),(0,s.jsx)(t.th,{children:`O que tem`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Máscaras`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`applyMask`}),`, `,(0,s.jsx)(t.code,{children:`unmask`}),`, `,(0,s.jsx)(t.code,{children:`maskPresets`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.a,{href:`/recursos/validacao`,children:`Validação`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`rules`}),`, `,(0,s.jsx)(t.code,{children:`createKitErrorMap`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.a,{href:`/recursos/idioma-e-formatacao`,children:`Formatação`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useFormat`}),`, `,(0,s.jsx)(t.code,{children:`formatNumber`}),`, `,(0,s.jsx)(t.code,{children:`formatDate`}),`, `,(0,s.jsx)(t.code,{children:`formatCount`}),`, `,(0,s.jsx)(t.code,{children:`formatBytes`}),`, `,(0,s.jsx)(t.code,{children:`formatPlural`}),`, `,(0,s.jsx)(t.code,{children:`formatMoney`}),`, `,(0,s.jsx)(t.code,{children:`parseMoney`}),`, `,(0,s.jsx)(t.code,{children:`compareText`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Datas digitadas`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`dateInputFormat`}),`, `,(0,s.jsx)(t.code,{children:`formatDateInput`}),`, `,(0,s.jsx)(t.code,{children:`parseDateInput`}),`, `,(0,s.jsx)(t.code,{children:`toLocalDate`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.a,{href:`/recursos/breakpoints-e-responsividade`,children:`Breakpoints`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useDisplay`}),`, `,(0,s.jsx)(t.code,{children:`useBreakpoint`}),`, `,(0,s.jsx)(t.code,{children:`useContainerDisplay`}),`, `,(0,s.jsx)(t.code,{children:`useResponsiveValue`}),`, `,(0,s.jsx)(t.code,{children:`useResponsiveClasses`}),`, `,(0,s.jsx)(t.code,{children:`hideClass`}),`…`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Motor de dados`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useCollection`}),` e as funções puras (`,(0,s.jsx)(t.code,{children:`queryItems`}),`, `,(0,s.jsx)(t.code,{children:`sortItems`}),`…)`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Estado e edição`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useControllableState`}),`, `,(0,s.jsx)(t.code,{children:`useDraft`}),`, `,(0,s.jsx)(t.code,{children:`useUnsavedChanges`}),`, `,(0,s.jsx)(t.code,{children:`useSingleValue`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Interação`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useCopy`}),`, `,(0,s.jsx)(t.code,{children:`useAnnounce`}),`, `,(0,s.jsx)(t.code,{children:`useDebouncedValue`}),`, `,(0,s.jsx)(t.code,{children:`useDebouncedCallback`}),`, `,(0,s.jsx)(t.code,{children:`useHaptic`}),`, `,(0,s.jsx)(t.code,{children:`haptic`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Medida e rota`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useElementMeasure`}),`, `,(0,s.jsx)(t.code,{children:`useHideClass`}),`, `,(0,s.jsx)(t.code,{children:`matchActivePath`}),`, `,(0,s.jsx)(t.code,{children:`isExternalHref`}),`, `,(0,s.jsx)(t.code,{children:`createLinkRenderer`}),`, `,(0,s.jsx)(t.code,{children:`splitHref`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Erro e navegação`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`errorStatus`}),`, `,(0,s.jsx)(t.code,{children:`errorDetail`}),`, `,(0,s.jsx)(t.code,{children:`findActiveNavId`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Classes e movimento`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`cn`}),`, `,(0,s.jsx)(t.code,{children:`listItemPresence`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Rolagem e casca`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`useInView`}),`, `,(0,s.jsx)(t.code,{children:`useShellGeometry`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Nome e rede`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`initials`}),`, `,(0,s.jsx)(t.code,{children:`useOnline`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:`Cor`}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`parseColor`}),`, `,(0,s.jsx)(t.code,{children:`formatColor`}),`, `,(0,s.jsx)(t.code,{children:`colorContrast`})]})]})]})]}),`
`,(0,s.jsx)(t.h2,{id:`máscaras`,children:`Máscaras`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`applyMask(valor, preset)`}),` formata e `,(0,s.jsx)(t.code,{children:`unmask(valor, preset)`}),` devolve só o que caiu nos tokens. Os presets são `,(0,s.jsx)(t.code,{children:`cpf`}),`, `,(0,s.jsx)(t.code,{children:`cnpj`}),`, `,(0,s.jsx)(t.code,{children:`phone`}),` e `,(0,s.jsx)(t.code,{children:`cep`}),`; o CNPJ aceita letras nas 12 primeiras posições e as põe em maiúscula. O campo de texto usa o mesmo preset em `,(0,s.jsx)(t.code,{children:`mask`}),`.`]}),`
`,(0,s.jsx)(o,{title:`Os quatro presets`,example:r(`utilitarios-mascaras`,{"mascaras.tsx":l}),id:`os-quatro-presets`}),`
`,(0,s.jsx)(t.h2,{id:`motor-de-dados`,children:`Motor de dados`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`useCollection(itens, opções)`}),` busca, ordena e pagina em memória: é o mesmo motor do modo cliente da `,(0,s.jsx)(t.code,{children:`DataTable`}),`. A `,(0,s.jsx)(t.code,{children:`List`}),` só mostra; o app compõe o motor com os campos, a `,(0,s.jsx)(t.code,{children:`List`}),` e a `,(0,s.jsx)(t.code,{children:`Pagination`}),`. A busca ignora caixa e acento ("cafe" acha "Café").`]}),`
`,(0,s.jsx)(o,{title:`Catálogo com busca, ordem e página`,example:r(`utilitarios-catalogo`,{"catalogo.tsx":c,"produtos.ts":d}),id:`catálogo-com-busca-ordem-e-página`}),`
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
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useSingleValue(valor, setValor)`})}),`: a seleção única em valor simples para os grupos que marcam em lista (`,(0,s.jsx)(t.code,{children:`ButtonToggle`}),`, `,(0,s.jsx)(t.code,{children:`ChipGroup`}),`). Devolve o `,(0,s.jsx)(t.code,{children:`value`}),` e o `,(0,s.jsx)(t.code,{children:`onValueChange`}),` prontos para espalhar na peça; o app guarda um valor só, com o tipo do próprio estado (uma união de textos volta tipada), e desmarcar entrega `,(0,s.jsx)(t.code,{children:`undefined`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useUnsavedChanges(dirty, { warnOnUnload, confirm })`})}),`: protege alterações não salvas. Enquanto `,(0,s.jsx)(t.code,{children:`dirty`}),` vale, o navegador pergunta antes de fechar ou recarregar a aba, e `,(0,s.jsx)(t.code,{children:`confirmLeave()`}),` abre a confirmação do kit antes de uma saída dentro do app (sem alteração, resolve `,(0,s.jsx)(t.code,{children:`true`}),` na hora). O kit não conhece o roteador: chame o `,(0,s.jsx)(t.code,{children:`confirmLeave`}),` no bloqueador dele (`,(0,s.jsx)(t.code,{children:`useBlocker`}),` do React Router, `,(0,s.jsx)(t.code,{children:`useBlocker`}),` do TanStack Router) e no botão de voltar. A `,(0,s.jsx)(t.a,{href:`/componentes/save-bar`,children:`SaveBar`}),` já liga o aviso do navegador sozinha.`]}),`
`]}),`
`,(0,s.jsx)(t.h2,{id:`interação`,children:`Interação`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useCopy({ timeout, announce, onError })`})}),`: copia pela área de transferência e devolve `,(0,s.jsx)(t.code,{children:`copy(texto)`}),` (resolve `,(0,s.jsx)(t.code,{children:`true`}),` ou `,(0,s.jsx)(t.code,{children:`false`}),`) e `,(0,s.jsx)(t.code,{children:`copied`}),`, que fica `,(0,s.jsx)(t.code,{children:`true`}),` pelo `,(0,s.jsx)(t.code,{children:`Timing.success`}),` (2000 ms). Anuncia `,(0,s.jsx)(t.code,{children:`messages.copied`}),` ao leitor de tela; com `,(0,s.jsx)(t.code,{children:`Button success={copied}`}),`, o botão já anuncia: passe `,(0,s.jsx)(t.code,{children:`announce: false`}),`. Na recusa (sem permissão, contexto inseguro), `,(0,s.jsx)(t.code,{children:`copied`}),` fica `,(0,s.jsx)(t.code,{children:`false`}),`, `,(0,s.jsx)(t.code,{children:`onError`}),` recebe o erro e o anúncio é `,(0,s.jsx)(t.code,{children:`messages.copyFailed`}),`. É o mesmo do botão de copiar do `,(0,s.jsx)(t.code,{children:`CodeBlock`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useAnnounce()`})}),`: devolve `,(0,s.jsx)(t.code,{children:`announce(texto, { politeness })`}),`, que fala pela região viva única do kit, montada pelo `,(0,s.jsx)(t.code,{children:`KitProvider`}),`. `,(0,s.jsx)(t.code,{children:`assertive`}),` interrompe a leitura: só para erro que pede ação. Use este em vez de montar um `,(0,s.jsx)(t.code,{children:`aria-live`}),` junto com o texto.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useDebouncedValue(valor, delay)`})}),` e `,(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useDebouncedCallback(fn, delay)`})}),`: a espera da digitação. O valor só muda, e a função só roda, depois da pausa; cada chamada reinicia a espera. A função tem identidade estável, `,(0,s.jsx)(t.code,{children:`cancel()`}),` e `,(0,s.jsx)(t.code,{children:`flush()`}),`, e a espera cai ao desmontar. Sem `,(0,s.jsx)(t.code,{children:`delay`}),`, vale o `,(0,s.jsx)(t.code,{children:`Timing.debounce`}),` (300 ms), o mesmo da busca do `,(0,s.jsx)(t.code,{children:`SearchField`}),`, do `,(0,s.jsx)(t.code,{children:`Autocomplete`}),` e do filtro de texto da `,(0,s.jsx)(t.code,{children:`DataTable`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useHaptic()`})}),` e `,(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`haptic(padrão, { patterns, enabled })`})}),`: vibram o aparelho. O padrão é um nome (`,(0,s.jsx)(t.code,{children:`tap`}),`, o padrão; `,(0,s.jsx)(t.code,{children:`double`}),`, `,(0,s.jsx)(t.code,{children:`triple`}),`, `,(0,s.jsx)(t.code,{children:`long`}),`; os do app em `,(0,s.jsx)(t.code,{children:`KitDefaults.Haptics.patterns`}),`) ou a série crua da Vibration API (`,(0,s.jsx)(t.code,{children:`20`}),`, `,(0,s.jsx)(t.code,{children:`[30, 40, 30]`}),`: vibra, pausa, vibra). Chame dentro do tratador de um gesto (`,(0,s.jsx)(t.code,{children:`onClick`}),`): o navegador ignora a vibração sem gesto recente. No Android, vai ao `,(0,s.jsx)(t.code,{children:`navigator.vibrate`}),`; no iOS 18+, que não tem essa API, o kit clica num switch escondido que dá o toque do sistema, um toque por trecho de vibração (`,(0,s.jsx)(t.code,{children:`long`}),` é um toque só, e os toques depois do primeiro podem ser ignorados); no desktop, não faz nada. Nunca lança, e o movimento reduzido não a desliga (`,(0,s.jsx)(t.code,{children:`Haptics.enabled: false`}),` desliga). O `,(0,s.jsx)(t.code,{children:`useHaptic`}),` liga a função ao `,(0,s.jsx)(t.code,{children:`KitDefaults.Haptics`}),`; o `,(0,s.jsx)(t.code,{children:`haptic`}),` puro recebe os nomes por argumento. Para o retorno de um botão, use o `,(0,s.jsx)(t.code,{children:`feedback`}),` do `,(0,s.jsx)(t.a,{href:`/componentes/button`,children:`Button`}),`.`]}),`
`]}),`
`,(0,s.jsx)(t.h2,{id:`cor`,children:`Cor`}),`
`,(0,s.jsxs)(t.p,{children:[`As funções do `,(0,s.jsx)(t.a,{href:`/componentes/campos-de-escolha`,children:`ColorField`}),`, puras e sem DOM.`]}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`parseColor(texto)`})}),`: lê hex (`,(0,s.jsx)(t.code,{children:`#1d4ed8`}),`, `,(0,s.jsx)(t.code,{children:`#18f`}),`, com alfa em `,(0,s.jsx)(t.code,{children:`#1d4ed880`}),`), `,(0,s.jsx)(t.code,{children:`rgb()`}),` e `,(0,s.jsx)(t.code,{children:`hsl()`}),`, com vírgulas ou espaços, e devolve `,(0,s.jsx)(t.code,{children:`{ r, g, b, a }`}),`; texto que não é uma dessas notações devolve `,(0,s.jsx)(t.code,{children:`undefined`}),`. Nome de cor, `,(0,s.jsx)(t.code,{children:`oklch()`}),` e `,(0,s.jsx)(t.code,{children:`var()`}),` são do navegador, não desta função.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`formatColor(cor, formato, { alpha })`})}),`: escreve a cor em `,(0,s.jsx)(t.code,{children:`hex`}),` (maiúsculo, o padrão), `,(0,s.jsx)(t.code,{children:`rgb`}),` ou `,(0,s.jsx)(t.code,{children:`hsl`}),`. O alfa só entra com `,(0,s.jsx)(t.code,{children:`alpha: true`}),` e quando é menor que 1.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`colorContrast(a, b)`})}),`: o contraste WCAG 2 entre duas cores opacas, de 1 a 21, em partes ou em texto. 4,5 é o AA do texto comum e 3, o do texto grande e dos controles: serve para avisar, numa tela de aparência, que a cor da marca escolhida não dá leitura.`]}),`
`]}),`
`,(0,s.jsx)(t.h2,{id:`medida-e-rota`,children:`Medida e rota`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useElementMeasure(alvo, medir, inicial, deps)`})}),`: uma medida do elemento, refeita a cada mudança de tamanho dele, com um observer dividido entre todos os usos. O estado só muda quando o valor muda: uma medida que devolve um nome ou um booleano não renderiza a cada pixel. É a base do `,(0,s.jsx)(t.code,{children:`useElementSize`}),` e do `,(0,s.jsx)(t.code,{children:`useContainerDisplay`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useHideClass(hide, rótulo)`})}),`: a classe do `,(0,s.jsx)(t.code,{children:`hide`}),` (`,(0,s.jsx)(t.code,{children:`true`}),` ou `,(0,s.jsx)(t.code,{children:`{ base, sm, md, lg, xl, mobile }`}),`) no escopo de breakpoint em vigor (tela ou contêiner) e com o breakpoint de celular do provider. É o que a prop `,(0,s.jsx)(t.code,{children:`hide`}),` das peças usa; para a função pura, sem React, há `,(0,s.jsx)(t.code,{children:`hideClass`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`matchActivePath(candidatos, caminho)`})}),`: o `,(0,s.jsx)(t.code,{children:`id`}),` do destino da página aberta entre `,(0,s.jsx)(t.code,{children:`{ id, href, exact, disabled }`}),` (`,(0,s.jsx)(t.code,{children:`PathCandidate`}),`): o `,(0,s.jsx)(t.code,{children:`href`}),` mais longo igual ao caminho ou prefixo dele por segmento inteiro (`,(0,s.jsx)(t.code,{children:`/pedidos`}),` casa `,(0,s.jsx)(t.code,{children:`/pedidos/42`}),`, não `,(0,s.jsx)(t.code,{children:`/pedidos-antigos`}),`). Desabilitado e link externo ficam de fora. É o cálculo do item ativo da navegação e das abas.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`isExternalHref(href)`})}),`: o destino sai do app (`,(0,s.jsx)(t.code,{children:`https:`}),`, `,(0,s.jsx)(t.code,{children:`mailto:`}),`, `,(0,s.jsx)(t.code,{children:`//host`}),`)? Decide pela forma do texto, igual no servidor e no cliente. Use este em vez de outra regex.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`createLinkRenderer(Link, { router, parseSearch, linkProps })`})}),`: o `,(0,s.jsx)(t.code,{children:`linkRenderer`}),` do `,(0,s.jsx)(t.code,{children:`KitProvider`}),` feito do `,(0,s.jsx)(t.code,{children:`Link`}),` do router, criado uma vez fora do componente. Destino interno vai pelo `,(0,s.jsx)(t.code,{children:`Link`}),`; o externo fica num `,(0,s.jsx)(t.code,{children:`<a>`}),`; as props do kit (classe, `,(0,s.jsx)(t.code,{children:`aria-current`}),`, `,(0,s.jsx)(t.code,{children:`data-*`}),`) chegam aos dois. `,(0,s.jsx)(t.code,{children:`router`}),` diz como o destino vira props: `,(0,s.jsx)(t.code,{children:`react-router`}),` (padrão, em `,(0,s.jsx)(t.code,{children:`to`}),`), `,(0,s.jsx)(t.code,{children:`next`}),` (em `,(0,s.jsx)(t.code,{children:`href`}),`) ou `,(0,s.jsx)(t.code,{children:`tanstack`}),` (`,(0,s.jsx)(t.code,{children:`to`}),`, `,(0,s.jsx)(t.code,{children:`search`}),` como objeto e `,(0,s.jsx)(t.code,{children:`hash`}),`; `,(0,s.jsx)(t.code,{children:`parseSearch`}),` troca a leitura da busca pela do seu router). Para outro router ou rota tipada, `,(0,s.jsx)(t.code,{children:`linkProps(href)`}),` devolve as props do destino.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`splitHref(href)`})}),`: parte um destino interno em `,(0,s.jsx)(t.code,{children:`{ path, search, hash }`}),` (a busca com o `,(0,s.jsx)(t.code,{children:`?`}),`, a âncora sem o `,(0,s.jsx)(t.code,{children:`#`}),`), sem ler a página. É o que o `,(0,s.jsx)(t.code,{children:`createLinkRenderer`}),` usa no `,(0,s.jsx)(t.code,{children:`tanstack`}),`.`]}),`
`]}),`
`,(0,s.jsx)(t.h2,{id:`erro-navegação-classes`,children:`Erro, navegação, classes`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[(0,s.jsx)(t.code,{children:`errorStatus(erro)`}),` e `,(0,s.jsx)(t.code,{children:`errorDetail(erro)`})]}),`: o status HTTP e o detalhe do servidor, lidos por estrutura (`,(0,s.jsx)(t.code,{children:`status`}),`, `,(0,s.jsx)(t.code,{children:`problem.detail`}),`, `,(0,s.jsx)(t.code,{children:`detail`}),`), nunca pela `,(0,s.jsx)(t.code,{children:`message`}),` crua. É o que o `,(0,s.jsx)(t.code,{children:`QueryState`}),` mostra.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`findActiveNavId(nav, caminho)`})}),`: o `,(0,s.jsx)(t.code,{children:`id`}),` do item da navegação cujo `,(0,s.jsx)(t.code,{children:`href`}),` casa o caminho, o mesmo cálculo da `,(0,s.jsx)(t.code,{children:`Drawer`}),` e da `,(0,s.jsx)(t.code,{children:`BottomNav`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`toLocalDate(valor)`})}),`: `,(0,s.jsx)(t.code,{children:`Date`}),`, timestamp ou texto ISO; `,(0,s.jsx)(t.code,{children:`yyyy-MM-dd`}),` vira a meia-noite local, não UTC.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`cn(...)`})}),`: junta classes e resolve os conflitos do Tailwind, ciente da escala do kit. Use este, nunca o pacote `,(0,s.jsx)(t.code,{children:`cn`}),` direto.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`listItemPresence()`})}),`: as props de `,(0,s.jsx)(t.code,{children:`motion`}),` para um item de lista que entra e sai com fade; no movimento reduzido, a troca é direta.`]}),`
`]}),`
`,(0,s.jsx)(t.h2,{id:`rolagem-e-casca`,children:`Rolagem e casca`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useInView(alvo, { rootMargin, threshold, once, enabled, onChange })`})}),`: se o elemento está na área visível do rolador da casca (o `,(0,s.jsx)(t.code,{children:`main`}),`, ou a tela fora dela). Renderiza só quando vira, e alvos com as mesmas opções dividem um observer. É a base da rolagem infinita da `,(0,s.jsx)(t.code,{children:`List`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useShellGeometry()`})}),`: `,(0,s.jsx)(t.code,{children:`scroller`}),` (o `,(0,s.jsx)(t.code,{children:`main`}),` que rola, ou `,(0,s.jsx)(t.code,{children:`null`}),` quando é o documento), `,(0,s.jsx)(t.code,{children:`scrollMode`}),`, `,(0,s.jsx)(t.code,{children:`insets`}),` (o que a app bar, a `,(0,s.jsx)(t.code,{children:`BottomNav`}),` e a área segura cobrem, em px), `,(0,s.jsx)(t.code,{children:`inShell`}),` e `,(0,s.jsx)(t.code,{children:`scrollToTop()`}),` (suave, instantâneo com movimento reduzido). Os mesmos números estão no CSS como `,(0,s.jsx)(t.code,{children:`--shell-top`}),`, `,(0,s.jsx)(t.code,{children:`--shell-bottom`}),`, `,(0,s.jsx)(t.code,{children:`--shell-left`}),` e `,(0,s.jsx)(t.code,{children:`--shell-right`}),`.`]}),`
`]}),`
`,(0,s.jsx)(t.h2,{id:`nome-e-rede`,children:`Nome e rede`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`initials(nome, locale, { max })`})}),`: o primeiro caractere (letra ou número) da primeira e da última palavra, em caixa alta no `,(0,s.jsx)(t.code,{children:`locale`}),` (`,(0,s.jsx)(t.code,{children:`initials("Maria da Silva", "pt-BR")`}),` dá `,(0,s.jsx)(t.code,{children:`"MS"`}),`; `,(0,s.jsx)(t.code,{children:`max: 1`}),` dá só `,(0,s.jsx)(t.code,{children:`"M"`}),`). Pula o que não é letra nem número e conta grafemas.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`useOnline()`})}),`: `,(0,s.jsx)(t.code,{children:`true`}),` com rede, pelo `,(0,s.jsx)(t.code,{children:`navigator.onLine`}),` e pelos eventos `,(0,s.jsx)(t.code,{children:`online`}),` e `,(0,s.jsx)(t.code,{children:`offline`}),`. No servidor e antes de hidratar, `,(0,s.jsx)(t.code,{children:`true`}),`. Não diz se o servidor responde: falha de requisição é do `,(0,s.jsx)(t.code,{children:`QueryState`}),`.`]}),`
`]}),`
`,(0,s.jsxs)(t.p,{children:[`O `,(0,s.jsx)(t.code,{children:`Avatar`}),` sem imagem já mostra as iniciais; o `,(0,s.jsx)(t.code,{children:`useOnline`}),` cabe no `,(0,s.jsx)(t.code,{children:`banner`}),` do `,(0,s.jsx)(t.code,{children:`AppShell`}),` para avisar a falta de rede.`]}),`
`,(0,s.jsx)(o,{title:`Iniciais dos clientes e o estado da rede`,example:r(`utilitarios-nome-e-rede`,{"nome-e-rede.tsx":u}),id:`iniciais-dos-clientes-e-o-estado-da-rede`})]})}var m=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(p,{...e})}):p(e)});export{m as default,f as handle};