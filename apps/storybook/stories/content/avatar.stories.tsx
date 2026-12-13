import { useState } from "react";
import { expect, waitFor } from "storybook/test";

import { kitTones } from "@geminexus/reactify/foundations/vocabulary";
import { Avatar } from "@geminexus/reactify/components/content/avatar/avatar";
import { AvatarGroup } from "@geminexus/reactify/components/content/avatar/avatar-group";
import { Card } from "@geminexus/reactify/components/content/card/card";
import preview from "../../.storybook/preview";
import { brokenPhoto, people } from "./avatar.fixtures";

const sizes = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"] as const;
const [maria, joao, ana] = people;

const meta = preview.meta({
  title: "Conteúdo/Avatar",
  component: Avatar,
  args: {
    name: maria.name,
    src: maria.photo,
    size: "md",
    color: "neutral",
    rounded: "full",
    ring: false,
  },
  argTypes: {
    name: {
      control: "text",
      description: "Nome da pessoa ou da marca: nome acessível e iniciais.",
    },
    src: { control: "text", description: "URL da foto; sem ela, a reserva." },
    srcSet: { control: false, description: "As versões da foto, como no `<img>`." },
    sizes: { control: false, description: "A largura de exibição de cada versão do `srcSet`." },
    alt: {
      control: "text",
      description: 'Texto alternativo. Padrão: `name`. `""` deixa o avatar decorativo.',
    },
    size: {
      control: "inline-radio",
      options: sizes,
      description:
        "Lado: 24, 32, 40, 64, 96, 128, 160 ou 192px; um número é o lado livre em px. Aceita valor por breakpoint.",
      table: { defaultValue: { summary: "md" } },
    },
    color: {
      control: "select",
      options: kitTones,
      description: "Tom do fundo das iniciais.",
      table: { defaultValue: { summary: "neutral" } },
    },
    rounded: {
      control: "inline-radio",
      options: ["full", "xl", "md", "none"],
      description: "Raio; `md` ou `xl` para o logo de uma marca.",
      table: { defaultValue: { summary: "full" } },
    },
    ring: {
      control: "boolean",
      description: "Anel em volta: `true` na cor da marca; um tom usa o sólido dele.",
      table: { defaultValue: { summary: "false" } },
    },
    fallback: { control: false, description: "Reserva no lugar das iniciais." },
    badge: { control: false, description: "Marca no canto do fim (presença, contagem)." },
    className: { control: false, description: "Classes da raiz." },
    classNames: {
      control: false,
      description: "Classes por parte: `image`, `fallback` e `badge` (`avatarParts`).",
    },
    slotProps: { control: false, description: "Props do `<img>` em `image`." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Foto de pessoa ou marca, com as iniciais de reserva, anel opcional e o grupo com +N.",
      },
    },
  },
});

export const Playground = meta.story();

export const Variantes = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Os tamanhos com foto, com iniciais e com o ícone; os tons das iniciais; anel, raio de marca, imagem que falha e a marca de presença.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-4">
        {sizes.map((size) => (
          <div key={size} className="flex flex-col items-center gap-2">
            <Avatar name={maria.name} src={maria.photo} size={size} />
            <Avatar name={joao.name} size={size} />
            <Avatar size={size} alt="Cliente sem cadastro" />
            <span className="text-meta text-muted-foreground">{size}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {kitTones.map((color) => (
          <Avatar key={color} name={`${color} Tom`} color={color} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={ana.name} src={ana.photo} size="lg" ring />
        <Avatar name={joao.name} size="lg" ring="success" />
        <Avatar name="Mercado Central" size="lg" rounded="xl" color="primary" />
        <Avatar name={maria.name} src={brokenPhoto} size="lg" />
        <Avatar
          name={ana.name}
          src={ana.photo}
          size="lg"
          badge={
            <span className="block size-3.5 rounded-full bg-state-success-solid">
              <span className="sr-only">Online</span>
            </span>
          }
        />
      </div>
    </div>
  ),
});

export const Grupo = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Responsáveis por um pedido: três à vista e o +N com o nome por extenso. Num `Card`, o fio de separação é a cor do cartão.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-4">
      <AvatarGroup max={3} label="Responsáveis">
        {people.map((p) => (
          <Avatar key={p.id} name={p.name} src={p.photo} />
        ))}
      </AvatarGroup>
      <AvatarGroup size="sm" label="Equipe da entrega">
        {people.slice(0, 4).map((p) => (
          <Avatar key={p.id} name={p.name} src={p.photo} />
        ))}
      </AvatarGroup>
      <Card variant="tonal" className="max-w-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="text-ui">Pedido 1187</span>
          <AvatarGroup max={2} size="xs" label="Responsáveis pelo pedido 1187">
            {people.map((p) => (
              <Avatar key={p.id} name={p.name} src={p.photo} />
            ))}
          </AvatarGroup>
        </div>
      </Card>
    </div>
  ),
});

