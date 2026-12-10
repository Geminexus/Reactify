import type { ReactNode } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { render, renderHook, screen, within } from "@testing-library/react";
import { z } from "zod";

import {
  KitDefaults,
  useKitDefaults,
  type KitCommonProps,
  type KitComponentDefaults,
} from "./kit-defaults";
import { resolvePartClass, type ClassNames } from "./customization";
import { KitProvider } from "./kit-provider";
import { ResponsiveScopeProvider } from "./responsive-scope";
import { allowConcurrentRootLayers } from "./root-layers";
import { Button } from "../components/actions/button/button";
import { Card } from "../components/content/card/card";
import { Chip } from "../components/content/chip/chip";
import { Pagination } from "../components/navigation/pagination/pagination";
import { Drawer } from "../components/shell/drawer/drawer";
import type { NavConfig } from "../components/shell/nav/nav";
import { FormBuilder } from "../components/form/form-builder";

// Os casos leem vários `renderHook` lado a lado, cada um com o seu
// `KitProvider` raiz: aqui várias raízes juntas não são engano, e o aviso de
// duas raízes (coberto em `kit-root-state.test.tsx`) se cala.
beforeAll(() => allowConcurrentRootLayers("KitProvider"));
afterAll(() => allowConcurrentRootLayers("KitProvider", false));

// Monta a árvore de padrões dada, de fora para dentro: os `defaults` do
// provider e depois cada `KitDefaults`.
function tree(
  providerDefaults: KitDefaults | undefined,
  ...levels: KitDefaults[]
): (props: { children: ReactNode }) => ReactNode {
  return function Wrapper({ children }) {
    const inner = levels.reduceRight<ReactNode>(
      (child, value) => <KitDefaults value={value}>{child}</KitDefaults>,
      children,
    );
    return <KitProvider defaults={providerDefaults}>{inner}</KitProvider>;
  };
}

function resolveButton(
  props: { variant?: "flat" | "tonal" | "text" },
  wrapper?: ReturnType<typeof tree>,
) {
  return renderHook(() => useKitDefaults("Button", props), { wrapper }).result.current;
}

