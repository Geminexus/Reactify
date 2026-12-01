import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { toast, Toaster } from "./toast";

// O jsdom não tem `matchMedia`; o sonner lê o tema do sistema por ele.
beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

describe("Toast", () => {
  it("dispensa pelo botão de fechar, além do gesto", async () => {
    render(<Toaster />);

    act(() => {
      toast.success("Agente salvo");
    });

    expect(await screen.findByText("Agente salvo")).toBeInTheDocument();
    // `fireEvent`: o `pointerdown` do userEvent dispara o arrasto do sonner, que
    // pede `setPointerCapture`, ausente no jsdom.
    fireEvent.click(screen.getByRole("button", { name: "Fechar notificação" }));

    await waitFor(() => expect(screen.queryByText("Agente salvo")).not.toBeInTheDocument());
  });
});
