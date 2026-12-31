import { useState } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Lightbox, LightboxGroup, preloadLightbox } from "./lightbox";
import { Image } from "../../content/image/image";

const photos = [
  { src: "/fotos/frente.jpg", alt: "Mochila de frente", caption: "Frente" },
  { src: "/fotos/lado.jpg", alt: "Mochila de lado", caption: "Lado" },
  { src: "/fotos/costas.jpg", alt: "Mochila de costas", caption: "Costas" },
];

// A galeria é baixada na primeira abertura; pré-carregada, o `findBy` não
// esbarra na primeira transformação do módulo.
beforeAll(async () => {
  await preloadLightbox();
});

describe("Lightbox", () => {
  it("abre pelo trigger, anda com as setas do teclado e fecha no Esc devolvendo o foco", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(
      <Lightbox
        items={photos}
        label="Fotos da mochila"
        onIndexChange={onIndexChange}
        trigger={<button type="button">Ver fotos</button>}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Ver fotos" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Fotos da mochila" });
    expect(within(dialog).getByText("1 / 3")).toBeInTheDocument();
    expect(within(dialog).getByText("Frente")).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    await waitFor(() => expect(within(dialog).getByText("Lado")).toBeInTheDocument());
    // Sem `loop`, a ponta não dá a volta.
    await user.keyboard("{End}{ArrowRight}");
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    await user.keyboard("{Home}");
    expect(onIndexChange).toHaveBeenLastCalledWith(0);

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("com loop, a seta da última volta à primeira; com uma imagem, não há contador", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const { unmount } = render(
      <Lightbox items={photos} defaultOpen defaultIndex={2} loop onIndexChange={onIndexChange} />,
    );
    await screen.findByRole("dialog", { name: "Imagem ampliada" });
    // O foco entra na galeria (no Fechar) antes de as setas valerem.
    await waitFor(() => expect(screen.getByRole("button", { name: "Fechar" })).toHaveFocus());
    await user.keyboard("{ArrowRight}");
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    unmount();

    render(<Lightbox items={photos.slice(0, 1)} defaultOpen />);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("data-single");
    expect(within(dialog).queryByText(/\d \/ \d/)).not.toBeInTheDocument();
  });

  it("Image com zoom abre a própria imagem; num LightboxGroup, a galeria abre na clicada", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Image
        src="/fotos/mini.jpg"
        zoomSrc="/fotos/alta.jpg"
        alt="Caneca"
        caption="Caneca 350 ml"
        zoom
      />,
    );
    await user.click(screen.getByRole("button", { name: "Ampliar: Caneca" }));
    const single = await screen.findByRole("dialog", { name: "Caneca" });
    expect(within(single).getByRole("img", { name: "Caneca" })).toHaveAttribute(
      "src",
      "/fotos/alta.jpg",
    );
    expect(within(single).getByText("Caneca 350 ml")).toBeInTheDocument();
    unmount();

    render(
      <LightboxGroup label="Fotos da mochila">
        {photos.map((photo) => (
          <Image key={photo.src} src={photo.src} alt={photo.alt} caption={photo.caption} zoom />
        ))}
      </LightboxGroup>,
    );
    await user.click(screen.getByRole("button", { name: "Ampliar: Mochila de lado" }));
    const gallery = await screen.findByRole("dialog", { name: "Fotos da mochila" });
    expect(within(gallery).getByText("2 / 3")).toBeInTheDocument();
  });

  it("amplia pelos botões e pelas teclas, e o botão sem para onde ir fica desabilitado", async () => {
    const user = userEvent.setup();
    render(<Lightbox items={photos} defaultOpen maxZoom={4} />);
    const dialog = await screen.findByRole("dialog");
    const image = () => within(dialog).getByRole("img", { name: "Mochila de frente" });
    const zoomIn = within(dialog).getByRole("button", { name: "Aproximar" });
    const zoomOut = within(dialog).getByRole("button", { name: "Afastar" });
    const fit = within(dialog).getByRole("button", { name: "Ajustar à tela" });
    await waitFor(() =>
      expect(within(dialog).getByRole("button", { name: "Fechar" })).toHaveFocus(),
    );
    expect(dialog).not.toHaveAttribute("data-zoomed");
    expect(zoomOut).toHaveAttribute("aria-disabled", "true");
    expect(fit).toHaveAttribute("aria-disabled", "true");

    await user.click(zoomIn);
    expect(dialog).toHaveAttribute("data-zoomed");
    expect(image().style.transform).toContain("scale(2)");
    await user.keyboard("+");
    expect(image().style.transform).toContain("scale(4)");
    // No máximo, aproximar não tem para onde ir; o foco segue na galeria.
    expect(zoomIn).toHaveAttribute("aria-disabled", "true");
    await user.keyboard("-");
    expect(image().style.transform).toContain("scale(2)");
    await user.keyboard("0");
    expect(dialog).not.toHaveAttribute("data-zoomed");
    expect(image().style.transform).toBe("");
  });

  it("ampliada, a seta desloca a imagem em vez de trocar; trocar de foto desfaz o zoom", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<Lightbox items={photos} defaultOpen onIndexChange={onIndexChange} />);
    const dialog = await screen.findByRole("dialog");
    await waitFor(() =>
      expect(within(dialog).getByRole("button", { name: "Fechar" })).toHaveFocus(),
    );
    await user.keyboard("+{ArrowRight}");
    expect(onIndexChange).not.toHaveBeenCalled();
    expect(dialog).toHaveAttribute("data-zoomed");
    // Home segue levando à primeira e à última; a foto nova nasce ajustada.
    await user.keyboard("{End}");
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    await waitFor(() => expect(dialog).not.toHaveAttribute("data-zoomed"));
    await user.keyboard("{ArrowLeft}");
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
  });

  it("sem `zoomable`, não há botões de zoom nem teclas", async () => {
    const user = userEvent.setup();
    render(<Lightbox items={photos} defaultOpen zoomable={false} />);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).queryByRole("button", { name: "Aproximar" })).not.toBeInTheDocument();
    await waitFor(() =>
      expect(within(dialog).getByRole("button", { name: "Fechar" })).toHaveFocus(),
    );
    await user.keyboard("+");
    expect(dialog).not.toHaveAttribute("data-zoomed");
  });

  it("as miniaturas marcam a imagem à vista e levam à foto clicada", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<Lightbox items={photos} defaultOpen thumbnails onIndexChange={onIndexChange} />);
    const dialog = await screen.findByRole("dialog");
    const first = within(dialog).getByRole("button", { name: "Imagem 1 de 3: Mochila de frente" });
    expect(first).toHaveAttribute("aria-current", "true");
    await user.click(
      within(dialog).getByRole("button", { name: "Imagem 3 de 3: Mochila de costas" }),
    );
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    await waitFor(() =>
      expect(
        within(dialog).getByRole("button", { name: "Imagem 3 de 3: Mochila de costas" }),
      ).toHaveAttribute("aria-current", "true"),
    );
    expect(first).not.toHaveAttribute("aria-current");
  });

  it("uma imagem só não tem miniaturas", async () => {
    render(<Lightbox items={photos.slice(0, 1)} defaultOpen thumbnails />);
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).queryByRole("button", { name: /^Imagem 1 de 1/ }),
    ).not.toBeInTheDocument();
  });
});