describe("useKitDefaults", () => {
  it("sem provider nem KitDefaults, devolve as props como vieram", () => {
    const props = { size: "sm" } as const;
    expect(renderHook(() => useKitDefaults("Button", props)).result.current).toEqual({
      size: "sm",
    });
  });

  it("segue a precedência: prop, KitDefaults interno, externo, provider", () => {
    const wrapper = tree(
      { Button: { variant: "flat", color: "primary", rounded: "full" } },
      { Button: { variant: "tonal", color: "success" } },
      { Button: { variant: "text" } },
    );
    expect(resolveButton({ variant: "flat" }, wrapper)).toEqual({
      variant: "flat",
      color: "success",
      rounded: "full",
    });
    expect(resolveButton({}, wrapper)).toEqual({
      variant: "text",
      color: "success",
      rounded: "full",
    });
  });

  it("no mesmo nível, a chave do componente vence a global", () => {
    const wrapper = tree({
      global: { variant: "text", rounded: "xs" },
      Button: { variant: "tonal" },
    });
    expect(resolveButton({}, wrapper)).toEqual({ variant: "tonal", rounded: "xs" });
  });

  it("a global de um nível interno vence a chave do componente de um nível externo", () => {
    const wrapper = tree({ Button: { variant: "tonal" } }, { global: { variant: "text" } });
    expect(resolveButton({}, wrapper)).toEqual({ variant: "text" });
  });

  it("a chave do componente num nível interno vence a global de um nível de fora", () => {
    const wrapper = tree(
      undefined,
      { global: { density: "compact" } },
      { Card: { density: "comfortable" } },
    );
    const { result } = renderHook(() => useKitDefaults("Card", {}), { wrapper });
    expect(result.current).toEqual({ density: "comfortable" });
  });

  it("aninhado mescla prop a prop: o que o interno não diz vem de fora", () => {
    const wrapper = tree(
      undefined,
      { Button: { variant: "tonal", color: "primary" }, global: { rounded: "lg" } },
      { Button: { color: "success" } },
    );
    expect(resolveButton({}, wrapper)).toEqual({
      variant: "tonal",
      color: "success",
      rounded: "lg",
    });
  });

  it("prop passada como undefined conta como não passada", () => {
    const wrapper = tree({ Button: { variant: "tonal" } });
    expect(resolveButton({ variant: undefined }, wrapper)).toEqual({ variant: "tonal" });
  });

  it("padrão undefined num nível interno não apaga o de fora", () => {
    const wrapper = tree({ Button: { variant: "tonal" } }, { Button: { variant: undefined } });
    expect(resolveButton({}, wrapper)).toEqual({ variant: "tonal" });
  });

  it("o primeiro nível com global decide: fora do subconjunto, a peça não herda de fora e avisa uma vez", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const wrapper = tree({ global: { variant: "tonal" } }, { global: { variant: "text" } });
    const first = renderHook(() => useKitDefaults("Card", {}), { wrapper });
    expect(first.result.current).toEqual({});
    first.rerender();
    renderHook(() => useKitDefaults("Card", {}), { wrapper });
    const messages = warn.mock.calls.map(([message]) => message);
    expect(messages).toEqual([
      'Card não aceita variant "text" do global; usando o padrão da peça.',
    ]);
    warn.mockRestore();
  });

  it("a global alcança a peça só quando o valor está no subconjunto dela", () => {
    const wrapper = tree({ global: { variant: "tonal" } });
    const resolve = <C extends "Button" | "Card" | "Alert" | "Chip" | "Field">(component: C) =>
      renderHook(() => useKitDefaults(component, {}), { wrapper }).result.current;
    expect(resolve("Button")).toEqual({ variant: "tonal" });
    expect(resolve("Card")).toEqual({ variant: "tonal" });
    expect(resolve("Alert")).toEqual({ variant: "tonal" });
    expect(resolve("Chip")).toEqual({ variant: "tonal" });
    // O campo só aceita `outlined` da global: `tonal` o deixa no próprio padrão.
    expect(resolve("Field")).toEqual({});
  });

  it("global.variant fora do subconjunto da peça deixa a peça no próprio padrão", () => {
    const wrapper = tree({ global: { variant: "text" } }, { global: { density: "compact" } });
    const card = renderHook(() => useKitDefaults("Card", {}), { wrapper });
    // `Card.variant` não aceita `text`: só a densidade comum chega.
    expect(card.result.current).toEqual({ density: "compact" });
    const alert = renderHook(() => useKitDefaults("Alert", {}), { wrapper });
    // O Alert também só aceita a densidade comum; o `text` fica de fora.
    expect(alert.result.current).toEqual({ density: "compact" });
    const chip = renderHook(() => useKitDefaults("Chip", {}), { wrapper });
    expect(chip.result.current).toEqual({ variant: "text", density: "compact" });
  });

  // O tipo da `global` ainda não leva objeto por breakpoint (cada prop o ganha
  // na task da peça): o cast monta o valor como o app o passaria depois.
  function responsiveGlobal(value: Record<string, unknown>): KitDefaults {
    return { global: value } as unknown as KitDefaults;
  }

  it("a global com objeto por breakpoint alcança a peça quando todo valor está no subconjunto dela", () => {
    const wrapper = tree(
      undefined,
      responsiveGlobal({
        variant: { base: "tonal", md: "outlined" },
        density: { mobile: "compact" },
      }),
    );
    const card = renderHook(() => useKitDefaults("Card", {}), { wrapper });
    expect(card.result.current).toEqual({
      variant: { base: "tonal", md: "outlined" },
      density: { mobile: "compact" },
    });
    const field = renderHook(() => useKitDefaults("Field", {}), {
      wrapper: tree(responsiveGlobal({ variant: { mobile: "outlined" } })),
    });
    expect(field.result.current).toEqual({ variant: { mobile: "outlined" } });
  });

  it("a global com objeto por breakpoint fora do subconjunto avisa com a origem e deixa a peça no padrão", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const wrapper = tree(
      { global: { variant: "outlined" } },
      responsiveGlobal({ variant: { base: "tonal", lg: "text" } }),
    );
    const card = renderHook(() => useKitDefaults("Card", {}), { wrapper });
    // O primeiro nível que traz a global decide: o `outlined` de fora não volta.
    expect(card.result.current).toEqual({});
    // O Button aceita o vocabulário inteiro: o objeto chega como veio.
    const button = renderHook(() => useKitDefaults("Button", {}), { wrapper });
    expect(button.result.current).toEqual({ variant: { base: "tonal", lg: "text" } });
    const messages = warn.mock.calls.map(([message]) => String(message));
    expect(messages).toHaveLength(1);
    expect(messages[0]).toMatch(/^Card\.variant: /);
    expect(messages[0]).toContain('"text"');
    warn.mockRestore();
  });

  it("a densidade por breakpoint da global não chega à peça que só aceita valor simples", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const wrapper = tree(
      undefined,
      { global: { density: "comfortable" } },
      { global: { density: { base: "compact", md: "default" } } },
    );
    // O esqueleto fica no próprio padrão, sem herdar o `comfortable` de fora.
    expect(renderHook(() => useKitDefaults("Skeleton", {}), { wrapper }).result.current).toEqual(
      {},
    );
    // O campo aceita a densidade por breakpoint: o objeto chega como veio.
    expect(renderHook(() => useKitDefaults("Field", {}), { wrapper }).result.current).toEqual({
      density: { base: "compact", md: "default" },
    });
    expect(warn.mock.calls.map(([message]) => String(message))).toEqual([
      "Skeleton.density: o global traz valor por breakpoint, que a peça não aceita; usando o padrão da peça.",
    ]);
    warn.mockRestore();
  });

  it("objeto na global com chave desconhecida aparece no aviso como JSON", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const wrapper = tree(responsiveGlobal({ variant: { tablet: "tonal" } }));
    expect(renderHook(() => useKitDefaults("Card", {}), { wrapper }).result.current).toEqual({});
    expect(warn.mock.calls.map(([message]) => String(message))).toEqual([
      'Card não aceita variant {"tablet":"tonal"} do global; usando o padrão da peça.',
    ]);
    warn.mockRestore();
  });

  it("Button.size e Dialog.size, mobile e fullscreen chegam pelos padrões", () => {
    const wrapper = tree({
      Button: { size: "sm" },
      Dialog: { size: "lg", mobile: "dialog", fullscreen: "mobile" },
    });
    expect(renderHook(() => useKitDefaults("Button", {}), { wrapper }).result.current).toEqual({
      size: "sm",
    });
    expect(renderHook(() => useKitDefaults("Dialog", {}), { wrapper }).result.current).toEqual({
      size: "lg",
      mobile: "dialog",
      fullscreen: "mobile",
    });
  });

  it("DataTable.pageSizeOptions e empty chegam pelos padrões, com a densidade", () => {
    const padroes: KitComponentDefaults["DataTable"] = {
      density: "compact",
      pageSizeOptions: [20, 50],
      empty: { title: "Sem pedidos" },
    };
    const wrapper = tree({ DataTable: padroes });
    expect(renderHook(() => useKitDefaults("DataTable", {}), { wrapper }).result.current).toEqual(
      padroes,
    );
  });

  it("preenche só as props de vocabulário do componente", () => {
    const wrapper = tree({ global: { rounded: "full" } }, { global: { density: "compact" } });
    const props = { size: "lg" } as const;
    const { result } = renderHook(() => useKitDefaults("Button", props), { wrapper });
    // O Button não tem densidade: a global dele só traz o raio.
    expect(result.current).toEqual({ size: "lg", rounded: "full" });
  });
});

