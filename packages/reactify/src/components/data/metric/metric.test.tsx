import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";
import { enUSMessages } from "../../../lib/messages/en-US";
import { Metric } from "./metric";

// O texto da tela \u00e9 comparado com o espa\u00e7o normalizado: o espa\u00e7o r\u00edgido do
// `Intl` entre o s\u00edmbolo e o n\u00famero vira espa\u00e7o comum.
describe("Metric — variação", () => {
  it("diz a direção em texto e formata a diferença no formato do valor", () => {
    render(
      <Metric
        label="Receita do mês"
        value={12.5}
        format="currency"
        delta={{ value: -1.25, goodWhen: "up" }}
      />,
    );

    expect(screen.getByText("queda de R$ 1,25")).toBeInTheDocument();
  });

  it("aumento e ausência de variação", () => {
    const { rerender } = render(
      <Metric label="Pedidos" value={320} format="integer" delta={{ value: 18 }} />,
    );
    expect(screen.getByText("aumento de 18")).toBeInTheDocument();

    rerender(<Metric label="Pedidos" value={320} format="integer" delta={{ value: 0 }} />);
    expect(screen.getByText("sem variação")).toBeInTheDocument();
  });

  it("sem variação, o zero sai no formato do valor", () => {
    render(<Metric label="Receita" value={12.5} format="currency" delta={{ value: 0 }} />);

    expect(screen.getByText("R$ 0,00")).toBeInTheDocument();
  });

  it("valor e variação seguem o locale, a moeda e as mensagens do KitProvider", () => {
    render(
      <KitProvider locale="en-US" currency="USD" messages={enUSMessages} themeStorageKey={null}>
        <Metric
          label="Revenue"
          value={48_210.5}
          format="currency"
          delta={{ value: 1_250, goodWhen: "up" }}
        />
      </KitProvider>,
    );

    expect(screen.getByText("$48,210.50")).toBeInTheDocument();
    expect(screen.getByText("increase of $1,250.00")).toBeInTheDocument();
  });
});

describe("Metric — formato, carregando e link", () => {
  it("receita em moeda com variação em percent", () => {
    render(
      <Metric
        label="Receita no mês"
        value={48_200}
        format="currency"
        delta={{ value: 0.12, format: "percent", goodWhen: "up" }}
      />,
    );

    // A moeda e o número em pedaços (a quebra só no espaço): o valor inteiro é
    // o da parte `value`, que contém o número, sem a variação ao lado.
    expect(screen.getByText("48.200,00").parentElement).toHaveTextContent(/^R\$\s48\.200,00$/);
    expect(screen.getByText("+12%")).toBeInTheDocument();
    expect(screen.getByText("aumento de 12%")).toBeInTheDocument();
  });

  it("a variação herda as casas só quando herda o formato", () => {
    const { rerender } = render(
      <Metric
        label="Taxa de devolução"
        value={0.032}
        format="percent"
        fractionDigits={2}
        delta={{ value: 0.004 }}
      />,
    );
    expect(screen.getByText("aumento de 0,40%")).toBeInTheDocument();

    rerender(
      <Metric
        label="Nota média"
        value={4.6}
        format="decimal"
        fractionDigits={2}
        delta={{ value: 0.05, format: "percent" }}
      />,
    );
    expect(screen.getByText("aumento de 5%")).toBeInTheDocument();
  });

  it("o valor que chega depois do esqueleto entra com o fade; o da primeira renderização, não", () => {
    const { rerender, container } = render(<Metric label="Pedidos no mês" value={128} />);
    const valueOf = () => container.querySelector('[data-slot="metric-value"]');
    expect(valueOf()).not.toHaveClass("motion-fade-in");
    rerender(<Metric label="Pedidos no mês" value={128} loading />);
    rerender(<Metric label="Pedidos no mês" value={128} />);
    expect(valueOf()).toHaveClass("motion-fade-in");
  });

  it("loading anuncia carregando no lugar do número", () => {
    render(<Metric label="Pedidos no mês" loading />);

    expect(screen.getByRole("status", { name: "Carregando Pedidos no mês" })).toBeInTheDocument();
    expect(screen.queryByText("—")).not.toBeInTheDocument();
    expect(screen.getByText("Pedidos no mês")).toBeInTheDocument();
  });

  it("href faz da métrica um link pelo linkRenderer", () => {
    render(
      <KitProvider
        themeStorageKey={null}
        linkRenderer={(href, children, props) => (
          <a href={`/app${href}`} data-router="" {...props}>
            {children}
          </a>
        )}
      >
        <Metric label="Receita no mês" value={48_200} format="currency" href="/faturas" />
      </KitProvider>,
    );

    const link = screen.getByRole("link", { name: "Receita no mês" });
    expect(link).toHaveAttribute("href", "/app/faturas");
    expect(link).toHaveAttribute("data-router");
  });
});