describe("LightboxGroup com imagens que mudam", () => {
  let setShown: (next: typeof photos) => void = () => {};
  function Gallery() {
    const [shown, set] = useState(photos);
    setShown = set;
    return (
      <LightboxGroup label="Fotos da mochila">
        {shown.map((photo) => (
          <Image key={photo.src} src={photo.src} alt={photo.alt} caption={photo.caption} zoom />
        ))}
      </LightboxGroup>
    );
  }
  const extra = { src: "/fotos/detalhe.jpg", alt: "Detalhe do zíper", caption: "Zíper" };

  it("a imagem à vista segue à vista quando outras entram; se ela sai, fica a vizinha", async () => {
    const user = userEvent.setup();
    render(<Gallery />);
    await user.click(screen.getByRole("button", { name: "Ampliar: Mochila de lado" }));
    const dialog = await screen.findByRole("dialog", { name: "Fotos da mochila" });
    expect(within(dialog).getByText("2 / 3")).toBeInTheDocument();

    // Entrou uma foto antes: a de lado segue à vista, agora na terceira posição.
    act(() => setShown([extra, ...photos]));
    await waitFor(() => expect(within(dialog).getByText("3 / 4")).toBeInTheDocument());
    expect(within(dialog).getByText("Lado")).toBeInTheDocument();

    // Saiu a própria foto à vista: fica a que tomou o lugar dela.
    act(() => setShown([extra, photos[0]!, photos[2]!]));
    await waitFor(() => expect(within(dialog).getByText("3 / 3")).toBeInTheDocument());
    expect(within(dialog).getByText("Costas")).toBeInTheDocument();

    // Saiu a última, que estava à vista: fica a nova última.
    act(() => setShown([extra, photos[0]!]));
    await waitFor(() => expect(within(dialog).getByText("2 / 2")).toBeInTheDocument());
    expect(within(dialog).getByText("Frente")).toBeInTheDocument();
  });

  it("sem nenhuma imagem, a galeria fecha", async () => {
    const user = userEvent.setup();
    render(<Gallery />);
    await user.click(screen.getByRole("button", { name: "Ampliar: Mochila de frente" }));
    await screen.findByRole("dialog", { name: "Fotos da mochila" });
    act(() => setShown([]));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
