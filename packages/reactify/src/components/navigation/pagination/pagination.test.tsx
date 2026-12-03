import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Pagination, pageWindow } from "./pagination";

describe("pageWindow", () => {
  it("mostra tudo até 7 páginas", () => {
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("abre reticências só onde há salto", () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, 3, 4, 5, "gap-end", 20]);
    expect(pageWindow(10, 20)).toEqual([1, "gap-start", 9, 10, 11, "gap-end", 20]);
    expect(pageWindow(20, 20)).toEqual([1, "gap-start", 16, 17, 18, 19, 20]);
  });
});

describe("Pagination", () => {
  it("navega e desabilita os extremos", async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageCount={12} onPageChange={onPageChange} />);

    expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Página 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await userEvent.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("com uma página só não desenha nada", () => {
    render(<Pagination page={1} pageCount={1} onPageChange={vi.fn()} />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});

describe("Pagination classNames", () => {
  it("classNames.current chega só na página atual e className no nav", () => {
    render(
      <KitDefaults value={{ Pagination: { classNames: { prev: "custom-prev-defaults" } } }}>
        <Pagination
          page={2}
          pageCount={5}
          onPageChange={vi.fn()}
          className="custom-root"
          classNames={{ current: "custom-current", page: "custom-page" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByRole("button", { name: "Página 2" })).toHaveClass("custom-current");
    expect(screen.getByRole("button", { name: "Página 3" })).not.toHaveClass("custom-current");
    expect(screen.getByRole("button", { name: "Página 3" })).toHaveClass("custom-page");
    expect(screen.getByRole("button", { name: "Página 2" })).not.toHaveClass("custom-page");
    expect(screen.getByRole("button", { name: "Página anterior" })).toHaveClass(
      "custom-prev-defaults",
    );
    expect(screen.getByRole("navigation")).toHaveClass("custom-root");
  });
});
