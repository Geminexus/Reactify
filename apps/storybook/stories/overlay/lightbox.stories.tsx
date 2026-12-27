import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Image } from "@geminexus/reactify/components/content/image/image";
import { Lightbox, LightboxGroup } from "@geminexus/reactify/components/overlay/lightbox/lightbox";
import preview from "../../.storybook/preview";
// A mesma fonte dos exemplos do site (uma só, sem cópia).
import { backpackPhotos } from "../../../docs/examples/lightbox/fotos";

const meta = preview.meta({
  title: "Sobreposição/Lightbox",
  component: Lightbox,
  args: {
    items: backpackPhotos,
    label: "Fotos da mochila de lona",
    loop: false,
    trigger: <Button variant="outlined">Ver as fotos</Button>,
  },
  argTypes: {
    items: { control: false, description: "As imagens da galeria, na ordem." },
    trigger: { control: false, description: "O elemento que abre a galeria." },
    label: { control: "text", description: "Nome acessível da galeria." },
    loop: {
      control: "boolean",
      description: "Depois da última imagem, a seta volta à primeira.",
      table: { defaultValue: { summary: "false" } },
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A imagem em tela cheia: uma foto ampliada (`zoom` na `Image`) ou a galeria com setas, gesto, contador e legenda.",
      },
    },
  },
});

export const Playground = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // A galeria vai para um portal no body, fora do canvas da story.
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Ver as fotos" });

    await userEvent.click(trigger);
    const dialog = await body.findByRole("dialog", { name: "Fotos da mochila de lona" });
    await expect(within(dialog).getByText("1 / 4")).toBeVisible();

    // → passa à próxima foto, com a legenda dela.
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(within(dialog).getByText("2 / 4")).toBeVisible());
    await expect(
      within(dialog).getByText("Bolso lateral para garrafa de até 750 ml"),
    ).toBeVisible();

    // Esc fecha e o foco volta a quem abriu.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

export const GrupoDeImagens = meta.story({
  name: "Grupo de imagens",
  render: () => (
    <LightboxGroup label="Fotos da mochila de lona">
      <div className="grid w-80 grid-cols-2 gap-2">
        {backpackPhotos.map((photo) => (
          <Image
            key={photo.id}
            src={photo.thumb}
            zoomSrc={photo.src}
            alt={photo.alt}
            caption={photo.caption}
            aspect="photo"
            rounded="lg"
            zoom
          />
        ))}
      </div>
    </LightboxGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    // A galeria abre na foto clicada (a terceira), na ordem da página.
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Ampliar: Mochila aberta, com um notebook no compartimento",
      }),
    );
    const dialog = await body.findByRole("dialog", { name: "Fotos da mochila de lona" });
    await waitFor(() => expect(within(dialog).getByText("3 / 4")).toBeVisible());
    await userEvent.click(within(dialog).getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument());
  },
  parameters: {
    docs: {
      description: {
        story: "`Image` com `zoom` dentro de um `LightboxGroup`: as miniaturas viram a galeria.",
      },
    },
  },
});

export const Customizado = meta.story({
  args: {
    items: backpackPhotos.slice(0, 2),
    defaultOpen: true,
    classNames: {
      counter: "font-semibold text-foreground",
      caption: "text-title",
      image: "rounded-xl",
    },
  },
  parameters: {
    docs: {
      description: {
        story: "`classNames` em `counter`, `caption` e `image`, com a galeria já aberta.",
      },
    },
  },
});
