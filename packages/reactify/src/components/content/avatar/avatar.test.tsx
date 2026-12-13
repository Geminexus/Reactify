import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

import { KitDefaults } from "../../../lib/kit-defaults";
import { stubIntersectionObserver } from "../../../test/intersection-observer";
import { Avatar } from "./avatar";
import { AvatarGroup } from "./avatar-group";

/**
 * Troca o `Image` do navegador (que o Base UI usa para pré-carregar a foto)
 * por um que só anota cada endereço pedido, sem carregar nada.
 */
function stubImageRequests() {
  const requested: string[] = [];
  vi.stubGlobal(
    "Image",
    class {
      complete = false;
      naturalWidth = 0;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(value: string) {
        requested.push(value);
      }
      set srcset(value: string) {
        requested.push(value);
      }
    },
  );
  return requested;
}

describe("Avatar: carga preguiçosa da foto", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("só pede a foto quando o avatar chega perto da área visível", () => {
    const requested = stubImageRequests();
    const { intersect } = stubIntersectionObserver();
    const { container } = render(<Avatar name="Maria da Silva" src="/fotos/maria.jpg" />);
    const root = container.firstElementChild!;

    expect(requested).toEqual([]);
    // A reserva segue à vista enquanto a foto não foi pedida.
    expect(screen.getByRole("img", { name: "Maria da Silva" })).toHaveTextContent("MS");

    intersect(root, true);
    expect(requested).toEqual(["/fotos/maria.jpg"]);
  });

  it('com loading="eager" no slotProps.image, pede a foto na hora, sem observar', () => {
    const requested = stubImageRequests();
    const { observers } = stubIntersectionObserver();
    render(
      <Avatar
        name="Maria da Silva"
        src="/fotos/maria.jpg"
        slotProps={{ image: { loading: "eager" } }}
      />,
    );

    expect(requested).toEqual(["/fotos/maria.jpg"]);
    expect(observers).toHaveLength(0);
  });

  it("sem src nem srcSet, não cria observer", () => {
    const { observers } = stubIntersectionObserver();
    render(<Avatar name="Maria da Silva" />);

    expect(observers).toHaveLength(0);
  });
});

