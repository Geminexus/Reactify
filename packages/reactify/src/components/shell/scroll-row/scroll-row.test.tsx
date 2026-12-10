import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

import { ScrollRow, ScrollRowItem, type ScrollRowItemProps } from "./scroll-row";
import { Container } from "../row/row";
import { Page } from "../page/page";
import { KitDefaults } from "../../../lib/kit-defaults";

/** Largura visível da viewport; o conteúdo tem 1000px. */
const VIEW = 400;
let scrollWidth = 1000;
let scrollLeft = 0;
let rtl = false;

/**
 * O jsdom não faz layout: medidas e posições entram por dublê. A viewport vai
 * de 0 a 400px; o item `data-index=i` vai de `120i` a `120i + 100` no sentido
 * da leitura (em RTL, espelhado a partir da borda direita).
 */
function stubLayout() {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(VIEW);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => scrollWidth);
  vi.spyOn(Element.prototype, "scrollLeft", "get").mockImplementation(() => scrollLeft);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const index = this.getAttribute("data-index");
    if (index === null) return new DOMRect(0, 0, VIEW, 40);
    const start = Number(index) * 120;
    return rtl ? new DOMRect(VIEW - start - 100, 0, 100, 40) : new DOMRect(start, 0, 100, 40);
  });
  // O jsdom não herda o `direction`: a fileira em RTL lê `rtl` direto.
  const computed = window.getComputedStyle;
  vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
    const style = computed(element, pseudo);
    if (!rtl) return style;
    return new Proxy(style, {
      get: (target, key) => {
        if (key === "direction") return "rtl";
        const found = Reflect.get(target, key) as unknown;
        // Os métodos do jsdom exigem o objeto original como `this`.
        return typeof found === "function" ? found.bind(target) : found;
      },
    });
  });
}

const scrollBy = vi.fn();
const originalScrollBy = HTMLElement.prototype.scrollBy;

beforeEach(() => {
  scrollWidth = 1000;
  scrollLeft = 0;
  rtl = false;
  scrollBy.mockClear();
  HTMLElement.prototype.scrollBy = scrollBy;
  stubLayout();
});

afterEach(() => {
  HTMLElement.prototype.scrollBy = originalScrollBy;
  vi.restoreAllMocks();
});

const categories = [
  { id: "camisetas", name: "Camisetas" },
  { id: "calcas", name: "Calças", disabled: true },
  { id: "sapatos", name: "Sapatos", disabled: "Sem estoque" },
  { id: "bones", name: "Bonés" },
  { id: "meias", name: "Meias" },
] satisfies Array<{ id: string; name: string; disabled?: ScrollRowItemProps["disabled"] }>;

function chipItems() {
  return categories.map((category, index) => (
    <ScrollRowItem
      key={category.id}
      value={category.id}
      disabled={category.disabled}
      data-index={index}
    >
      {({ selected, select, disabled }) => (
        <button type="button" aria-pressed={selected} disabled={disabled === true} onClick={select}>
          {category.name}
        </button>
      )}
    </ScrollRowItem>
  ));
}

function itemOf(name: string) {
  return screen.getByRole("button", { name }).closest("li") as HTMLElement;
}

