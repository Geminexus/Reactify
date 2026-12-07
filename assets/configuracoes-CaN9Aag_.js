import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-BPsh7KBR.js";import{t as i}from"./doc-example-5E_SVwDw.js";var a=t(),o=`import { rules, type FormSection } from "@geminexus/reactify";
import { z } from "zod";

export const settingsSchema = z.object({
  storeName: z.string().min(3, "Informe o nome da loja."),
  taxId: rules.cnpj({ message: "Confira o CNPJ." }),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false, message: "Informe o telefone com DDD." }),
  freeShippingAbove: z.number().min(0).optional(),
  pickingDays: z.number({ error: "Informe o prazo." }).int().min(0).max(10, "Use até 10 dias."),
  storePickup: z.boolean(),
  paymentMethods: z.array(z.string()).min(1, "Aceite ao menos uma forma de pagamento."),
  maxInstallments: z.string(),
  notifyNewOrder: z.boolean(),
  notifyLowStock: z.boolean(),
});

export type StoreSettings = z.infer<typeof settingsSchema>;

export const settingsSections: FormSection<StoreSettings>[] = [
  {
    title: "Dados da loja",
    description: "Aparecem na nota fiscal e nos e-mails ao cliente.",
    fields: [
      { name: "storeName", type: "text", label: "Nome da loja", colSpan: { base: 12, md: 8 } },
      { name: "taxId", type: "text", label: "CNPJ", mask: "cnpj", colSpan: { base: 12, md: 4 } },
      {
        name: "email",
        type: "text",
        inputType: "email",
        label: "E-mail de atendimento",
        colSpan: { base: 12, md: 6 },
      },
      {
        name: "phone",
        type: "text",
        label: "Telefone",
        mask: "phone",
        colSpan: { base: 12, md: 6 },
      },
    ],
  },
  {
    title: "Entrega",
    fields: [
      {
        name: "freeShippingAbove",
        type: "currency",
        label: "Frete grátis acima de",
        hint: "Vazio, nenhum pedido tem frete grátis.",
        colSpan: { base: 12, md: 6 },
      },
      {
        name: "pickingDays",
        type: "number",
        label: "Prazo de separação",
        suffix: "dias úteis",
        min: 0,
        max: 10,
        colSpan: { base: 12, md: 6 },
      },
      { name: "storePickup", type: "switch", label: "Oferecer retirada na loja" },
    ],
  },
  {
    title: "Pagamento",
    fields: [
      {
        name: "paymentMethods",
        type: "checkbox",
        label: "Formas aceitas",
        inline: true,
        options: [
          { value: "pix", label: "Pix" },
          { value: "boleto", label: "Boleto" },
          { value: "card", label: "Cartão de crédito" },
        ],
      },
      {
        name: "maxInstallments",
        type: "select",
        label: "Parcelamento no cartão",
        options: [
          { value: "1", label: "Só à vista" },
          { value: "3", label: "Até 3 vezes" },
          { value: "6", label: "Até 6 vezes" },
          { value: "10", label: "Até 10 vezes" },
        ],
        // Sem cartão, não há o que parcelar.
        disabled: (values) => !values.paymentMethods?.includes("card"),
        colSpan: { base: 12, md: 6 },
      },
    ],
  },
  {
    title: "Avisos por e-mail",
    fields: [
      { name: "notifyNewOrder", type: "switch", label: "A cada pedido novo" },
      {
        name: "notifyLowStock",
        type: "switch",
        label: "Quando um produto fica abaixo do estoque mínimo",
      },
    ],
  },
];

export const savedSettings: StoreSettings = {
  storeName: "Loja Aurora",
  taxId: "11222333000181",
  email: "atendimento@lojaaurora.com.br",
  phone: "3132248810",
  freeShippingAbove: 299.9,
  pickingDays: 2,
  storePickup: true,
  paymentMethods: ["pix", "boleto", "card"],
  maxInstallments: "6",
  notifyNewOrder: false,
  notifyLowStock: true,
};
`,s=`// A casca da loja, cópia idêntica nas 5 receitas (cada exemplo só importa da
// própria pasta): mude todas juntas. Um teste do site compara as cópias.
import {
  AppBar,
  AppShell,
  BottomNav,
  Drawer,
  KitProvider,
  List,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  ChartColumnIcon,
  InboxIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBasketIcon,
  StoreIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma config só: a Drawer e a BottomNav leem a mesma.
// Clientes e Configurações ficam sem \`mobile\`: no celular, entram no "Mais"
// da barra de baixo, e os três de cima cabem com o rótulo inteiro.
export const nav: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "painel",
        label: "Painel",
        icon: <ChartColumnIcon aria-hidden />,
        href: "/painel",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "produtos",
        label: "Produtos",
        icon: <ShoppingBasketIcon aria-hidden />,
        href: "/produtos",
        mobile: true,
      },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      {
        id: "configuracoes",
        label: "Configurações",
        icon: <SettingsIcon aria-hidden />,
        href: "/configuracoes",
      },
    ],
  },
];