describe("padrões nos componentes", () => {
  it("a global do provider da raiz sem a densidade: o raio chega ao Button, a densidade não", () => {
    const wrapper = tree({ global: { density: "compact", rounded: "full" } });
    const { result } = renderHook(() => useKitDefaults("Button", { size: "lg" }), { wrapper });
    expect(result.current).toEqual({ size: "lg", rounded: "full" });
  });

  it("o Button sem variant usa o padrão do provider, e a prop escrita vence", () => {
    render(
      <KitProvider defaults={{ Button: { variant: "tonal", color: "primary" } }}>
        <Button>Salvar pedido</Button>
        <Button variant="flat">Emitir fatura</Button>
      </KitProvider>,
    );
    const save = screen.getByRole("button", { name: "Salvar pedido" });
    expect(save).toHaveAttribute("data-variant", "tonal");
    expect(save).toHaveAttribute("data-color", "primary");
    expect(screen.getByRole("button", { name: "Emitir fatura" })).toHaveAttribute(
      "data-variant",
      "flat",
    );
  });

  it("density: global por breakpoint e `{ mobile }` na instância compõem no celular e acima", () => {
    render(
      <KitProvider>
        <KitDefaults value={{ global: { density: { base: "compact", lg: "default" } } }}>
          <Chip density={{ mobile: "comfortable" }}>Pago</Chip>
          <KitDefaults value={{ global: { density: { lg: "compact" } } }}>
            <Card title="Pedido 1042" density={{ mobile: "comfortable" }} />
          </KitDefaults>
        </KitDefaults>
      </KitProvider>,
    );
    // Chip: o `mobile` no celular; do `md` para cima, a global (compact até
    // o `lg`, default dali).
    const chip = screen.getByText("Pago").closest("[data-slot=chip]");
    expect(chip).toHaveClass(
      "px-(--density-comfortable-chip-padding-x)",
      "md:px-(--density-compact-chip-padding-x)",
      "lg:px-(--density-default-chip-padding-x)",
    );
    // Card: a global não tem valor no `md`; ali vale o padrão da peça (a
    // densidade da subárvore), e o `lg` da global segue valendo.
    const card = screen.getByText("Pedido 1042").closest("[data-slot=card]");
    expect(card).toHaveClass(
      "p-(--density-comfortable-block-padding)",
      "md:p-(--density-block-padding)",
      "lg:p-(--density-compact-block-padding)",
    );
  });

  it("sem padrão, cada componente fica no próprio", () => {
    render(
      <>
        <Button>Cancelar</Button>
        <Chip>Atrasado</Chip>
      </>,
    );
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveAttribute(
      "data-variant",
      "outlined",
    );
    expect(screen.getByText("Atrasado").closest("[data-slot=chip]")).toHaveAttribute(
      "data-variant",
      "tonal",
    );
  });

  it("KitDefaults vale só para a subárvore", () => {
    render(
      <KitProvider>
        <KitDefaults value={{ Button: { variant: "text" } }}>
          <Button>Ver pedido</Button>
        </KitDefaults>
        <Button>Ver cliente</Button>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Ver pedido" })).toHaveAttribute(
      "data-variant",
      "text",
    );
    expect(screen.getByRole("button", { name: "Ver cliente" })).toHaveAttribute(
      "data-variant",
      "outlined",
    );
  });

  it("a chave Field vale para a moldura dos campos, e a config do campo vence", () => {
    const schema = z.object({ customer: z.string(), code: z.string() });
    render(
      <KitDefaults value={{ Field: { variant: "filled" } }}>
        <FormBuilder
          schema={schema}
          sections={[
            {
              fields: [
                { type: "text", name: "customer", label: "Cliente" },
                { type: "text", name: "code", label: "Código do pedido", variant: "outlined" },
              ],
            },
          ]}
          defaultValues={{ customer: "", code: "" }}
          onSubmit={vi.fn(async () => {})}
          submitLabel="Salvar"
        />
      </KitDefaults>,
    );
    const frameOf = (name: string) =>
      screen.getByRole("textbox", { name }).closest("[data-slot=field-box]");
    expect(frameOf("Cliente")).toHaveAttribute("data-variant", "filled");
    expect(frameOf("Código do pedido")).toHaveAttribute("data-variant", "outlined");
  });

  it("global.variant tonal chega ao Button e ao Card, e o texto segue o próprio padrão no Card", () => {
    render(
      <KitProvider defaults={{ global: { variant: "tonal" } }}>
        <Button>Salvar pedido</Button>
        <Card title="Pedido 1042" />
      </KitProvider>,
    );
    render(
      <KitProvider defaults={{ global: { variant: "text" } }}>
        <Card title="Pedido 1043" />
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Salvar pedido" })).toHaveAttribute(
      "data-variant",
      "tonal",
    );
    expect(screen.getByText("Pedido 1042").closest("[data-slot=card]")).toHaveAttribute(
      "data-variant",
      "tonal",
    );
    // `text` não está no conjunto do Card: ele fica no próprio padrão.
    expect(screen.getByText("Pedido 1043").closest("[data-slot=card]")).toHaveAttribute(
      "data-variant",
      "outlined",
    );
  });

  it("Button.size dos padrões vale para o botão de texto, a instância vence e o ícone segue ícone", () => {
    render(
      <KitDefaults value={{ Button: { size: "sm" } }}>
        <Button>Padrão do kit</Button>
        <Button size="lg">Instância grande</Button>
        <Button size="icon" aria-label="Fechar painel" />
      </KitDefaults>,
    );
    expect(screen.getByRole("button", { name: "Padrão do kit" })).toHaveClass("h-8");
    expect(screen.getByRole("button", { name: "Instância grande" })).toHaveClass("h-12");
    const icon = screen.getByRole("button", { name: "Fechar painel" });
    expect(icon).toHaveClass("size-11");
    expect(icon).not.toHaveClass("h-8");
  });

  it("Card.defaults vale só para o conteúdo do cartão", () => {
    render(
      <KitProvider defaults={{ Card: { defaults: { Button: { variant: "text" } } } }}>
        <Card title="Pedido 1042">
          <Button>Dentro do cartão</Button>
        </Card>
        <Button>Fora do cartão</Button>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Dentro do cartão" })).toHaveAttribute(
      "data-variant",
      "text",
    );
    expect(screen.getByRole("button", { name: "Fora do cartão" })).toHaveAttribute(
      "data-variant",
      "outlined",
    );
  });

  it("a prop defaults do Card vence a chave Card dos padrões", () => {
    render(
      <KitProvider defaults={{ Card: { defaults: { Button: { variant: "text" } } } }}>
        <Card title="Fatura 88" defaults={{ Button: { variant: "tonal" } }}>
          <Button>Pagar fatura</Button>
        </Card>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Pagar fatura" })).toHaveAttribute(
      "data-variant",
      "tonal",
    );
  });

  it("NavList.submenu nos padrões vale na Drawer sem submenu, e a prop dela vence", () => {
    const nav: NavConfig = [
      {
        id: "main",
        items: [
          {
            id: "catalog",
            label: "Cadastros",
            children: [{ id: "stock", label: "Estoque", href: "/estoque" }],
          },
        ],
      },
    ];
    render(
      <KitProvider>
        <KitDefaults value={{ NavList: { submenu: "flyout" } }}>
          <Drawer nav={nav} activeId="stock" label="Menu do flyout" />
          <Drawer nav={nav} activeId="stock" submenu="accordion" label="Menu do acordeão" />
        </KitDefaults>
      </KitProvider>,
    );
    // O acordeão abre o grupo da página atual de início; o flyout só no clique.
    const flyout = screen.getByRole("navigation", { name: "Menu do flyout" });
    const accordion = screen.getByRole("navigation", { name: "Menu do acordeão" });
    expect(within(flyout).queryByRole("link", { name: "Estoque" })).not.toBeInTheDocument();
    expect(within(accordion).getByRole("link", { name: "Estoque" })).toBeInTheDocument();
  });

  it("Pagination.layout nos padrões chega à Pagination", () => {
    render(
      <KitDefaults value={{ Pagination: { layout: "arrows" } }}>
        <Pagination page={5} pageCount={12} onPageChange={() => {}} />
      </KitDefaults>,
    );
    // Em `arrows` não há botões de número nem "primeira página".
    expect(screen.queryByRole("button", { name: "Página 6" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Página anterior" })).toBeInTheDocument();
  });

  it("as peças internas não seguem a cor padrão do Button", () => {
    render(
      <KitProvider defaults={{ Button: { color: "primary" } }}>
        <Chip closable onClose={() => {}}>
          Status: enviado
        </Chip>
        <Pagination page={2} pageCount={3} onPageChange={() => {}} />
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Remover Status: enviado" })).toHaveAttribute(
      "data-color",
      "neutral",
    );
    expect(screen.getByRole("button", { name: "Página 2" })).toHaveAttribute(
      "data-color",
      "neutral",
    );
  });
});

// As classes de marca usam o prefixo `level-`: um `from-*` seria lido pelo
// `cn` como cor de gradiente, e as de níveis diferentes se anulariam.
describe("customização nos padrões", () => {
  it("classNames somam provider, KitDefaults e instância na mesma parte", () => {
    render(
      <KitProvider defaults={{ Card: { classNames: { title: "level-provider" } } }}>
        <KitDefaults value={{ Card: { classNames: { title: "level-subtree" } } }}>
          <Card title="Pedido 1042" classNames={{ title: "level-instance" }} />
        </KitDefaults>
      </KitProvider>,
    );
    expect(screen.getByText("Pedido 1042")).toHaveClass(
      "level-provider",
      "level-subtree",
      "level-instance",
    );
  });

  it("no conflito de classes, vence a da instância", () => {
    render(
      <KitDefaults value={{ Card: { classNames: { actions: "p-2" } } }}>
        <Card
          title="Fatura 88"
          actions={<span>Pagar fatura</span>}
          classNames={{ actions: "p-6" }}
        />
      </KitDefaults>,
    );
    const actions = screen.getByText("Pagar fatura").parentElement;
    expect(actions).toHaveClass("p-6");
    expect(actions).not.toHaveClass("p-2");
  });

  it("sem classe na instância, no conflito vence a do KitDefaults sobre a do provider", () => {
    render(
      <KitProvider defaults={{ Card: { classNames: { actions: "p-2" } } }}>
        <KitDefaults value={{ Card: { classNames: { actions: "p-6" } } }}>
          <Card title="Fatura 89" actions={<span>Pagar fatura</span>} />
        </KitDefaults>
      </KitProvider>,
    );
    const actions = screen.getByText("Pagar fatura").parentElement;
    expect(actions).toHaveClass("p-6");
    expect(actions).not.toHaveClass("p-2");
  });

  it("className dos padrões soma na raiz", () => {
    render(
      <KitDefaults value={{ Card: { className: "level-defaults" } }}>
        <Card title="Cliente Alfa" className="level-instance" />
      </KitDefaults>,
    );
    expect(screen.getByText("Cliente Alfa").closest("[data-slot=card]")).toHaveClass(
      "level-defaults",
      "level-instance",
    );
  });

  it("classNames.title undefined na instância não apaga o padrão", () => {
    render(
      <KitDefaults value={{ Card: { classNames: { title: "level-defaults" } } }}>
        <Card title="Produto 7" classNames={{ title: undefined, subtitle: "level-instance" }} />
      </KitDefaults>,
    );
    expect(screen.getByText("Produto 7")).toHaveClass("level-defaults");
  });
});

describe("classNames por função do estado nos padrões", () => {
  // Um recorte do estado do Button (só `loading`): o cast leva as props ao hook.
  interface OrderState {
    loading: boolean;
  }
  type OrderPart = "prependIcon" | "spinner";
  type OrderClassNames = ClassNames<OrderPart, OrderState>;

  function resolveOrder(classNames: OrderClassNames | undefined, wrapper: ReturnType<typeof tree>) {
    const props = { classNames } as unknown as Partial<KitComponentDefaults["Button"]>;
    const result = renderHook(() => useKitDefaults("Button", props), { wrapper }).result.current;
    return (result.classNames ?? {}) as OrderClassNames;
  }

  it("função na parte de peça sem estado avisa e junta só as strings", () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const defaults = {
      Card: { classNames: { title: () => "pedido-atrasado" } },
    } as unknown as KitDefaults;
    const props = { classNames: { title: "pedido-titulo" } };
    const wrapper = tree({ Card: { classNames: { title: "pedido-base" } } }, defaults);
    const result = renderHook(() => useKitDefaults("Card", props), { wrapper }).result.current;
    expect(result.classNames).toEqual({ title: "pedido-base pedido-titulo" });
    expect(warn.mock.calls.map(([message]) => String(message))).toEqual([
      "Card.classNames.title: função só vale em peça com estado; usando só as strings.",
    ]);
    warn.mockRestore();
  });

  // A função só na instância, sem `classNames` nos padrões, não passa pelo
  // atalho sem aviso: com o provider (nível vazio) e sem nenhum provider.
  // A parte muda por caso: o `warnOnce` emite cada mensagem uma vez no arquivo.
  it.each([
    ["com o provider sem classNames", tree(undefined), "media"],
    ["sem provider", undefined, "header"],
  ] as const)(
    "função só na instância de peça sem estado avisa e fica com as strings (%s)",
    (_, wrapper, part) => {
      const warn = vi.spyOn(console, "error").mockImplementation(() => {});
      const props = {
        classNames: { [part]: () => "pedido-atrasado", subtitle: "pedido-sub" },
      } as unknown as Partial<KitComponentDefaults["Card"]>;
      const result = renderHook(() => useKitDefaults("Card", props), { wrapper }).result.current;
      expect(result.classNames).toEqual({ subtitle: "pedido-sub" });
      expect(warn.mock.calls.map(([message]) => String(message))).toEqual([
        `Card.classNames.${part}: função só vale em peça com estado; usando só as strings.`,
      ]);
      warn.mockRestore();
    },
  );

  it("junta a string do padrão e a função da instância, avaliada com o estado", () => {
    const wrapper = tree({ Button: { classNames: { prependIcon: "order-base" } } });
    const classNames = resolveOrder(
      { prependIcon: ({ loading }) => (loading ? "order-loading" : "order-idle") },
      wrapper,
    );
    expect(resolvePartClass(classNames.prependIcon, { loading: true })).toBe(
      "order-base order-loading",
    );
    expect(resolvePartClass(classNames.prependIcon, { loading: false })).toBe(
      "order-base order-idle",
    );
  });

  it("a função do padrão recebe o estado e soma, de fora para dentro, antes da instância", () => {
    const defaults = {
      Button: { classNames: { spinner: ({ loading }: OrderState) => (loading ? "provider" : "") } },
    } as unknown as KitDefaults;
    const wrapper = tree(defaults, { Button: { classNames: { spinner: "subtree" } } });
    const classNames = resolveOrder({ spinner: "instance" }, wrapper);
    expect(resolvePartClass(classNames.spinner, { loading: true })).toBe(
      "provider subtree instance",
    );
    expect(resolvePartClass(classNames.spinner, { loading: false })).toBe("subtree instance");
  });

  it("função que devolve undefined mantém a base", () => {
    const wrapper = tree({ Button: { classNames: { prependIcon: "order-base" } } });
    const classNames = resolveOrder(
      { prependIcon: ({ loading }) => (loading ? "order-loading" : undefined) },
      wrapper,
    );
    expect(resolvePartClass(classNames.prependIcon, { loading: false })).toBe("order-base");
  });

  it("só strings nos níveis continuam string", () => {
    const wrapper = tree({ Button: { classNames: { prependIcon: "order-base" } } });
    expect(resolveOrder({ prependIcon: "order-instance" }, wrapper).prependIcon).toBe(
      "order-base order-instance",
    );
  });
});

describe("hide nos padrões", () => {
  // As props de padrão do Button com o `hide` das props comuns.
  type ButtonWithHide = Partial<KitComponentDefaults["Button"]> & KitCommonProps;

  function resolveHide(props: ButtonWithHide, wrapper?: ReturnType<typeof tree>) {
    return renderHook(() => useKitDefaults("Button", props), { wrapper }).result.current;
  }

  it("sem KitDefaults, `hide` vira classe somada ao className e não segue adiante", () => {
    expect(resolveHide({ hide: "md", className: "pedido-acao" })).toEqual({
      className: "pedido-acao md:hidden",
    });
  });

  it("o aviso de `hide` inválido diz o componente", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(resolveHide({ hide: { mobile: true, sm: true } })).toEqual({ className: "sm:hidden" });
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/^Button\.hide: /));
    error.mockRestore();
  });

  it("o `hide` local vence o padrão, e o className do app fica", () => {
    const wrapper = tree({ Button: { hide: "mobile", className: "nivel" } });
    expect(resolveHide({ hide: { lg: true }, className: "app" }, wrapper)).toEqual({
      className: "nivel app lg:hidden",
    });
    expect(resolveHide({ hide: false, className: "app" }, wrapper)).toEqual({
      className: "nivel app",
    });
    expect(resolveHide({ className: "app" }, wrapper)).toEqual({
      className: "nivel app max-md:hidden",
    });
  });

  it("`mobile` segue o mobileBreakpoint do provider e a tela, mesmo no escopo de contêiner", () => {
    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <KitProvider display={{ mobileBreakpoint: "lg" }}>
          <ResponsiveScopeProvider scope="container">{children}</ResponsiveScopeProvider>
        </KitProvider>
      );
    }
    const props: ButtonWithHide = { hide: "mobile" };
    const resolved = renderHook(() => useKitDefaults("Button", props), {
      wrapper: Wrapper,
    }).result.current;
    expect(resolved).toEqual({ className: "max-lg:hidden" });
  });
});

