import{n as e,t}from"./breadcrumbs-DojPRH-s.js";import{t as n}from"./house-C1shAYBU.js";import{r,t as i}from"./define-D4OSswxm.js";import{t as a}from"./trilhas-BQiW6Ukn.js";import{On as o}from"./base-ui-BfAuwm1M.js";var s=`// As seções do catálogo, cada uma com o caminho, o nome e as seções de dentro.
export interface Section {
  path: string;
  name: string;
  subsections: string[];
  productCount?: number;
}

export const sections: Record<string, Section> = {
  "/catalogo": {
    path: "/catalogo",
    name: "Catálogo",
    subsections: ["/catalogo/casa", "/catalogo/escritorio"],
  },
  "/catalogo/casa": {
    path: "/catalogo/casa",
    name: "Casa e cozinha",
    subsections: ["/catalogo/casa/utensilios", "/catalogo/casa/mesa-posta"],
  },
  "/catalogo/casa/utensilios": {
    path: "/catalogo/casa/utensilios",
    name: "Utensílios",
    subsections: [],
    productCount: 148,
  },
  "/catalogo/casa/mesa-posta": {
    path: "/catalogo/casa/mesa-posta",
    name: "Mesa posta",
    subsections: [],
    productCount: 63,
  },
  "/catalogo/escritorio": {
    path: "/catalogo/escritorio",
    name: "Escritório",
    subsections: ["/catalogo/escritorio/papelaria"],
  },
  "/catalogo/escritorio/papelaria": {
    path: "/catalogo/escritorio/papelaria",
    name: "Papelaria",
    subsections: [],
    productCount: 312,
  },
};

/** Os níveis da raiz até a seção aberta: cada prefixo do caminho é uma seção. */
export function trailTo(path: string) {
  const segments = path.split("/").filter(Boolean);
  return segments.map((_, index) => sections[\`/\${segments.slice(0, index + 1).join("/")}\`]);
}
`,c=`import { Breadcrumbs } from "@geminexus/reactify";
import { FileTextIcon, HouseIcon, TruckIcon } from "lucide-react";

export default function WithIcons() {
  return (
    <Breadcrumbs
      items={[
        { label: "Início", href: "/inicio", icon: <HouseIcon aria-hidden /> },
        { label: "Entregas", href: "/entregas", icon: <TruckIcon aria-hidden /> },
        { label: "Entrega ENT-3107", icon: <FileTextIcon aria-hidden /> },
      ]}
    />
  );
}
`,l=`import {
  Breadcrumbs,
  Button,
  KitProvider,
  useFormat,
  type LinkRenderer,
} from "@geminexus/reactify";
import { ChevronRightIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { sections, trailTo } from "./catalogo";

export default function NavigateByTrail() {
  const [path, setPath] = useState("/catalogo/casa/utensilios");
  const { formatCount } = useFormat();
  // #region link
  // O link do app: aqui ele troca o caminho; no seu app, é o \`Link\` do router.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          event.preventDefault();
          setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  // #endregion
  const trail = trailTo(path);
  const current = sections[path];
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <div className="flex w-full flex-col gap-4">
        {/* #region trilha */}
        <Breadcrumbs
          items={trail.map((section) => ({ label: section.name, href: section.path }))}
        />
        {/* #endregion */}
        <h3 className="text-heading">{current.name}</h3>
        {current.subsections.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {current.subsections.map((subsection) => (
              <Button
                key={subsection}
                variant="outlined"
                appendIcon={<ChevronRightIcon aria-hidden />}
                onClick={() => setPath(subsection)}
              >
                {sections[subsection].name}
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-body text-muted-foreground">
            <span className="tabular-nums">{formatCount(current.productCount ?? 0)}</span> produtos
            nesta seção. Volte pela trilha.
          </p>
        )}
      </div>
    </KitProvider>
  );
}
`,u=`import { Breadcrumbs } from "@geminexus/reactify";

export default function LevelWithoutLink() {
  return (
    <Breadcrumbs
      items={[
        { label: "Estoque", href: "/estoque" },
        // Seção sem página própria: vira texto, sem link.
        { label: "Depósito Norte" },
        { label: "Prateleira B-12", href: "/estoque/prateleiras/b-12" },
        { label: "Caixa 0458" },
      ]}
    />
  );
}
`,d=`import { Breadcrumbs, Chip } from "@geminexus/reactify";

export default function PropsPerLevel() {
  return (
    <Breadcrumbs
      items={[
        { label: "Pedidos", href: "/pedidos" },
        {
          label: (
            <span className="inline-flex items-center gap-2">
              Mercado Central <Chip density="compact">VIP</Chip>
            </span>
          ),
          textValue: "Mercado Central",
          href: "/pedidos/mercado-central",
        },
        { label: "Pedido PED-1042" },
      ]}
      // O \`data-level\` marca cada nível; no seu app, \`onPointerEnter\` pré-carrega a rota.
      itemProps={(_item, { index }) => ({ "data-level": String(index) })}
    />
  );
}
`,f=`import { Breadcrumbs } from "@geminexus/reactify";

import { productTrail } from "./trilhas";

export default function Collapsed() {
  // Seis níveis, quatro à vista: o primeiro, o "…" e os três últimos.
  return <Breadcrumbs items={productTrail} maxItems={4} />;
}
`,p=`import { Breadcrumbs } from "@geminexus/reactify";

export default function CustomSeparator() {
  return (
    <Breadcrumbs
      items={[
        { label: "Clientes", href: "/clientes" },
        { label: "Mercado Central", href: "/clientes/mercado-central" },
        { label: "Pedido PED-1042" },
      ]}
      // #region slot
      slots={{ separator: <span aria-hidden>/</span> }}
      // #endregion
    />
  );
}
`,m=`import { Breadcrumbs } from "@geminexus/reactify";

export default function LongTexts() {
  return (
    <div className="w-full max-w-md">
      <Breadcrumbs
        items={[
          { label: "Fornecedores", href: "/fornecedores" },
          {
            label: "Distribuidora Paulista de Utilidades Domésticas e Embalagens",
            href: "/fornecedores/218",
          },
          { label: "Fatura FAT-2026-0931 com revisão manual das divergências de frete" },
        ]}
      />
    </div>
  );
}
`,h=`import type { BreadcrumbConfig } from "@geminexus/reactify";

// O caminho de um produto no catálogo, da raiz ao produto aberto.
export const productTrail: BreadcrumbConfig[] = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Casa e cozinha", href: "/catalogo/casa" },
  { label: "Utensílios", href: "/catalogo/casa/utensilios" },
  { label: "Panelas", href: "/catalogo/casa/utensilios/panelas" },
  { label: "Antiaderentes", href: "/catalogo/casa/utensilios/panelas/antiaderentes" },
  { label: "Jogo de panelas 5 peças grafite" },
];
`,g=o();function _(e){return(0,g.jsx)(t,{...e,items:a})}var v=i({name:`Breadcrumbs`,slug:`breadcrumbs`,category:`navegacao`,summary:`A trilha até a página atual, a partir de links prontos. Recolhe o meio num menu quando é longa e mostra o nome inteiro do nível cortado.`,thumbnail:(0,g.jsx)(t,{items:[{label:`Clientes`,href:`/clientes`},{label:`Mercado Central`,href:`/clientes/mercado-central`},{label:`Pedido PED-1042`}]}),thumbnailScale:.65,usage:{component:_,codeProps:{items:`productTrail`},controls:[{prop:`maxItems`,kind:`switch`,label:`maxItems={4}`,on:{value:4,code:`4`}}]},api:[`Breadcrumbs`],anatomy:{parts:e,labels:{list:`Lista`,item:`Nível`,link:`Nível com link`,current:`Página atual`,separator:`Separador`,icon:`Ícone do nível`,ellipsis:`Botão dos níveis ocultos (…)`},render:e=>(0,g.jsx)(t,{maxItems:3,classNames:e,items:[{label:`Início`,href:`/inicio`,icon:(0,g.jsx)(n,{"aria-hidden":!0})},{label:`Clientes`,href:`/clientes`},{label:`Mercado Central`,href:`/clientes/mercado-central`},{label:`Pedido PED-1042`}]})},guide:{props:[{title:`Trilha recolhida`,text:"Com `maxItems`, ficam à vista o primeiro nível, o botão `…` e os últimos `maxItems - 1`; o botão abre um menu com os links do meio. O mínimo é 2.",example:r(`breadcrumbs-recolhida`,{"recolhida.tsx":f,"trilhas.ts":h})},{title:`Com ícones`,text:"`icon` vai antes do rótulo, dentro do mesmo link. É decorativo: o nome acessível segue o `label`.",example:r(`breadcrumbs-com-icones`,{"com-icones.tsx":c})},{title:`Nível sem link`,text:"Um nível do meio sem `href` (uma seção sem página própria) vira texto, sem hover nem cursor de link. O último nível é sempre a página atual e ignora o `href`.",example:r(`breadcrumbs-nivel-sem-link`,{"nivel-sem-link.tsx":u})},{title:`Textos longos`,text:`Cada nível com link corta em 192px; a página atual só corta quando não cabe na linha, e a trilha quebra antes de cortar. O nível cortado abre o nome inteiro num tooltip no mouse e no foco.`,example:r(`breadcrumbs-textos-longos`,{"textos-longos.tsx":m})},{title:`Rótulo em nó e props por nível`,text:"`label` aceita um nó (ícone, selo); passe `textValue` para o nome acessível e a dica do corte. `itemProps(item, { index, current })` põe eventos, `data-*` e classe no elemento de cada nível (pré-carregar a rota no hover); o `aria-current` continua do kit.",example:r(`breadcrumbs-props-por-nivel`,{"props-por-nivel.tsx":d})}],slots:[{title:`Separador`,text:"O slot `separator` troca o separador entre os níveis; em função, recebe `{ index }` e o padrão. Para trocar em todo o kit, use `icons.separator` no `KitProvider`. O slot `level` troca o nível inteiro (link, página atual ou texto), recebe `{ item, index, current }` e `renderDefault` para embrulhar o do kit; os níveis do menu do `…` ficam fora.",example:r(`breadcrumbs-separador`,{"separador.tsx":p})}],examples:[{title:`Navegar pela trilha`,text:"Cada nível é o link do app: o `linkRenderer` do `KitProvider` desenha o `<a>` (no seu app, o `Link` do router). Entre numa seção e volte pela trilha.",example:r(`breadcrumbs-navegar-pela-trilha`,{"navegar-pela-trilha.tsx":l,"catalogo.ts":s},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:"Passa pelos links da trilha e pelo botão `…`."},{keys:[`Enter`,`Espaço`],action:"No botão `…`, abre o menu dos níveis ocultos."},{keys:[`Esc`],action:"Fecha o menu e devolve o foco ao `…`."}],notes:["A trilha é um `nav` com nome (“Trilha de navegação”, das `messages`).",'A página atual traz `aria-current="page"`; o nível do meio sem link não traz.',"O botão `…` diz quantos níveis esconde (“Mostrar 3 níveis ocultos”)."]},related:[`Page`,`Tabs`],whenToUse:`Use em hierarquias de dois ou mais níveis (cliente e pedido, seção e produto).

- Na página de primeiro nível, não há para onde voltar: deixe sem trilha.
- Para seções irmãs da mesma página, use as **Tabs**.`});export{v as default};