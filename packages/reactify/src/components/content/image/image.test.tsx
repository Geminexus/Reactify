import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Image } from "./image";

const photo = "/fotos/caneca.jpg";

// Desenha no servidor e hidrata no cliente; a limpeza fica no `afterEach`.
const hydrated: Array<() => void> = [];
async function hydrate(element: ReactElement) {
  const container = document.createElement("div");
  container.innerHTML = renderToString(element);
  document.body.append(container);
  let root: Root | undefined;
  await act(async () => {
    root = hydrateRoot(container, element);
  });
  await act(async () => {});
  hydrated.push(() => {
    act(() => root?.unmount());
    container.remove();
  });
  return container;
}

function imgOf(container: HTMLElement) {
  return container.querySelector("img") as HTMLImageElement;
}

describe("Image", () => {
  const originalDecode = HTMLImageElement.prototype.decode;
  afterEach(() => {
    for (const cleanup of hydrated.splice(0)) cleanup();
    vi.restoreAllMocks();
    HTMLImageElement.prototype.decode = originalDecode;
  });

  it("o evento error mostra a reserva com o alt e marca data-error", () => {
    const { container } = render(<Image src={photo} alt="Caneca 350 ml" aspect="square" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-loading");
    expect(screen.queryByRole("img", { name: "Caneca 350 ml" })).toBe(imgOf(container));

    fireEvent.error(imgOf(container));

    expect(root).toHaveAttribute("data-error");
    expect(root).not.toHaveAttribute("data-loading");
    // A imagem quebrada sai; a reserva leva o nome no mesmo tamanho (a raiz).
    expect(imgOf(container)).toBeNull();
    const fallback = screen.getByRole("img", { name: "Caneca 350 ml" });
    expect(fallback).toHaveAttribute("data-slot", "image-fallback");
  });

  it("o load tira o data-loading e mostra a imagem", () => {
    const { container } = render(<Image src={photo} alt="Caneca 350 ml" />);
    const root = container.firstElementChild as HTMLElement;

    fireEvent.load(imgOf(container));

    expect(root).not.toHaveAttribute("data-loading");
    expect(imgOf(container)).toBeInTheDocument();
  });

  it("sem src, a reserva fica à vista desde o início", () => {
    const { container } = render(<Image alt="Produto sem foto" aspect="photo" />);

    expect(container.firstElementChild).toHaveAttribute("data-error");
    expect(screen.getByRole("img", { name: "Produto sem foto" })).toBeInTheDocument();
  });

  it('com alt="" a reserva é decorativa', () => {
    const { container } = render(<Image alt="" />);

    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector('[data-slot="image-fallback"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("o HTML do servidor não esconde a imagem (sem data-loading)", () => {
    const html = renderToString(<Image src={photo} alt="Caneca 350 ml" aspect="square" />);

    // O atributo (a classe `group-data-loading/image:` também cita o nome).
    expect(html).not.toMatch(/\sdata-loading[=\s>]/);
    expect(html).toContain("<img");
  });

  it("a imagem eager que ainda baixa na hidratação não some (nunca passa por data-loading)", async () => {
    // O jsdom dispara o `load` logo depois: o histórico do estado mostra se a
    // imagem passou por `loading` (transparente) no caminho.
    const seen: boolean[] = [];
    const container = await hydrate(
      <Image
        src={photo}
        alt="Coleção de outono"
        loading="eager"
        fetchPriority="high"
        classNames={{
          image: ({ loading }) => {
            seen.push(loading);
            return undefined;
          },
        }}
      />,
    );

    expect(imgOf(container)).toBeInTheDocument();
    expect(seen).not.toContain(true);
    expect(container.firstElementChild).not.toHaveAttribute("data-loading");
  });

  it("a imagem lazy do HTML do servidor também não some ao hidratar", async () => {
    const container = await hydrate(<Image src={photo} alt="Caneca 350 ml" aspect="square" />);

    expect(container.firstElementChild).not.toHaveAttribute("data-loading");
  });

  it("montada no cliente com eager, entra sem esperar (sem data-loading)", () => {
    const { container } = render(<Image src={photo} alt="" loading="eager" />);

    expect(container.firstElementChild).not.toHaveAttribute("data-loading");
  });

  it("lê o erro que chegou antes da hidratação (complete, sem naturalWidth, decode falha)", async () => {
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(0);
    HTMLImageElement.prototype.decode = vi.fn(() => Promise.reject(new Error("quebrada")));

    const container = await hydrate(<Image src={photo} alt="Caneca 350 ml" />);

    await waitFor(() => expect(container.firstElementChild).toHaveAttribute("data-error"));
  });

  it("SVG só com viewBox (naturalWidth 0) que decodifica não vira erro", async () => {
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(0);
    const decode = vi.fn(() => Promise.resolve());
    HTMLImageElement.prototype.decode = decode;

    const { container } = render(<Image src="/logos/loja.svg" alt="Loja" />);

    await waitFor(() => expect(decode).toHaveBeenCalled());
    // Deixa a promessa do `decode` assentar antes de olhar o estado.
    await act(async () => {});
    expect(container.firstElementChild).not.toHaveAttribute("data-error");
    expect(imgOf(container)).toBeInTheDocument();
  });

  it("a imagem já carregada antes da hidratação entra sem esperar o load", async () => {
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(320);

    const container = await hydrate(<Image src={photo} alt="Caneca 350 ml" />);

    expect(container.firstElementChild).not.toHaveAttribute("data-loading");
    expect(imgOf(container)).toBeInTheDocument();
  });

  it("troca de src volta a carregar", () => {
    const { container, rerender } = render(<Image src={photo} alt="Caneca" />);
    fireEvent.error(imgOf(container));
    expect(container.firstElementChild).toHaveAttribute("data-error");

    rerender(<Image src="/fotos/caneca-2.jpg" alt="Caneca" />);

    expect(container.firstElementChild).toHaveAttribute("data-loading");
    expect(imgOf(container)).toHaveAttribute("src", "/fotos/caneca-2.jpg");
  });

  it("carrega preguiçoso por padrão; a instância e o slotProps trocam", () => {
    const { container, rerender } = render(<Image src={photo} alt="" />);
    expect(imgOf(container)).toHaveAttribute("loading", "lazy");
    expect(imgOf(container)).toHaveAttribute("decoding", "async");

    rerender(<Image src={photo} alt="" loading="eager" fetchPriority="high" />);
    expect(imgOf(container)).toHaveAttribute("loading", "eager");
    expect(imgOf(container)).toHaveAttribute("fetchpriority", "high");

    rerender(
      <KitDefaults value={{ Image: { slotProps: { image: { loading: "eager" } } } }}>
        <Image src={photo} alt="" />
      </KitDefaults>,
    );
    expect(imgOf(container)).toHaveAttribute("loading", "eager");
  });

  it("repassa onLoad e onError do app", () => {
    const onLoad = vi.fn();
    const onError = vi.fn();
    const { container, rerender } = render(
      <Image src={photo} alt="" onLoad={onLoad} onError={onError} />,
    );
    fireEvent.load(imgOf(container));
    expect(onLoad).toHaveBeenCalledTimes(1);

    rerender(<Image src="/fotos/outra.jpg" alt="" onLoad={onLoad} onError={onError} />);
    fireEvent.error(imgOf(container));
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("com width e height no auto, reserva a proporção deles", () => {
    const { container } = render(<Image src={photo} alt="" width={640} height={480} />);

    expect(
      (container.firstElementChild as HTMLElement).style.getPropertyValue("--image-ratio"),
    ).toBe("640 / 480");
  });

  it("fallback em função embrulha a placa padrão", () => {
    render(
      <Image
        alt="Caneca 350 ml"
        fallback={({ alt }, renderDefault) => (
          <span>
            {renderDefault()}
            <span>{`Sem foto: ${alt}`}</span>
          </span>
        )}
      />,
    );

    expect(screen.getByRole("img", { name: "Caneca 350 ml" })).toHaveTextContent(
      "Sem foto: Caneca 350 ml",
    );
  });

  it("fallbackColor pinta a placa inteira na cor cheia", () => {
    render(<Image alt="Caneca 350 ml" fallbackColor="#0f766e" />);
    const plate = screen.getByRole("img", { name: "Caneca 350 ml" });

    expect(plate).toHaveClass("bg-(--kit-color)");
    expect(plate).not.toHaveClass("text-muted-foreground");
  });

  it("o fallbackColor e o rounded da chave Image valem; o rounded da global não chega", () => {
    const { container, rerender } = render(
      <KitDefaults value={{ global: { rounded: "lg" } }}>
        <Image alt="Caneca 350 ml" />
      </KitDefaults>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).not.toHaveClass("rounded-lg");

    rerender(
      <KitDefaults value={{ Image: { rounded: "lg", fallbackColor: "primary" } }}>
        <Image alt="Caneca 350 ml" />
      </KitDefaults>,
    );
    expect(root).toHaveClass("rounded-lg");
    expect(screen.getByRole("img", { name: "Caneca 350 ml" })).toHaveClass("bg-primary");
  });
});
