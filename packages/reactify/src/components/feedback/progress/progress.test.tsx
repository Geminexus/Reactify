import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Progress } from "./progress";

describe("Progress", () => {
  it.each(["linear", "circular"] as const)(
    "%s com valor mostra a porcentagem e expõe o valor ao leitor de tela",
    (type) => {
      render(<Progress label="Importando pedidos" type={type} value={40} showValue />);

      const bar = screen.getByRole("progressbar", { name: "Importando pedidos" });
      expect(bar).toHaveAttribute("aria-valuenow", "40");
      expect(screen.getByText("40%")).toBeVisible();
    },
  );

  it.each(["linear", "circular"] as const)(
    "%s sem valor é indeterminado: sem número para o leitor de tela nem porcentagem",
    (type) => {
      render(<Progress label="Gerando relatório" type={type} showValue />);

      const bar = screen.getByRole("progressbar", { name: "Gerando relatório" });
      expect(bar).not.toHaveAttribute("aria-valuenow");
      expect(screen.queryByText(/%/)).not.toBeInTheDocument();
    },
  );

  it.each(["linear", "circular"] as const)(
    "%s com label em nó mostra o nó e tira o nome do textValue",
    (type) => {
      render(
        <Progress
          type={type}
          value={30}
          label={
            <>
              Importando <strong>1.200 pedidos</strong>
            </>
          }
          textValue="Importando pedidos da loja"
        />,
      );

      expect(
        screen.getByRole("progressbar", { name: "Importando pedidos da loja" }),
      ).toBeInTheDocument();
      expect(screen.getByText("1.200 pedidos")).toBeVisible();
    },
  );

  it("indeterminado com max próprio mantém o texto padrão, sem aria-valuetext vazio", () => {
    render(
      <>
        <Progress label="Gerando relatório" />
        <Progress label="Enviando arquivos" max={18} />
      </>,
    );

    const standard = screen.getByRole("progressbar", { name: "Gerando relatório" });
    const custom = screen.getByRole("progressbar", { name: "Enviando arquivos" });
    expect(custom).not.toHaveAttribute("aria-valuetext", "");
    expect(custom.getAttribute("aria-valuetext")).toBe(standard.getAttribute("aria-valuetext"));
  });

  it("com o rótulo escondido, o nome continua acessível e a porcentagem segue à vista", () => {
    render(<Progress label="Enviando fatura.pdf" value={75} showValue hideLabel />);

    expect(screen.getByRole("progressbar", { name: "Enviando fatura.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "75",
    );
    expect(screen.getByText("75%")).toBeVisible();
  });
});

describe("Progress classNames", () => {
  it("a classe da instância chega em cada parte da barra e a dos padrões soma no rótulo", () => {
    render(
      <KitDefaults value={{ Progress: { classNames: { label: "custom-label-defaults" } } }}>
        <Progress
          label="Importando pedidos"
          value={40}
          className="custom-root"
          classNames={{
            label: "custom-label-instance",
            track: "custom-track",
            indicator: "custom-indicator",
            value: "custom-value",
          }}
        />
      </KitDefaults>,
    );

    const bar = screen.getByRole("progressbar", { name: "Importando pedidos" });
    expect(bar).toHaveClass("custom-root");
    expect(screen.getByText("Importando pedidos")).toHaveClass(
      "custom-label-instance",
      "custom-label-defaults",
    );
    expect(screen.getByText("40%")).toHaveClass("custom-value");
    expect(bar.querySelector("[data-slot=progress-track]")).toHaveClass("custom-track");
    expect(bar.querySelector("[data-slot=progress-indicator]")).toHaveClass("custom-indicator");
  });

  it("no anel, track e indicator chegam nos traços do círculo", () => {
    render(
      <Progress
        label="Importando pedidos"
        type="circular"
        value={40}
        classNames={{ track: "custom-track", indicator: "custom-indicator" }}
      />,
    );

    const bar = screen.getByRole("progressbar", { name: "Importando pedidos" });
    expect(bar.querySelector("circle[data-slot=progress-track]")).toHaveClass("custom-track");
    expect(bar.querySelector("circle[data-slot=progress-indicator]")).toHaveClass(
      "custom-indicator",
    );
  });
});

describe("Progress max e formatValue", () => {
  it("max 18 com value 3 anuncia o valor e mostra o formatValue", () => {
    render(
      <Progress
        label="Enviando arquivos"
        value={3}
        max={18}
        formatValue={(value, max) => `${value} de ${max} arquivos`}
      />,
    );

    const bar = screen.getByRole("progressbar", { name: "Enviando arquivos" });
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect(bar).toHaveAttribute("aria-valuemax", "18");
    expect(bar).toHaveAttribute("aria-valuetext", "3 de 18 arquivos");
    expect(screen.getByText("3 de 18 arquivos")).toBeVisible();
  });

  it("sem formatValue e com max diferente de 100, mostra a porcentagem de value/max", () => {
    render(<Progress label="Enviando arquivos" value={9} max={18} />);

    expect(screen.getByText("50%")).toBeVisible();
  });
});

describe("Progress size", () => {
  it("anel sm com showValue avisa e não mostra o valor", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Progress label="Sincronizando" type="circular" size="sm" value={40} showValue />);

    expect(screen.queryByText("40%")).not.toBeInTheDocument();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("showValue"));
    error.mockRestore();
  });
});

describe("Progress value acima do max", () => {
  it("limita ao max e avisa para corrigir o value", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Progress label="Enviando arquivos" value={25} max={18} />);

    const bar = screen.getByRole("progressbar", { name: "Enviando arquivos" });
    expect(bar).toHaveAttribute("aria-valuenow", "18");
    expect(error).toHaveBeenCalledWith(expect.stringContaining("value"));
    error.mockRestore();
  });
});