describe("ScrollRow", () => {
  it("embrulha cada filho num item da lista com o nome da fileira", () => {
    render(
      <ScrollRow label="Produtos em destaque">
        <a href="/produtos/1">Cadeira</a>
        <a href="/produtos/2">Mesa</a>
      </ScrollRow>,
    );
    const list = screen.getByRole("list", { name: "Produtos em destaque" });
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(list).toContainElement(screen.getByRole("link", { name: "Mesa" }));
  });

  it("marca o estouro na raiz e desabilita a seta da ponta", () => {
    const { container } = render(<ScrollRow label="Categorias">{chipItems()}</ScrollRow>);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-overflow");
    expect(root).toHaveAttribute("data-scroll-end");
    const previous = screen.getByRole("button", { name: "Itens anteriores" });
    const next = screen.getByRole("button", { name: "Próximos itens" });
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(next).not.toHaveAttribute("aria-disabled");
    expect(previous).toHaveAttribute("tabindex", "-1");

    scrollLeft = 600;
    fireEvent.scroll(screen.getByRole("list").parentElement as HTMLElement);
    expect(previous).not.toHaveAttribute("aria-disabled");
    expect(next).toHaveAttribute("aria-disabled", "true");
  });

  it("a seta aponta para a viewport (aria-controls)", () => {
    render(<ScrollRow label="Categorias">{chipItems()}</ScrollRow>);
    const viewport = screen.getByRole("list").parentElement as HTMLElement;
    expect(screen.getByRole("button", { name: "Próximos itens" })).toHaveAttribute(
      "aria-controls",
      viewport.id,
    );
  });

  it("o clique em Próximos itens rola uma página para a frente", () => {
    render(<ScrollRow label="Categorias">{chipItems()}</ScrollRow>);
    fireEvent.click(screen.getByRole("button", { name: "Próximos itens" }));
    // O item 3 (360–460) é o primeiro cortado; sem folga, ele vai a 0.
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 360 });
  });

  it('step="item" traz só o próximo item cortado inteiro à vista', () => {
    render(
      <ScrollRow label="Categorias" step="item">
        {chipItems()}
      </ScrollRow>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Próximos itens" }));
    // O item 3 (360–460) acaba 60px depois da vista (400).
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 60 });
  });

  it("em RTL, Próximos itens rola no sentido da leitura (para a esquerda)", () => {
    rtl = true;
    render(<ScrollRow label="Categorias">{chipItems()}</ScrollRow>);
    fireEvent.click(screen.getByRole("button", { name: "Próximos itens" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -360 });
  });

  it("o slot scrollButton troca o desenho da seta e mantém o passo do kit", () => {
    render(
      <ScrollRow
        label="Categorias"
        slots={{
          scrollButton: ({ side, label, scroll }, renderDefault) =>
            side === "end" ? (
              <button type="button" onClick={scroll}>
                Ver mais
              </button>
            ) : (
              <span data-testid="seta-inicio">{renderDefault()}</span>
            ),
        }}
      >
        {chipItems()}
      </ScrollRow>,
    );
    expect(screen.getByTestId("seta-inicio")).toContainElement(
      screen.getByRole("button", { name: "Itens anteriores" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Ver mais" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 360 });
  });

  it("a seta desabilitada na ponta não rola", () => {
    render(<ScrollRow label="Categorias">{chipItems()}</ScrollRow>);
    fireEvent.click(screen.getByRole("button", { name: "Itens anteriores" }));
    expect(scrollBy).not.toHaveBeenCalled();
  });

  describe("seleção", () => {
    it("não controlada: o select() do item marca e chama onValueChange", () => {
      const onValueChange = vi.fn();
      render(
        <ScrollRow label="Categorias" defaultValue="camisetas" onValueChange={onValueChange}>
          {chipItems()}
        </ScrollRow>,
      );
      expect(itemOf("Camisetas")).toHaveAttribute("data-selected");
      fireEvent.click(screen.getByRole("button", { name: "Bonés" }));
      expect(onValueChange).toHaveBeenCalledWith("bones");
      expect(itemOf("Bonés")).toHaveAttribute("data-selected");
      expect(itemOf("Camisetas")).not.toHaveAttribute("data-selected");
      expect(screen.getByRole("button", { name: "Bonés" })).toHaveAttribute("aria-pressed", "true");
    });

    it("clicar de novo no marcado não desmarca nem chama onValueChange", () => {
      const onValueChange = vi.fn();
      render(
        <ScrollRow label="Categorias" defaultValue="bones" onValueChange={onValueChange}>
          {chipItems()}
        </ScrollRow>,
      );
      fireEvent.click(screen.getByRole("button", { name: "Bonés" }));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(itemOf("Bonés")).toHaveAttribute("data-selected");
    });

    it("controlada: só muda quando o pai devolve o valor", () => {
      const onValueChange = vi.fn();
      const { rerender } = render(
        <ScrollRow label="Categorias" value="camisetas" onValueChange={onValueChange}>
          {chipItems()}
        </ScrollRow>,
      );
      fireEvent.click(screen.getByRole("button", { name: "Meias" }));
      expect(onValueChange).toHaveBeenCalledWith("meias");
      expect(itemOf("Camisetas")).toHaveAttribute("data-selected");
      rerender(
        <ScrollRow label="Categorias" value="meias" onValueChange={onValueChange}>
          {chipItems()}
        </ScrollRow>,
      );
      expect(itemOf("Meias")).toHaveAttribute("data-selected");
    });

    it("o item com motivo não se marca, mas recebe o motivo", () => {
      const onValueChange = vi.fn();
      render(
        <ScrollRow label="Categorias" onValueChange={onValueChange}>
          {chipItems()}
        </ScrollRow>,
      );
      fireEvent.click(screen.getByRole("button", { name: "Sapatos" }));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(itemOf("Sapatos")).toHaveAttribute("data-disabled");
    });
  });

  describe("item ativo", () => {
    it("centerActive centraliza o marcado na troca de valor, com rolagem suave", () => {
      const { rerender } = render(
        <ScrollRow label="Categorias" value="camisetas" centerActive>
          {chipItems()}
        </ScrollRow>,
      );
      rerender(
        <ScrollRow label="Categorias" value="meias" centerActive>
          {chipItems()}
        </ScrollRow>,
      );
      // Meias (480–580): o centro dela (530) vai ao centro da vista (200).
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 330 });
    });

    it("na montagem, o ativo entra à vista sem animação", () => {
      render(
        <ScrollRow label="Categorias" defaultValue="meias">
          {chipItems()}
        </ScrollRow>,
      );
      // Meias (480–580) entra à vista pelo fim: 580 − 400.
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 180, behavior: "instant" });
    });

    it("o estouro que chega depois da montagem (fonte, imagem) traz o ativo à vista", () => {
      scrollWidth = VIEW;
      const { container } = render(
        <ScrollRow label="Categorias" defaultValue="meias">
          {chipItems()}
        </ScrollRow>,
      );
      expect(scrollBy).not.toHaveBeenCalled();

      // Os itens alargam sem a viewport mudar; a medida nova sai na rolagem.
      scrollWidth = 1000;
      const viewport = container.querySelector('[data-slot="scroll-row-viewport"]')!;
      act(() => {
        fireEvent.scroll(viewport);
      });
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 180, behavior: "instant" });
    });

    it("sem seleção, o ativo é o link da página atual (aria-current)", () => {
      render(
        <ScrollRow label="Seções">
          {["Pedidos", "Clientes", "Produtos", "Faturas", "Entregas"].map((name, index) => (
            <ScrollRowItem key={name} data-index={index}>
              <a href={`/${name}`} aria-current={index === 4 ? "page" : undefined}>
                {name}
              </a>
            </ScrollRowItem>
          ))}
        </ScrollRow>,
      );
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 180, behavior: "instant" });
    });

    it("sem seleção, o aria-current movido num rerender traz o novo ativo à vista", () => {
      const sections = ["Pedidos", "Clientes", "Produtos", "Faturas", "Entregas"];
      const row = (current: string) => (
        <ScrollRow label="Seções">
          {sections.map((name, index) => (
            <ScrollRowItem key={name} data-index={index}>
              <a href={`/${name}`} aria-current={name === current ? "page" : undefined}>
                {name}
              </a>
            </ScrollRowItem>
          ))}
        </ScrollRow>
      );
      const { rerender } = render(row("Pedidos"));
      scrollBy.mockClear();
      rerender(row("Entregas"));
      // Entregas (480–580) entra à vista pelo fim, com a rolagem suave do CSS.
      expect(scrollBy).toHaveBeenLastCalledWith({ left: 180 });
    });

    it("itens acrescentados não desfazem a rolagem manual (o ativo não muda)", () => {
      const more = [
        { id: "luvas", name: "Luvas" },
        { id: "cintos", name: "Cintos" },
      ];
      const { rerender } = render(
        <ScrollRow label="Categorias" defaultValue="meias" centerActive>
          {chipItems()}
        </ScrollRow>,
      );
      scrollBy.mockClear();
      rerender(
        <ScrollRow label="Categorias" defaultValue="meias" centerActive>
          {[
            ...chipItems(),
            ...more.map((item) => (
              <ScrollRowItem key={item.id} value={item.id}>
                {({ selected, select }) => (
                  <button type="button" aria-pressed={selected} onClick={select}>
                    {item.name}
                  </button>
                )}
              </ScrollRowItem>
            )),
          ]}
        </ScrollRow>,
      );
      expect(scrollBy).not.toHaveBeenCalled();
    });

    it("centerActive: o clique num item o centraliza", () => {
      render(
        <ScrollRow label="Categorias" centerActive>
          {chipItems()}
        </ScrollRow>,
      );
      scrollBy.mockClear();
      fireEvent.click(screen.getByRole("button", { name: "Bonés" }));
      // Bonés (360–460): o centro (410) vai a 200.
      expect(scrollBy).toHaveBeenCalledWith({ left: 210 });
    });
  });

  describe("teclado com seleção (foco itinerante)", () => {
    it("uma parada de Tab, no controle do item marcado", () => {
      render(
        <ScrollRow label="Categorias" defaultValue="bones">
          {chipItems()}
        </ScrollRow>,
      );
      expect(screen.getByRole("button", { name: "Bonés" })).toHaveAttribute("tabindex", "0");
      expect(screen.getByRole("button", { name: "Camisetas" })).toHaveAttribute("tabindex", "-1");
      expect(screen.getByRole("button", { name: "Meias" })).toHaveAttribute("tabindex", "-1");
    });

    it("→ pula o item desabilitado sem motivo; Home e End vão às pontas", () => {
      render(
        <ScrollRow label="Categorias" defaultValue="camisetas">
          {chipItems()}
        </ScrollRow>,
      );
      const first = screen.getByRole("button", { name: "Camisetas" });
      act(() => first.focus());
      fireEvent.keyDown(first, { key: "ArrowRight" });
      // Calças (`disabled: true`) sai das setas; Sapatos, com motivo, fica.
      expect(screen.getByRole("button", { name: "Sapatos" })).toHaveFocus();
      fireEvent.keyDown(document.activeElement as Element, { key: "End" });
      expect(screen.getByRole("button", { name: "Meias" })).toHaveFocus();
      fireEvent.keyDown(document.activeElement as Element, { key: "ArrowLeft" });
      expect(screen.getByRole("button", { name: "Bonés" })).toHaveFocus();
      fireEvent.keyDown(document.activeElement as Element, { key: "Home" });
      expect(first).toHaveFocus();
    });

    it("em RTL, as setas invertem", () => {
      rtl = true;
      render(
        <ScrollRow label="Categorias" defaultValue="camisetas">
          {chipItems()}
        </ScrollRow>,
      );
      const first = screen.getByRole("button", { name: "Camisetas" });
      act(() => first.focus());
      fireEvent.keyDown(first, { key: "ArrowLeft" });
      expect(screen.getByRole("button", { name: "Sapatos" })).toHaveFocus();
    });

    it("as setas num campo de texto ficam com o campo (cursor), sem mover o foco", () => {
      render(
        <ScrollRow label="Quantidades">
          <ScrollRowItem value="a">
            {() => <input aria-label="Quantidade de camisetas" defaultValue="12" />}
          </ScrollRowItem>
          <ScrollRowItem value="b">{() => <button type="button">Calças</button>}</ScrollRowItem>
        </ScrollRow>,
      );
      const field = screen.getByRole("textbox", { name: "Quantidade de camisetas" });
      act(() => field.focus());
      for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"]) {
        const event = fireEvent.keyDown(field, { key });
        // `fireEvent` devolve `false` quando o kit chamou `preventDefault`.
        expect(event).toBe(true);
        expect(field).toHaveFocus();
      }
    });

    it("ao perder a seleção, os controles voltam ao tabIndex de antes", () => {
      const row = (withValues: boolean) => (
        <ScrollRow label="Tamanhos">
          {["P", "M", "G"].map((size) => (
            <ScrollRowItem key={size} value={withValues ? size : undefined}>
              {({ selected, select }) => (
                <button type="button" aria-pressed={selected} onClick={select}>
                  {size}
                </button>
              )}
            </ScrollRowItem>
          ))}
        </ScrollRow>
      );
      const { rerender } = render(row(true));
      expect(screen.getByRole("button", { name: "M" })).toHaveAttribute("tabindex", "-1");
      rerender(row(false));
      expect(screen.getByRole("button", { name: "M" })).not.toHaveAttribute("tabindex");
    });

    it("o focável montado depois pelo estado do item também sai do Tab", async () => {
      // O botão "Detalhes" aparece pelo estado do próprio item, sem render da fileira.
      function Expansivel() {
        const [open, setOpen] = useState(false);
        return open ? (
          <button type="button">Detalhes</button>
        ) : (
          <button type="button" aria-pressed={false} onClick={() => setOpen(true)}>
            Abrir
          </button>
        );
      }
      render(
        <ScrollRow label="Pedidos" defaultValue="a">
          <ScrollRowItem value="a">
            {({ selected }) => (
              <button type="button" aria-pressed={selected}>
                Pedido 1
              </button>
            )}
          </ScrollRowItem>
          <ScrollRowItem value="b">{() => <Expansivel />}</ScrollRowItem>
        </ScrollRow>,
      );
      expect(screen.getByRole("button", { name: "Abrir" })).toHaveAttribute("tabindex", "-1");
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
        await Promise.resolve();
      });
      expect(screen.getByRole("button", { name: "Detalhes" })).toHaveAttribute("tabindex", "-1");
      expect(screen.getByRole("button", { name: "Pedido 1" })).toHaveAttribute("tabindex", "0");
    });

    it("o observer reaplica só com elemento novo, não com texto", async () => {
      render(
        <ScrollRow label="Tamanhos" defaultValue="p">
          <ScrollRowItem value="p">
            {({ selected }) => (
              <button type="button" aria-pressed={selected}>
                P
              </button>
            )}
          </ScrollRowItem>
          <ScrollRowItem value="m">
            {({ selected }) => (
              <button type="button" aria-pressed={selected}>
                M
              </button>
            )}
          </ScrollRowItem>
        </ScrollRow>,
      );
      const m = screen.getByRole("button", { name: "M" });
      // Um valor que só uma nova passada do kit trocaria de volta para -1.
      m.setAttribute("tabindex", "5");
      await act(async () => {
        m.parentElement?.appendChild(document.createTextNode(" "));
        await Promise.resolve();
      });
      expect(m).toHaveAttribute("tabindex", "5");
      await act(async () => {
        m.parentElement?.appendChild(document.createElement("span"));
        await Promise.resolve();
      });
      expect(m).toHaveAttribute("tabindex", "-1");
    });

    it("sem seleção, o Tab é o nativo (o kit não mexe no tabIndex)", () => {
      render(
        <ScrollRow label="Produtos">
          <button type="button">Cadeira</button>
          <button type="button">Mesa</button>
        </ScrollRow>,
      );
      expect(screen.getByRole("button", { name: "Mesa" })).not.toHaveAttribute("tabindex");
    });
  });

  it("o estado inicial controlado ganha seleção no item; o app troca a seleção pelo item", () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>(null);
      return (
        <ScrollRow label="Categorias" value={value} onValueChange={setValue}>
          {chipItems()}
        </ScrollRow>
      );
    }
    render(<Controlled />);
    expect(document.querySelector("[data-selected]")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Bonés" }));
    expect(itemOf("Bonés")).toHaveAttribute("data-selected");
  });

  describe("avisos em dev", () => {
    function errors() {
      return vi.spyOn(console, "error").mockImplementation(() => {});
    }

    it("ScrollRowItem fora de uma ScrollRow (ou embrulhado) avisa", () => {
      const spy = errors();
      render(
        <ul>
          <ScrollRowItem value="solto">Solto</ScrollRowItem>
        </ul>,
      );
      expect(spy).toHaveBeenCalledWith(expect.stringContaining("filho direto"));
    });

    it("valor que não está nos itens avisa", () => {
      const spy = errors();
      render(
        <ScrollRow label="Categorias" defaultValue="chapeus">
          {chipItems()}
        </ScrollRow>,
      );
      expect(spy).toHaveBeenCalledWith(expect.stringContaining('"chapeus"'));
    });

    it("value sem nenhum ScrollRowItem com valor avisa", () => {
      const spy = errors();
      render(
        <ScrollRow label="Clientes" value="ana">
          <span>Ana</span>
        </ScrollRow>,
      );
      expect(spy).toHaveBeenCalledWith(
        expect.stringContaining("nenhum `ScrollRowItem` tem `value`"),
      );
    });

    it("value repetido entre itens avisa", () => {
      const spy = errors();
      render(
        <ScrollRow label="Tamanhos">
          <ScrollRowItem value="p">{() => <button type="button">P</button>}</ScrollRowItem>
          <ScrollRowItem value="p">{() => <button type="button">P de novo</button>}</ScrollRowItem>
        </ScrollRow>,
      );
      expect(spy).toHaveBeenCalledWith(expect.stringContaining('`value` "p" repetido'));
    });

    it("seleção sem label avisa", () => {
      const spy = errors();
      render(<ScrollRow>{chipItems()}</ScrollRow>);
      expect(spy).toHaveBeenCalledWith(expect.stringContaining("sem `label`"));
    });

    it("o item marcado sem estado anunciado avisa", () => {
      const spy = errors();
      render(
        <ScrollRow label="Cores" defaultValue="azul">
          <ScrollRowItem value="azul">
            {({ select }) => (
              <button type="button" onClick={select}>
                Azul
              </button>
            )}
          </ScrollRowItem>
        </ScrollRow>,
      );
      expect(spy).toHaveBeenCalledWith(expect.stringContaining("estado anunciado"));
    });

    it("arrows never e swipe false no mesmo breakpoint avisa", () => {
      const spy = errors();
      render(
        <ScrollRow label="Fotos" arrows={{ base: "auto", lg: "never" }} swipe={{ md: false }}>
          <span>Foto</span>
        </ScrollRow>,
      );
      expect(spy).toHaveBeenCalledWith(expect.stringContaining("`lg`"));
    });
  });
});

