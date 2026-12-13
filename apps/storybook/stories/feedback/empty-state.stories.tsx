import type { ReactNode } from "react";
import { expect, fn } from "storybook/test";
import { FileTextIcon, InboxIcon, PackageIcon, PlusIcon, UploadIcon } from "lucide-react";

import { EmptyState } from "@geminexus/reactify/components/feedback/empty-state/empty-state";
import { QueryState } from "@geminexus/reactify/components/feedback/query-state/query-state";
import { Card } from "@geminexus/reactify/components/content/card/card";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/EmptyState",
  component: EmptyState,
  args: {
    icon: <InboxIcon aria-hidden />,
    title: "Nenhum pedido hoje",
    description: "Os pedidos aparecem aqui assim que entram.",
    action: { label: "Novo pedido", icon: <PlusIcon aria-hidden />, onSelect: fn() },
  },
  argTypes: {
    layout: {
      control: "inline-radio",
      options: ["block", "inline"],
      description: "O quadro centralizado ou uma linha apagada.",
      table: { defaultValue: { summary: "block" } },
    },
    icon: { control: false, description: "Ícone ou ilustração acima do título. Decorativo." },
    title: { control: "text", description: "O que falta. Aceita nó." },
    description: {
      control: "text",
      description: "Por quê e o que fazer. Vai num `div`: aceita bloco.",
    },
    action: {
      control: "object",
      description: "A ação que resolve: uma `ActionConfig` sem `id` (botão, ou link com `href`).",
    },
    frame: {
      control: "inline-radio",
      options: ["none", "solid", "dashed"],
      description: "Moldura. Padrão: `none` dentro de um `Card`, `solid` fora.",
    },
    headingLevel: {
      control: "select",
      options: [undefined, 1, 2, 3, 4, 5, 6],
      description: "Nível do título (`h1`…`h6`); sem ele, o título é um `div`.",
    },
    classNames: {
      control: false,
      description:
        "Classes por parte: `icon`, `title`, `description`, `action` e `content` (`emptyStateParts`).",
    },
    children: { control: false, description: "Conteúdo extra abaixo da ação." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Vazio fora de uma busca: o que falta, por quê e a ação que resolve. É o mesmo quadro do vazio e do erro do QueryState.",
      },
    },
  },
});

export const Playground = meta.story();

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <h3 className="text-meta text-muted-foreground">{label}</h3>
      {children}
    </section>
  );
}

export const EmLinha = meta.story({
  name: "Em linha",
  render: () => (
    <div className="flex max-w-md flex-col gap-2">
      <h3 className="text-title">Entregas da semana</h3>
      <EmptyState layout="inline" title="Nenhuma entrega agendada." />
      <h3 className="text-title">Pedidos parados</h3>
      <QueryState
        query={{ status: "success", data: [] as string[] }}
        empty={{
          layout: "inline",
          title: "Nada parado.",
          action: { label: "Ver todos", href: "/pedidos" },
        }}
      >
        {() => null}
      </QueryState>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'layout="inline" é uma linha apagada no lugar da lista: sem quadro, sem título em destaque; o empty de QueryState, List e DataTable também aceita.',
      },
    },
  },
  play: async ({ canvas }) => {
    const line = canvas
      .getByText("Nenhuma entrega agendada.")
      .closest("[data-slot=empty-state]") as HTMLElement;
    const style = getComputedStyle(line);
    // Uma linha só, sem moldura: não vira um quadro.
    await expect(line.getBoundingClientRect().height).toBeLessThan(48);
    await expect(style.borderTopWidth).toBe("0px");
    await expect(canvas.getByRole("link", { name: "Ver todos" })).toBeInTheDocument();
  },
});

export const Molduras = meta.story({
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Fio cheio fora de cartão, sem fio dentro de um `Card` (o padrão pelo contexto) e tracejado só pedido, para área de soltar.",
      },
    },
  },
  render: (args) => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-6">
      <Cell label="solid (fora de cartão)">
        <EmptyState {...args} />
      </Cell>
      <Cell label="none (dentro de um Card)">
        <Card title="Pedidos do dia">
          <EmptyState {...args} />
        </Card>
      </Cell>
      <Cell label="dashed (área de soltar)">
        <EmptyState
          frame="dashed"
          icon={<UploadIcon aria-hidden />}
          title="Solte as planilhas de estoque aqui"
          description="CSV ou XLSX, até 10 MB cada."
          action={{ label: "Escolher arquivos", onSelect: fn() }}
        />
      </Cell>
    </div>
  ),
});

export const Variacoes = meta.story({
  name: "Variações de conteúdo",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "Só o título; texto longo que quebra; descrição em bloco com link de ajuda abaixo da ação; e a página 404 do app, com o título em `h1`.",
      },
    },
  },
  render: () => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-6">
      <Cell label="Só o título">
        <EmptyState title="Nenhuma entrega agendada" />
      </Cell>
      <Cell label="Texto longo">
        <EmptyState
          icon={<PackageIcon aria-hidden />}
          title="Nenhum produto com estoque abaixo do mínimo nas filiais selecionadas"
          description="Quando um produto chegar ao estoque mínimo configurado em qualquer filial, ele aparece nesta lista com a sugestão de reposição e o fornecedor preferido."
          action={{ label: "Configurar estoque mínimo", onSelect: fn() }}
        />
      </Cell>
      <Cell label="Descrição em bloco e conteúdo extra">
        <EmptyState
          icon={<FileTextIcon aria-hidden />}
          title="Nenhuma fatura emitida"
          description={
            <ul className="list-disc pl-5 text-start">
              <li>Cadastre os dados fiscais do cliente.</li>
              <li>Emita a fatura a partir de um pedido entregue.</li>
            </ul>
          }
          action={{ label: "Emitir fatura", icon: <PlusIcon aria-hidden />, onSelect: fn() }}
        >
          <a href="#ajuda" className="text-meta text-link underline underline-offset-4">
            Como emitir faturas
          </a>
        </EmptyState>
      </Cell>
      <Cell label="Página 404 (headingLevel 1)">
        <EmptyState
          headingLevel={1}
          title="Página não encontrada"
          description="O endereço pode ter mudado ou o pedido foi removido."
          action={{ label: "Voltar aos pedidos", href: "/pedidos" }}
        />
      </Cell>
    </div>
  ),
});

const failures: { label: string; error: unknown }[] = [
  { label: "network (status 0)", error: { status: 0 } },
  { label: "server (5xx)", error: { status: 503 } },
  { label: "unauthorized (401)", error: { status: 401 } },
  { label: "forbidden (403)", error: { status: 403 } },
  { label: "notFound (404)", error: { status: 404 } },
  {
    label: "unknown, com detalhe do servidor",
    error: { status: 422, detail: "O filtro de data está fora do período permitido." },
  },
];

export const ErrosDoQueryState = meta.story({
  name: "Erros do QueryState",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story:
          "O QueryState desenha o erro com o mesmo quadro: título, dica e ícone pelo tipo da falha; “Tentar de novo” só onde buscar de novo pode mudar a resposta. Com o navegador sem rede, a falha de rede vira `offline` (“Sem conexão”).",
      },
    },
  },
  render: () => (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-6">
      {failures.map(({ label, error }) => (
        <Cell key={label} label={label}>
          <QueryState query={{ status: "error", error, refetch: fn() }}>{() => null}</QueryState>
        </Cell>
      ))}
    </div>
  ),
});
