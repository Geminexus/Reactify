import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Avatar } from "./avatar";
import { AvatarGroup } from "./avatar-group";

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