export const Perfil = meta.story({
  name: "Perfil (por breakpoint)",
  parameters: {
    docs: {
      description: {
        story: "O perfil do cliente: `xl` no celular e `2xl` a partir do `md`, com o anel.",
      },
    },
  },
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar name={ana.name} src={ana.photo} size={{ base: "xl", md: "2xl" }} ring />
      <div className="flex min-w-0 flex-col">
        <span className="text-title">{ana.name}</span>
        <span className="text-meta text-muted-foreground">{ana.role}</span>
      </div>
    </div>
  ),
});

export const TamanhoLivreELink = meta.story({
  name: "Tamanho livre, destaque e link",
  render: () => (
    <div className="flex items-end gap-4">
      <Avatar name={joao.name} src={joao.photo} size={56} href="/clientes/joao" />
      <Avatar name={ana.name} size="3xl" />
      <Avatar name={maria.name} src={maria.photo} size="4xl" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "size={56} é o lado livre (o degrau entre md e lg); 3xl (160) e 4xl (192) são os de destaque; href faz do avatar um link.",
      },
    },
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: joao.name });
    const free = link.firstElementChild as HTMLElement;
    const side = free.getBoundingClientRect();
    // Quadrado de 56px (a escala do kit em 1440 é 1).
    await expect(Math.round(side.width)).toBe(56);
    await expect(Math.round(side.height)).toBe(56);
    const big = canvas.getByRole("img", { name: maria.name }).closest("[data-slot=avatar]");
    await expect(Math.round((big as HTMLElement).getBoundingClientRect().width)).toBe(192);
  },
});

/** Monta e desmonta o mesmo avatar, como a lista que volta à tela. */
function Remount() {
  const [shown, setShown] = useState(true);
  return (
    <div className="flex items-center gap-4">
      <button type="button" className="text-ui underline" onClick={() => setShown((v) => !v)}>
        Alternar
      </button>
      {shown && <Avatar name={maria.name} src={maria.photo} size="lg" />}
    </div>
  );
}

export const SemPiscarAoRemontar = meta.story({
  name: "Sem piscar ao remontar",
  render: () => <Remount />,
  parameters: {
    docs: {
      description: {
        story: "A foto que já carregou aparece direto ao remontar, sem um quadro das iniciais.",
      },
    },
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await canvas.findByRole("img", { name: maria.name });
    // A primeira carga termina (o `<img>` entra no lugar da reserva).
    await waitFor(() => expect(canvasElement.querySelector("img")).not.toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Alternar" }));
    await userEvent.click(canvas.getByRole("button", { name: "Alternar" }));
    // Logo depois de montar de novo: a foto, sem a reserva.
    await expect(canvasElement.querySelector("img")).not.toBeNull();
    await expect(canvasElement.querySelector("[data-fallback]")).toBeNull();
  },
});

export const Celular = meta.story({
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: { layout: "padded" },
  render: () => (
    <ul className="flex flex-col divide-y divide-border">
      {people.map((p) => (
        <li key={p.id} className="flex items-center gap-3 py-2">
          {/* O nome está ao lado: o avatar é decorativo. */}
          <Avatar name={p.name} src={p.photo} alt="" />
          <div className="flex min-w-0 flex-col">
            <span className="text-ui">{p.name}</span>
            <span className="text-meta text-muted-foreground">{p.role}</span>
          </div>
        </li>
      ))}
    </ul>
  ),
});

export const Customizado = meta.story({
  parameters: {
    docs: {
      description: {
        story: "`classNames` em `fallback` e `badge`, num raio de marca (`rounded`).",
      },
    },
  },
  args: {
    name: "Mercado Central",
    src: undefined,
    size: "lg",
    rounded: "lg",
    classNames: {
      fallback: "bg-primary text-primary-foreground tracking-wide",
      badge: "p-1",
    },
    badge: (
      <span className="block rounded-full bg-primary px-1.5 text-caption text-primary-foreground tabular-nums">
        3<span className="sr-only"> pedidos novos</span>
      </span>
    ),
  },
});