describe("Avatar", () => {
  it("sem src, mostra as iniciais como imagem com o nome por extenso", () => {
    render(<Avatar name="Maria da Silva" />);

    const avatar = screen.getByRole("img", { name: "Maria da Silva" });
    expect(avatar).toHaveTextContent("MS");
    // As letras ficam fora da leitura: o nome vem do rótulo.
    expect(screen.getByText("MS")).toHaveAttribute("aria-hidden", "true");
  });

  it("marca a raiz com data-fallback enquanto a reserva está à vista", () => {
    const { container } = render(<Avatar name="Maria da Silva" src="/fotos/maria.jpg" />);

    expect(container.firstElementChild).toHaveAttribute("data-fallback");
  });

  it('com alt="" fica fora da árvore acessível', () => {
    const { container } = render(<Avatar name="Maria da Silva" alt="" />);

    expect(screen.queryByRole("img")).toBeNull();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("alt troca o nome acessível", () => {
    render(<Avatar name="Mercado Central" alt="Logo do Mercado Central" />);

    expect(screen.getByRole("img", { name: "Logo do Mercado Central" })).toBeInTheDocument();
  });

  it("sem name nem alt, avisa em dev e fica decorativo", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(<Avatar />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining("Avatar sem `name` nem `alt`"));
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    error.mockRestore();
  });

  it("o anel usa a cor da marca com true e o sólido do tom com um tom", () => {
    const { container, rerender } = render(<Avatar name="Ana Paula" ring />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--avatar-ring-color")).toBe("var(--brand)");

    rerender(<Avatar name="Ana Paula" ring="success" />);
    expect(root.style.getPropertyValue("--avatar-ring-color")).toBe("var(--state-success-solid)");
  });

  it("variant flat pinta a reserva na cor cheia", () => {
    render(<Avatar name="Azul" color="#1d4ed8" variant="flat" />);

    expect(screen.getByRole("img", { name: "Azul" })).toHaveClass("bg-(--kit-color)");
  });

  it("fallback em função recebe as iniciais e soma ao padrão pelo renderDefault", () => {
    const fallback = vi.fn((vars: { initials: string }, renderDefault: () => ReactNode) => (
      <>
        {renderDefault()}
        <span>+</span>
      </>
    ));
    render(<Avatar name="Maria da Silva" fallback={fallback} />);

    expect(fallback).toHaveBeenCalledWith(
      { name: "Maria da Silva", initials: "MS" },
      expect.any(Function),
    );
    expect(screen.getByRole("img", { name: "Maria da Silva" })).toHaveTextContent("MS+");
  });

  it("o fallback e o rounded da chave Avatar valem; o rounded da global não chega", () => {
    const { container, rerender } = render(
      <KitDefaults value={{ global: { rounded: "md" } }}>
        <Avatar name="Maria da Silva" />
      </KitDefaults>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("rounded-full");

    rerender(
      <KitDefaults value={{ Avatar: { rounded: "md", fallback: "?" } }}>
        <Avatar name="Maria da Silva" />
      </KitDefaults>,
    );
    expect(root).toHaveClass("rounded-md");
    expect(screen.getByRole("img", { name: "Maria da Silva" })).toHaveTextContent("?");
  });
});

describe("AvatarGroup", () => {
  const team = ["Maria da Silva", "João Pereira", "Ana Paula", "Carlos Lima", "Beatriz Rocha"];

  it("com max, mostra os primeiros e o +N com o nome por extenso", () => {
    render(
      <AvatarGroup max={3} label="Responsáveis">
        {team.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>,
    );

    expect(screen.getByRole("group", { name: "Responsáveis" })).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(4);
    const more = screen.getByRole("img", { name: "Mais 2 pessoas" });
    expect(more).toHaveTextContent("+2");
  });

  it("um a mais usa o singular", () => {
    render(
      <AvatarGroup max={4}>
        {team.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>,
    );

    expect(screen.getByRole("img", { name: "Mais 1 pessoa" })).toBeInTheDocument();
  });

  it("max inválido avisa em dev e mostra todos", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <AvatarGroup max={0}>
        {team.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>,
    );

    expect(error).toHaveBeenCalledWith(expect.stringContaining("AvatarGroup: `max` 0"));
    expect(screen.getAllByRole("img")).toHaveLength(5);
    error.mockRestore();
  });

  it("o +N segue o tamanho padrão do Avatar quando o grupo não diz o seu", () => {
    render(
      <KitDefaults value={{ Avatar: { size: "sm" } }}>
        <AvatarGroup max={1}>
          <Avatar name="Maria da Silva" />
          <Avatar name="João Pereira" />
        </AvatarGroup>
      </KitDefaults>,
    );

    const more = screen.getByRole("img", { name: "Mais 1 pessoa" }).parentElement!;
    expect(more.className).toContain("[--avatar-size:--spacing(8)]");
  });

  it("o slot more embrulha o padrão num botão que mantém o anúncio", () => {
    const onOpen = vi.fn();
    render(
      <AvatarGroup
        max={3}
        slots={{
          more: ({ count, hidden }, renderDefault) => (
            <button type="button" onClick={() => onOpen(count, hidden.length)}>
              {renderDefault()}
            </button>
          ),
        }}
      >
        {team.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>,
    );

    screen.getByRole("button", { name: "Mais 2 pessoas" }).click();
    expect(onOpen).toHaveBeenCalledWith(2, 2);
  });

  it("no xs e no sm, a segunda inicial some; no md e fora do grupo, fica", () => {
    render(
      <>
        <AvatarGroup size="sm">
          <Avatar name="Ana Paula" />
          <Avatar name="Carlos Lima" size={{ base: "sm", md: "md" }} />
        </AvatarGroup>
        <Avatar name="Beatriz Rocha" size="sm" />
      </>,
    );

    const [ana, carlos, beatriz] = screen.getAllByRole("img");
    expect(ana).toHaveTextContent("AP");
    expect(screen.getByText("P")).toHaveClass("hidden");
    expect(screen.getByText("L")).toHaveClass("hidden", "md:inline");
    expect(carlos).toHaveTextContent("CL");
    expect(beatriz.querySelector(".hidden")).toBeNull();
  });

  it("o tamanho do grupo vale no avatar sem tamanho, e o do avatar vence", () => {
    render(
      <KitDefaults value={{ Avatar: { size: "xs" } }}>
        <AvatarGroup size="lg">
          <Avatar name="Maria da Silva" />
          <Avatar name="João Pereira" size="sm" />
        </AvatarGroup>
      </KitDefaults>,
    );

    const [maria, joao] = screen.getAllByRole("img").map((img) => img.parentElement!);
    expect(maria.className).toContain("[--avatar-size:--spacing(16)]");
    expect(joao.className).toContain("[--avatar-size:--spacing(8)]");
  });
});

describe("Avatar: link, tamanho livre e foto já carregada", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("href faz do avatar um link pelo linkRenderer, com o nome dele", () => {
    render(<Avatar name="Ana Souza" href="/clientes/ana" />);
    expect(screen.getByRole("link", { name: "Ana Souza" })).toHaveAttribute(
      "href",
      "/clientes/ana",
    );
  });

  it("size numérico vira o lado na escala do kit", () => {
    const { container } = render(<Avatar name="Ana Souza" size={56} />);
    const root = container.querySelector<HTMLElement>('[data-slot="avatar"]');
    expect(root?.style.getPropertyValue("--avatar-size")).toBe("calc(var(--spacing) * 14)");
  });

  it("a foto que já carregou aparece direto ao remontar, sem as iniciais", async () => {
    // O `Image` do jsdom nunca carrega: este avisa o `onload` logo depois do `src`.
    vi.stubGlobal(
      "Image",
      class {
        onload: (() => void) | null = null;
        complete = false;
        naturalWidth = 0;
        set src(_value: string) {
          queueMicrotask(() => {
            this.complete = true;
            this.naturalWidth = 64;
            this.onload?.();
          });
        }
      },
    );
    const first = render(<Avatar name="Bruno Lima" src="/fotos/bruno-cache.jpg" />);
    await screen.findByRole("img", { name: "Bruno Lima" }, { timeout: 1000 });
    await vi.waitFor(() => expect(first.container.querySelector("img")).not.toBeNull());
    first.unmount();

    const again = render(<Avatar name="Bruno Lima" src="/fotos/bruno-cache.jpg" />);
    // Na primeira pintura: a foto, sem a reserva.
    expect(again.container.querySelector("img")).not.toBeNull();
    expect(again.container.querySelector("[data-fallback]")).toBeNull();
    expect(screen.queryByText("BL")).not.toBeInTheDocument();
  });
});