describe("ScrollRow itemWidth", () => {
  const covers = (props: Partial<Parameters<typeof ScrollRow>[0]> = {}) => (
    <ScrollRow label="Álbuns" {...props}>
      <a href="/albuns/1">Capa 1</a>
      <a href="/albuns/2">Capa 2</a>
    </ScrollRow>
  );
  const viewportOf = (container: HTMLElement) =>
    container.querySelector<HTMLElement>('[data-slot="scroll-row-viewport"]');

  it("sem itemWidth, cada item mede o próprio conteúdo (nenhuma largura)", () => {
    const { container } = render(covers());
    expect(viewportOf(container)?.style.getPropertyValue("--sriw-base")).toBe("");
    for (const item of screen.getAllByRole("listitem")) {
      expect(item.className).not.toContain("--sriw");
    }
  });

  it("token e valor CSS por breakpoint viram a largura de todos os itens", () => {
    const { container } = render(covers({ itemWidth: { base: "36", md: "11rem" } }));
    const viewport = viewportOf(container);
    expect(viewport?.style.getPropertyValue("--sriw-base")).toBe("calc(var(--spacing) * 36)");
    expect(viewport?.style.getPropertyValue("--sriw-md")).toBe("11rem");
    for (const item of screen.getAllByRole("listitem")) {
      expect(item).toHaveClass("w-(--sriw-base)", "md:w-(--sriw-md)");
    }
  });

  it("só a partir de um breakpoint: abaixo dele o item mede o conteúdo", () => {
    const { container } = render(covers({ itemWidth: { md: "176px" } }));
    const viewport = viewportOf(container);
    expect(viewport?.style.getPropertyValue("--sriw-base")).toBe("auto");
    expect(viewport?.style.getPropertyValue("--sriw-md")).toBe("176px");
  });

  it("o padrão vem do KitDefaults, e a instância vence", () => {
    const { container, rerender } = render(
      <KitDefaults value={{ ScrollRow: { itemWidth: "40" } }}>{covers()}</KitDefaults>,
    );
    expect(viewportOf(container)?.style.getPropertyValue("--sriw-base")).toBe(
      "calc(var(--spacing) * 40)",
    );
    rerender(
      <KitDefaults value={{ ScrollRow: { itemWidth: "40" } }}>
        {covers({ itemWidth: "150px" })}
      </KitDefaults>,
    );
    expect(viewportOf(container)?.style.getPropertyValue("--sriw-base")).toBe("150px");
  });

  it("valor inválido diz como corrigir", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(covers({ itemWidth: "largo" }))).toThrow(
      "ScrollRow: itemWidth: valor inválido",
    );
  });
});

