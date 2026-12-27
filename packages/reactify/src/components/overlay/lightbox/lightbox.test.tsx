import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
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
});