describe("slotProps nos padrões", () => {
  // Nenhuma peça declara `slotProps` ainda: o cast simula a que declara.
  function resolveSlotProps(slotProps: unknown, wrapper?: ReturnType<typeof tree>) {
    const props = { slotProps } as Record<string, unknown>;
    return renderHook(() => useKitDefaults("Card", props), { wrapper }).result.current
      .slotProps as unknown;
  }

  it("junta provider, KitDefaults e instância por subpeça; a instância vence o valor", () => {
    const wrapper = tree(
      { Card: { slotProps: { pagination: { className: "p-2", density: "compact" } } } } as never,
      {
        Card: { slotProps: { pagination: { className: "mt-4" }, dialog: { size: "sm" } } },
      } as never,
    );
    expect(
      resolveSlotProps({ pagination: { className: "mb-2", density: "default" } }, wrapper),
    ).toEqual({
      pagination: { className: "p-2 mt-4 mb-2", density: "default" },
      dialog: { size: "sm" },
    });
  });

  it("sem slotProps nos níveis, devolve a referência da instância", () => {
    const given = { pagination: { density: "compact" } };
    expect(resolveSlotProps(given, tree({ Card: { variant: "flat" } }))).toBe(given);
  });

  it("mantém a referência de slotProps resolvida entre renders", () => {
    const wrapper = tree({ Card: { slotProps: { pagination: { className: "p-2" } } } } as never);
    const given = { pagination: { className: "mb-2" } };
    const { result, rerender } = renderHook(
      () => useKitDefaults("Card", { slotProps: given } as Record<string, unknown>),
      { wrapper },
    );
    const first = result.current.slotProps;
    rerender();
    expect(result.current.slotProps).toBe(first);
  });

  it("lê a chave Timing como padrão", () => {
    const wrapper = tree({ Timing: { debounce: 500 } }, { Timing: { success: 1000 } });
    const resolved = renderHook(() => useKitDefaults("Timing", {}), { wrapper }).result.current;
    expect(resolved).toEqual({ debounce: 500, success: 1000 });
  });
});