describe("ScrollRow bleed dentro das calhas", () => {
  it("a Page e o Container definem --page-gutter e a viewport com bleed o lê", () => {
    const { container } = render(
      <>
        <Page>
          <ScrollRow label="A" bleed>
            <span>1</span>
          </ScrollRow>
        </Page>
        <Container>
          <ScrollRow label="B" bleed>
            <span>2</span>
          </ScrollRow>
        </Container>
      </>,
    );
    const hosts = [
      container.querySelector('[data-slot="page"]'),
      container.querySelector('[data-slot="container"]'),
    ];
    for (const host of hosts) {
      expect(host).not.toBeNull();
      expect(host?.className).toContain("[--page-gutter:");
      const viewport = host?.querySelector('[data-slot="scroll-row-viewport"]');
      expect(viewport?.className).toContain("-mx-[var(--page-gutter,0px)]");
      expect(viewport?.className).toContain("px-[var(--page-gutter,0px)]");
    }
  });

  it("sem calhas (gutters=false ou fora da Page) a variável não é definida", () => {
    const { container } = render(
      <>
        <Container gutters={false}>
          <ScrollRow label="A" bleed>
            <span>1</span>
          </ScrollRow>
        </Container>
        <ScrollRow label="B" bleed>
          <span>2</span>
        </ScrollRow>
      </>,
    );
    const host = container.querySelector('[data-slot="container"]');
    expect(host).not.toBeNull();
    expect(host?.className).not.toContain("--page-gutter");
    for (const el of container.querySelectorAll('[data-slot="scroll-row"]')) {
      expect(el.closest('[class*="[--page-gutter:"]')).toBeNull();
    }
  });
});