describe("Metric classNames", () => {
  it("classNames.value chega no número e o padrão de Metric soma no rótulo", () => {
    render(
      <KitDefaults value={{ Metric: { classNames: { label: "custom-label-defaults" } } }}>
        <Metric
          label="Pedidos no mês"
          value={128}
          format="integer"
          classNames={{ value: "custom-value" }}
        />
      </KitDefaults>,
    );

    // O número mora num `TruncatedText` dentro da parte `value`.
    expect(screen.getByText("128").parentElement).toHaveClass("custom-value");
    expect(screen.getByText("Pedidos no mês")).toHaveClass("custom-label-defaults");
  });
});

describe("Metric — label em nó e props nativas", () => {
  it("label em nó com textValue dá o nome do link e do carregando", () => {
    const { rerender } = render(
      <Metric label={<em>Receita</em>} textValue="Receita no mês" value={10} href="/faturas" />,
    );
    expect(screen.getByRole("link", { name: "Receita no mês" })).toHaveAttribute(
      "href",
      "/faturas",
    );

    rerender(<Metric label={<em>Receita</em>} textValue="Receita no mês" loading />);
    expect(screen.getByRole("status", { name: "Carregando Receita no mês" })).toBeInTheDocument();
    expect(screen.getByText("Receita")).toBeInTheDocument();
  });

  it("props nativas e ref chegam ao dl", () => {
    const ref = createRef<HTMLDListElement>();
    render(
      <Metric
        ref={ref}
        label="Pedidos"
        value={3}
        id="m1"
        aria-describedby="x"
        onClick={() => {}}
        data-testid="metric"
      />,
    );
    expect(screen.getByTestId("metric")).toBe(ref.current);
    expect(ref.current).toHaveAttribute("id", "m1");
    expect(ref.current).toHaveAttribute("aria-describedby", "x");
  });
});

describe("Metric — sem textValue, estados e slotProps", () => {
  it("label em nó sem textValue avisa em dev e o carregando cai no texto padrão", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Metric label={<em>Receita</em>} loading />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining("textValue"));
    expect(screen.getByRole("status", { name: "Carregando" })).toBeInTheDocument();
    error.mockRestore();
  });

  it("data-direction e data-tone: queda ruim e zero plano", () => {
    const { rerender } = render(
      <Metric label="Receita" value={10} delta={{ value: -2, goodWhen: "up" }} />,
    );
    const trend = () => document.querySelector("[data-slot='metric-trend']");
    expect(trend()).toHaveAttribute("data-direction", "down");
    expect(trend()).toHaveAttribute("data-tone", "bad");

    rerender(<Metric label="Receita" value={10} delta={{ value: 0, goodWhen: "up" }} />);
    expect(trend()).toHaveAttribute("data-direction", "flat");
    expect(trend()).toHaveAttribute("data-tone", "neutral");
  });

  it("slotProps.link soma ao link do href", () => {
    const onClick = vi.fn();
    render(
      <Metric
        label="Pedidos"
        value={3}
        href="/pedidos"
        slotProps={{ link: { className: "meu-link", target: "_blank", rel: "noopener", onClick } }}
      />,
    );
    const link = screen.getByRole("link", { name: "Pedidos" });
    expect(link).toHaveClass("meu-link");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
    link.click();
    expect(onClick).toHaveBeenCalled();
  });
});

describe("Metric — rótulo no plural", () => {
  const forms = { 0: "nenhum pedido", one: "pedido em aberto", other: "pedidos em aberto" };

  it("escolhe a forma pelo valor, com a chave 0 vencendo a categoria", () => {
    const { rerender } = render(<Metric label={forms} value={5} />);
    expect(screen.getByText("pedidos em aberto")).toBeInTheDocument();

    rerender(<Metric label={forms} value={1} />);
    expect(screen.getByText("pedido em aberto")).toBeInTheDocument();

    rerender(<Metric label={forms} value={0} />);
    expect(screen.getByText("nenhum pedido")).toBeInTheDocument();
  });

  it("sem valor ou carregando, vale other; o nome do carregando usa a forma", () => {
    const { rerender } = render(<Metric label={forms} value={null} />);
    expect(screen.getByText("pedidos em aberto")).toBeInTheDocument();

    rerender(<Metric label={forms} value={1} loading />);
    expect(screen.getByText("pedidos em aberto")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveAccessibleName(/pedidos em aberto/);
  });

  it("o nome do link usa a forma escolhida", () => {
    render(<Metric label={forms} value={1} href="/pedidos" />);
    expect(screen.getByRole("link", { name: "pedido em aberto" })).toBeInTheDocument();
  });

  it("nó React segue como rótulo, sem ser lido como formas", () => {
    render(<Metric label={<em>Pedidos</em>} textValue="Pedidos" value={1} />);
    expect(screen.getByText("Pedidos").tagName).toBe("EM");
  });

  it("lista e iterável seguem como rótulo", () => {
    const { rerender } = render(<Metric label={["Pedidos ", "abertos"]} value={1} />);
    expect(screen.getByText("Pedidos abertos")).toBeInTheDocument();

    rerender(<Metric label={new Set(["Pedidos"])} value={1} textValue="Pedidos" />);
    expect(screen.getByText("Pedidos")).toBeInTheDocument();
  });

  it("forma com # avisa em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Metric label={{ other: "# pedidos em aberto na fila" }} value={3} />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("#"));
    error.mockRestore();
  });
});