const brand = (
  <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
    <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
    Loja Aurora
  </span>
);

/**
 * No app, o caminho e o \`<Link>\` vêm do router (React Router, Next,
 * TanStack); aqui, um estado faz o papel dele.
 */
export function useFakeRouter(initialPath: string) {
  const [path, setPath] = useState(initialPath);
  // Estável: um \`linkRenderer\` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setPath(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return { path, navigate: setPath, linkRenderer };
}

/** A casca do app: provider, barra do topo, navegação lateral e a de baixo no celular. */
export function StoreShell({
  path,
  linkRenderer,
  children,
}: {
  path: string;
  linkRenderer: LinkRenderer;
  children: ReactNode;
}) {
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={nav}
        appBar={<AppBar brand={brand} />}
        start={<Drawer />}
        mobileNav={<BottomNav />}
      >
        {children}
      </AppShell>
    </KitProvider>
  );
}

// As outras rotas do app, que esta receita não desenha.
const otherPages: Record<string, { title: string; empty: string; description: string }> = {
  "/painel": {
    title: "Painel",
    empty: "Painel sem vendas no período",
    description: "As vendas aparecem aqui assim que o primeiro pedido é pago.",
  },
  "/pedidos": {
    title: "Pedidos",
    empty: "Nenhum pedido esperando separação",
    description: "Os pedidos do período já foram separados e enviados.",
  },
  "/produtos": {
    title: "Produtos",
    empty: "Nenhum produto cadastrado",
    description: "Cadastre um produto para montar o catálogo e controlar o estoque.",
  },
  "/clientes": {
    title: "Clientes",
    empty: "Nenhum cliente cadastrado",
    description: "Os clientes aparecem aqui depois do primeiro pedido.",
  },
  "/configuracoes": {
    title: "Configurações",
    empty: "Nada a configurar por aqui",
    description: "As preferências da loja ficam nesta página.",
  },
};

