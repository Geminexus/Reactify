import { useState } from "react";
import { expect, waitFor } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { List } from "@geminexus/reactify/components/data/list/list";
import preview from "../../.storybook/preview";

interface Delivery {
  id: string;
  name: string;
}

const deliveries = (from: number, to: number): Delivery[] =>
  Array.from({ length: to - from }, (_, index) => ({
    id: `ent_${from + index}`,
    name: `Entrega ${from + index}`,
  }));

const meta = preview.meta({
  title: "Dados/List/Rolagem e animação",
  component: List,
  parameters: {
    docs: {
      description: {
        component:
          "A rolagem infinita nos dois sentidos da List (uma parte por vez, com o item do topo parado) e o animate.",
      },
    },
  },
});

// Os testes das stories rodam no movimento reduzido; aqui os tokens voltam aos
// do tema, para provar que o `animate={false}` não anima mesmo com movimento.
const themeMotion = ":root:root { --duration-base: 220ms; --duration-fast: 150ms; }";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Entregas de 0 a 99 que começam no meio (a 50, como depois de um salto do
 * índice) num painel com rolagem própria: a parte de antes entra acima, uma
 * por vez, e a de depois, no fim.
 */
function TwoWayDeliveries() {
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const [range, setRange] = useState({ from: 50, to: 70 });
  return (
    <div ref={setPanel} className="h-80 overflow-auto rounded-md border border-border p-2">
      <List
        label="Entregas"
        items={deliveries(range.from, range.to)}
        render={(row) => ({ id: row.id, title: row.name })}
        scrollRoot={panel}
        hasPrevious={range.from > 0}
        onStartReached={async () => {
          await wait(150);
          setRange((current) => ({ ...current, from: Math.max(0, current.from - 10) }));
        }}
        hasMore={range.to < 100}
        onEndReached={async () => {
          await wait(150);
          setRange((current) => ({ ...current, to: Math.min(100, current.to + 10) }));
        }}
        loadAhead={1}
      />
    </div>
  );
}

export const DoisSentidos = meta.story({
  name: "Rolagem nos dois sentidos",
  render: () => <TwoWayDeliveries />,
  parameters: {
    docs: {
      description: {
        story:
          "A lista começa na Entrega 50: a parte de antes entra acima sem empurrar o item do topo (a âncora do kit), uma parte por vez.",
      },
    },
  },
  play: async ({ canvas }) => {
    const first = await canvas.findByText("Entrega 50");
    const top = first.getBoundingClientRect().top;
    // A parte de antes chega (a promessa do `onStartReached` é a carga em voo).
    await canvas.findByText("Entrega 40", {}, { timeout: 3000 });
    // O item do topo não saiu do lugar.
    await expect(first.getBoundingClientRect().top).toBeCloseTo(top, 0);
  },
});

/** Dona dos itens: troca o primeiro item por outro (a troca de um filtro). */
function Swapping({ animate }: { animate: boolean | "enter" }) {
  const [rows, setRows] = useState(deliveries(1, 4));
  return (
    <div className="flex flex-col gap-4">
      <style>{themeMotion}</style>
      <Button
        variant="outlined"
        color="neutral"
        onClick={() =>
          setRows((current) => [{ id: "ent_9", name: "Entrega 9" }, ...current.slice(1)])
        }
      >
        Trocar a primeira
      </Button>
      <List
        label="Entregas"
        animate={animate}
        items={rows}
        render={(row) => ({ id: row.id, title: row.name })}
      />
    </div>
  );
}

export const SemAnimacao = meta.story({
  name: "Sem animação",
  render: () => <Swapping animate={false} />,
  parameters: {
    docs: {
      description: {
        story:
          "Com animate={false} a troca é direta, mesmo com movimento: o item que sai some na hora e o vizinho não desliza.",
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole("list", { name: "Entregas" });
    const second = canvas.getByText("Entrega 2").closest("li") as HTMLElement;
    const top = second.getBoundingClientRect().top;
    await userEvent.click(canvas.getByRole("button", { name: "Trocar a primeira" }));
    await expect(canvas.queryByText("Entrega 1")).not.toBeInTheDocument();
    await expect(list.querySelectorAll("[data-presence]")).toHaveLength(0);
    await expect(second.getAnimations()).toHaveLength(0);
    await expect(second.getBoundingClientRect().top).toBeCloseTo(top, 0);
  },
});

export const SoEntrada = meta.story({
  name: "Só a entrada",
  render: () => <Swapping animate="enter" />,
  parameters: {
    docs: {
      description: {
        story: 'Com animate="enter" o item novo entra com fade; o que sai some na hora.',
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Trocar a primeira" }));
    await expect(canvas.queryByText("Entrega 1")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(canvas.getByText("Entrega 9").closest("li")).not.toHaveAttribute("data-presence"),
    );
  },
});