describe("Metric — slots", () => {
  it("slots.value troca o conteúdo do número e recebe valor e texto formatado", () => {
    const value = vi.fn(
      (vars: { value?: number | null; text?: string }, renderDefault: () => React.ReactNode) => (
        <>
          {renderDefault()}
          <small>un.</small>
          <i data-testid="vars">{`${vars.value}|${vars.text}`}</i>
        </>
      ),
    );
    render(<Metric label="Pedidos" value={1234} slots={{ value }} />);

    expect(screen.getByText("un.")).toBeInTheDocument();
    expect(screen.getByTestId("vars")).toHaveTextContent("1234|1.234");
    expect(document.querySelector("[data-slot=metric-value]")).toHaveTextContent("1.234");
  });

  it("slots.trend troca o selo da variação e mantém data-direction e data-tone", () => {
    render(
      <Metric
        label="Receita"
        value={10}
        delta={{ value: -2, goodWhen: "up", label: "vs. mês anterior" }}
        slots={{ trend: ({ direction, text }) => <b>{`${direction} ${text}`}</b> }}
      />,
    );

    const trend = document.querySelector("[data-slot=metric-trend]");
    expect(trend).toHaveTextContent("down 2");
    expect(trend).toHaveAttribute("data-tone", "bad");
    expect(screen.getByText("vs. mês anterior")).toBeInTheDocument();
  });

  it("slots.trend recebe spoken, o texto que o leitor de tela ouve", () => {
    render(
      <Metric
        label="Receita"
        value={10}
        delta={{ value: 2, goodWhen: "up" }}
        slots={{ trend: ({ spoken }) => <b data-testid="spoken">{spoken}</b> }}
      />,
    );

    expect(screen.getByTestId("spoken")).toHaveTextContent("aumento de 2");
  });

  it("o slot do KitDefaults (Metric.slots.value) vale e o da instância vence", () => {
    render(
      <KitDefaults value={{ Metric: { slots: { value: <b>padrão</b> } } }}>
        <Metric label="A" value={1} />
        <Metric label="B" value={2} slots={{ value: <i>instância</i> }} />
      </KitDefaults>,
    );

    expect(screen.getByText("padrão")).toBeInTheDocument();
    expect(screen.getByText("instância")).toBeInTheDocument();
  });

  it("sem valor e carregando, o slot do número não roda", () => {
    const value = vi.fn(() => <b>x</b>);
    render(<Metric label="Pedidos" loading slots={{ value }} />);
    expect(value).not.toHaveBeenCalled();
  });
});

describe("Metric — onClick, chevron e layout", () => {
  it("onClick faz da métrica um botão com o rótulo como nome", async () => {
    const onClick = vi.fn();
    render(<Metric label="Parcerias" value={12} onClick={onClick} />);

    await userEvent.click(screen.getByRole("button", { name: "Parcerias" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("href e onClick juntos: vale o href, com aviso em dev", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Metric label="Faturas" value={3} href="/faturas" onClick={() => {}} />);

    expect(screen.getByRole("link", { name: "Faturas" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("`href` e `onClick`"));
    error.mockRestore();
  });

  it("chevron={false} tira a seta; sem ação não há seta", () => {
    const { container, rerender } = render(<Metric label="Faturas" value={3} href="/faturas" />);
    expect(container.querySelector('[data-slot="metric-chevron"]')).not.toBeNull();

    rerender(<Metric label="Faturas" value={3} href="/faturas" chevron={false} />);
    expect(container.querySelector('[data-slot="metric-chevron"]')).toBeNull();

    rerender(<Metric label="Faturas" value={3} />);
    expect(container.querySelector('[data-slot="metric-chevron"]')).toBeNull();
  });
});