describe("contrato dos padrões", () => {
  // Conferido pelo typecheck: cada linha deixa de ser erro se o tipo abrir.
  it("parte desconhecida e classNames na global não compilam", () => {
    const contract = [
      // @ts-expect-error parte desconhecida do Card
      <Card key="card" classNames={{ titel: "x" }} />,
      // @ts-expect-error classNames não é padrão global
      <KitDefaults key="global" value={{ global: { classNames: {} } }}>
        {null}
      </KitDefaults>,
    ];
    expect(contract).toHaveLength(2);
  });

  // Conferido pelo typecheck: cada linha deixa de ser erro se o tipo abrir.
  it("chave desconhecida, prop fora do vocabulário e valor errado não compilam", () => {
    const contract: KitDefaults[] = [
      // @ts-expect-error componente que não aceita padrões
      { Dialog: { variant: "flat" } },
      // @ts-expect-error prop fora do vocabulário do Card
      { Card: { color: "primary" } },
      // @ts-expect-error valor fora do tipo da prop das abas
      { Tabs: { variant: "tonal" } },
      // @ts-expect-error a cor não é padrão global
      { global: { color: "primary" } },
      // @ts-expect-error o diálogo (portal) não aceita `hide`
      { Dialog: { hide: "mobile" } },
      // @ts-expect-error o `hide` não é padrão global
      { global: { hide: true } },
      { Button: { hide: "mobile" }, Card: { hide: { base: true, lg: false } } },
    ];
    expect(contract).toHaveLength(7);
  });
});
