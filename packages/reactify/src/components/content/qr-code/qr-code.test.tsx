import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { qrCodeMatrix, qrPath } from "../../../lib/qr-encode";
import { QrCode } from "./qr-code";

const order = "https://loja.example.com/pedidos/1042";

describe("QrCode", () => {
  let errors: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    errors = vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    errors.mockRestore();
  });

  it("desenha o código do valor num traçado só, com a margem de 4 módulos", () => {
    const { container } = render(<QrCode value={order} />);
    const matrix = qrCodeMatrix(order);
    const svg = container.querySelector("svg") as SVGSVGElement;
    expect(svg).toHaveAttribute("viewBox", `0 0 ${matrix.size + 8} ${matrix.size + 8}`);
    expect(svg).toHaveAttribute("shape-rendering", "crispEdges");
    const paths = svg.querySelectorAll("path");
    expect(paths).toHaveLength(1);
    expect(paths[0]).toHaveAttribute("d", qrPath(matrix, 4));
  });

  it("é uma imagem com nome: o do idioma, ou o `label` dado", () => {
    const { rerender } = render(<QrCode value={order} />);
    expect(screen.getByRole("img", { name: "Código QR" })).toBeInTheDocument();
    rerender(<QrCode value={order} label="Código QR do pedido 1042" />);
    expect(screen.getByRole("img", { name: "Código QR do pedido 1042" })).toBeInTheDocument();
  });

  it("o nome segue o locale do provider", () => {
    render(
      <KitProvider locale="en-US" toaster={false}>
        <QrCode value={order} />
      </KitProvider>,
    );
    expect(screen.getByRole("img", { name: "QR code" })).toBeInTheDocument();
  });

  it("`size` em número fixa o lado; `full` deixa a largura com o contêiner", () => {
    const { rerender } = render(<QrCode value={order} size={240} />);
    expect(screen.getByRole("img")).toHaveStyle({ width: "240px", height: "240px" });
    rerender(<QrCode value={order} size="full" />);
    expect(screen.getByRole("img").style.width).toBe("");
  });

  it("com `icon`, o nível sobe para Q quando o pedido é menor, e fica quando é maior", () => {
    const { rerender } = render(<QrCode value={order} icon={<b>L</b>} />);
    expect(screen.getByRole("img")).toHaveAttribute("data-level", "Q");
    rerender(<QrCode value={order} level="H" icon={<b>L</b>} />);
    expect(screen.getByRole("img")).toHaveAttribute("data-level", "H");
    rerender(<QrCode value={order} />);
    expect(screen.getByRole("img")).toHaveAttribute("data-level", "M");
  });

  it("valor vazio: o aviso no lugar do código, com o motivo no console", () => {
    const { container } = render(<QrCode value="" />);
    const root = screen.getByRole("img", { name: "Sem conteúdo para o código" });
    expect(root).toHaveAttribute("data-invalid");
    expect(container.querySelector('[data-slot="qr-code-code"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="qr-code-message"]')).toHaveTextContent(
      "Sem conteúdo para o código",
    );
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("`value` está vazio"));
  });

  it("valor que não cabe: o aviso, e o console diz quantos bytes cabem", () => {
    render(<QrCode value={"a".repeat(1300)} level="H" />);
    expect(
      screen.getByRole("img", { name: "Conteúdo longo demais para um código QR" }),
    ).toHaveAttribute("data-invalid");
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("comporta até 1273"));
  });

  it("código invertido ou de pouco contraste avisa em dev", () => {
    render(<QrCode value={order} color="#ffffff" background="#102040" />);
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("código invertido"));
    render(<QrCode value={order} color="#8a9099" background="#ffffff" />);
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("contraste entre `color`"));
  });

  it("`margin` inválida avisa e vale 4", () => {
    const { container } = render(<QrCode value={order} margin={-1} />);
    const matrix = qrCodeMatrix(order);
    expect(container.querySelector("svg")).toHaveAttribute(
      "viewBox",
      `0 0 ${matrix.size + 8} ${matrix.size + 8}`,
    );
    expect(errors).toHaveBeenCalledWith(expect.stringContaining("`margin` é a zona de silêncio"));
  });
});