/** A página de uma rota que a receita não desenha: o título e o vazio dela. */
export function OtherPage({ path }: { path: string }) {
  const root = \`/\${path.split("/")[1] ?? ""}\`;
  const page = otherPages[root] ?? otherPages["/painel"];
  return (
    <Page title={page.title}>
      <List
        label={page.title}
        items={[] as string[]}
        render={(name) => ({ id: name, title: name })}
        empty={{
          icon: <InboxIcon aria-hidden />,
          title: page.empty,
          description: page.description,
        }}
      />
    </Page>
  );
}
`,c=`import { zodResolver } from "@hookform/resolvers/zod";
import { FormSections, Page, confirm, createKitErrorMap, toast, useKit } from "@geminexus/reactify";
import { SettingsIcon } from "lucide-react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import {
  savedSettings,
  settingsSchema,
  settingsSections,
  type StoreSettings,
} from "./configuracoes";
import { OtherPage, StoreShell, useFakeRouter } from "./loja";

function SettingsPage() {
  // #region formulario
  // O mapa de erros do kit dá as mensagens no idioma do provider.
  const { messages, locale } = useKit();
  const error = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  const form = useForm<StoreSettings>({
    resolver: zodResolver(settingsSchema, { error }),
    defaultValues: savedSettings,
  });
  // #endregion
  const save = async (settings: StoreSettings) => {
    // No app, a chamada à API.
    await new Promise((resolve) => setTimeout(resolve, 800));
    // O que foi salvo vira a nova base: a barra some.
    form.reset(settings);
    toast.success("Configurações salvas");
  };
  return (
    <Page
      title="Configurações da loja"
      icon={<SettingsIcon aria-hidden />}
      description="Mude um campo: a barra de salvar aparece no pé da tela."
      width="narrow"
      // #region barra-de-salvar
      saveBar={{
        dirty: form.formState.isDirty,
        // Salvar valida pelo schema; com erro, o foco vai ao primeiro campo.
        onSave: () => form.handleSubmit(save)(),
        onDiscard: async () => {
          const discard = await confirm({
            title: "Descartar as alterações?",
            description: "As configurações voltam ao que estava salvo.",
            confirmLabel: "Descartar",
            destructive: true,
          });
          if (discard) form.reset();
        },
      }}
      // #endregion
    >
      {/* #region secoes */}
      <form noValidate onSubmit={form.handleSubmit(save)}>
        <FormSections form={form} sections={settingsSections} headingLevel={2} />
      </form>
      {/* #endregion */}
    </Page>
  );
}

export default function StoreSettingsRecipe() {
  const { path, linkRenderer } = useFakeRouter("/configuracoes");
  return (
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {path === "/configuracoes" ? <SettingsPage /> : <OtherPage path={path} />}
    </StoreShell>
  );
}
`,l={toc:[{id:`configurações-da-loja`,title:`Configurações da loja`,level:3},{id:`1-a-casca`,title:`1. A casca`,level:2},{id:`2-os-dados`,title:`2. Os dados`,level:2},{id:`3-as-ações`,title:`3. As ações`,level:2}]};function u(e){let t={code:`code`,h2:`h2`,p:`p`,pre:`pre`,strong:`strong`,...n(),...e.components};return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(t.p,{children:`As configurações da loja: dados, entrega, pagamento e avisos. Mude um campo: a barra de salvar aparece no pé, e Descartar pede confirmação antes de voltar ao salvo.`}),`
`,(0,a.jsx)(i,{title:`Configurações da loja`,example:r(`receita-configuracoes-tela`,{"tela.tsx":c,"configuracoes.ts":o,"loja.tsx":s},{layout:`app`}),id:`configurações-da-loja`}),`
`,(0,a.jsxs)(t.p,{children:[(0,a.jsx)(t.strong,{children:`Onde a tela muda.`}),` Abaixo do breakpoint `,(0,a.jsx)(t.code,{children:`md`}),` (768px), a lateral vira menu, a `,(0,a.jsx)(t.code,{children:`BottomNav`}),` aparece (e a barra de salvar fica acima dela) e os campos ficam um por linha. A partir de `,(0,a.jsx)(t.code,{children:`md`}),`, os pares (e-mail e telefone, frete e prazo) dividem a linha e as formas de pagamento ficam em linha. A página é estreita (`,(0,a.jsx)(t.code,{children:`width="narrow"`}),`), então o layout é o mesmo numa janela larga (`,(0,a.jsx)(t.code,{children:`xl`}),`, a partir de 1280px); para conferir, use `,(0,a.jsx)(t.strong,{children:`Abrir em nova aba`}),`, na barra do exemplo.`]}),`
`,(0,a.jsx)(t.h2,{id:`1-a-casca`,children:`1. A casca`}),`
`,(0,a.jsxs)(t.p,{children:[`A mesma casca das outras receitas (`,(0,a.jsx)(t.code,{children:`loja.tsx`}),`), com a página em `,(0,a.jsx)(t.code,{children:`width="narrow"`}),`.`]}),`
`,(0,a.jsx)(t.h2,{id:`2-os-dados`,children:`2. Os dados`}),`
`,(0,a.jsxs)(t.p,{children:[`O formulário é do app: `,(0,a.jsx)(t.code,{children:`useForm`}),` com o resolver do schema. O `,(0,a.jsx)(t.code,{children:`FormSections`}),` só desenha as seções e os campos. Um campo pode depender de outro: sem cartão, o parcelamento fica desabilitado.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`// O mapa de erros do kit dá as mensagens no idioma do provider.
const { messages, locale } = useKit();
const error = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
const form = useForm<StoreSettings>({
  resolver: zodResolver(settingsSchema, { error }),
  defaultValues: savedSettings,
});
`})}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`<form noValidate onSubmit={form.handleSubmit(save)}>
  <FormSections form={form} sections={settingsSections} headingLevel={2} />
</form>
`})}),`
`,(0,a.jsx)(t.h2,{id:`3-as-ações`,children:`3. As ações`}),`
`,(0,a.jsxs)(t.p,{children:[`A `,(0,a.jsx)(t.code,{children:`saveBar`}),` da `,(0,a.jsx)(t.code,{children:`Page`}),` aparece com `,(0,a.jsx)(t.code,{children:`dirty`}),`. Salvar passa pelo `,(0,a.jsx)(t.code,{children:`handleSubmit`}),` (valida e, com erro, leva o foco ao primeiro campo); o `,(0,a.jsx)(t.code,{children:`reset`}),` com os valores salvos faz deles a nova base, e a barra some.`]}),`
`,(0,a.jsx)(t.pre,{children:(0,a.jsx)(t.code,{className:`language-tsx`,children:`saveBar={{
  dirty: form.formState.isDirty,
  // Salvar valida pelo schema; com erro, o foco vai ao primeiro campo.
  onSave: () => form.handleSubmit(save)(),
  onDiscard: async () => {
    const discard = await confirm({
      title: "Descartar as alterações?",
      description: "As configurações voltam ao que estava salvo.",
      confirmLabel: "Descartar",
      destructive: true,
    });
    if (discard) form.reset();
  },
}}
`})})]})}var d=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,a.jsx)(t,{...e,children:(0,a.jsx)(u,{...e})}):u(e)});export{d as default,l as handle};