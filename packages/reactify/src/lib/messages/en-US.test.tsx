import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryState } from "../../components/feedback/query-state/query-state";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "../../primitives/message-scroller";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "../../primitives/pagination";
import { Spinner } from "../../primitives/spinner";
import { Breadcrumb } from "../../primitives/breadcrumb";
import { Command, CommandDialog, CommandList } from "../../primitives/command";
import { KitProvider } from "../kit-provider";
import { defaultMessages } from "../messages";
import { enUSMessages } from "./en-US";

describe("enUSMessages", () => {
  it("o kit fala inglês com o pacote no KitProvider", () => {
    render(
      <KitProvider messages={enUSMessages} locale="en-US" themeStorageKey={null}>
        <QueryState
          query={{
            status: "error",
            data: undefined,
            error: new Error("Failed to fetch"),
            isFetching: false,
            refetch: vi.fn(),
          }}
          empty={{ title: "No orders yet" }}
        >
          {() => null}
        </QueryState>
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("contagens nas mensagens saem com o milhar do inglês", () => {
    expect(enUSMessages.pageRange(1, 10, 1200)).toBe("1–10 of 1,200");
    expect(enUSMessages.selectedCount(1)).toBe("1 selected");
    expect(enUSMessages.selectedCount(1500)).toBe("1,500 selected");
    expect(enUSMessages.datePartLetters("year")).toBe("yyyy");
  });

  it("os primitivos falam inglês com o pacote", () => {
    render(
      <KitProvider messages={enUSMessages} locale="en-US" themeStorageKey={null}>
        <Spinner />
        <Breadcrumb />
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#1" />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#3" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        <MessageScrollerProvider>
          <MessageScroller>
            <MessageScrollerViewport aria-label="Order chat">
              <MessageScrollerContent>
                <MessageScrollerItem>Hello</MessageScrollerItem>
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton direction="start" />
            <MessageScrollerButton direction="end" />
          </MessageScroller>
        </MessageScrollerProvider>
      </KitProvider>,
    );
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumbs" })).toBeInTheDocument();
    expect(screen.getByLabelText("Previous page")).toHaveTextContent("Previous");
    expect(screen.getByLabelText("Next page")).toHaveTextContent("Next");
    expect(screen.getByText("Scroll to start")).toBeInTheDocument();
    expect(screen.getByText("Scroll to end")).toBeInTheDocument();
  });

  it("o CommandDialog sem título nem descrição usa os do pacote", async () => {
    render(
      <KitProvider messages={enUSMessages} locale="en-US" themeStorageKey={null}>
        <CommandDialog open>
          <Command>
            <CommandList />
          </Command>
        </CommandDialog>
      </KitProvider>,
    );
    const dialog = await screen.findByRole("dialog", { name: "Command palette" });
    expect(dialog).toHaveAccessibleDescription("Search for an action and press Enter to run it.");
  });

  it("contagens 1 usam o singular", () => {
    expect(enUSMessages.searchTooShort("1", 1)).toBe("Type at least 1 character to search.");
    expect(enUSMessages.searchTooShort("3", 3)).toBe("Type at least 3 characters to search.");
    expect(enUSMessages.counterOver(1)).toBe("Over the limit of 1 character");
    expect(enUSMessages.counterOver(10)).toBe("Over the limit of 10 characters");
    expect(enUSMessages.minLength("1", 1)).toBe("Use at least 1 character.");
    expect(enUSMessages.minItems("1", 1)).toBe("Choose at least 1 option.");
  });

  it("o catálogo pt-BR usa o singular", () => {
    expect(defaultMessages.searchTooShort("1", 1)).toBe("Digite ao menos 1 letra para buscar.");
    expect(defaultMessages.counterOver(1)).toBe("Acima do limite de 1 caractere");
    expect(defaultMessages.counterOver(5)).toBe("Acima do limite de 5 caracteres");
    expect(defaultMessages.counterOver(0)).toBe("Acima do limite de 0 caracteres");
    expect(defaultMessages.maxLength("0", 0)).toBe("Use no máximo 0 caracteres.");
    expect(defaultMessages.maxItems("0", 0)).toBe("Escolha no máximo 0 opções.");
    expect(defaultMessages.searchTooShort("3", 3)).toBe("Digite ao menos 3 letras para buscar.");
    expect(defaultMessages.minLength("1", 1)).toBe("Use ao menos 1 caractere.");
    expect(defaultMessages.minItems("1", 1)).toBe("Escolha ao menos 1 opção.");
  });
});
