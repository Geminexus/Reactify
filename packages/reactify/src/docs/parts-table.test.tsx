import { render, screen, within } from "@testing-library/react";

import { cardParts } from "../components/content/card/card";
import { markdownParts } from "../components/content/markdown/markdown";
import { confirmationParts } from "../components/overlay/dialog/confirmation";
import { PartsTable, partsByKey } from "./parts-table";

// A linha da chave `key` na tabela das partes.
function rowOf(key: string) {
  const header = screen.getByRole("rowheader", { name: key });
  const row = header.closest("tr");
  if (!row) throw new Error(`linha da chave ${key} não encontrada`);
  return within(row);
}

describe("PartsTable", () => {
  it("tem uma linha por chave dos padrões, com cada parte da lista exportada", () => {
    render(<PartsTable />);
    const keys = Object.keys(partsByKey) as (keyof typeof partsByKey)[];
    // Cabeçalho + uma linha por chave.
    expect(screen.getAllByRole("row")).toHaveLength(keys.length + 1);
    for (const key of keys) {
      const row = rowOf(key);
      for (const part of partsByKey[key].parts ?? []) {
        expect(row.getByText(part)).toBeInTheDocument();
      }
    }
  });

  it("mostra as partes do Card, do Markdown e da confirmação vindas dos arrays", () => {
    render(<PartsTable />);
    for (const part of cardParts) expect(rowOf("Card").getByText(part)).toBeInTheDocument();
    for (const part of markdownParts) {
      expect(rowOf("Markdown").getByText(part)).toBeInTheDocument();
    }
    for (const part of confirmationParts) {
      expect(rowOf("Confirmation").getByText(part)).toBeInTheDocument();
    }
  });

  it("diz quem aceita slots e quem mantém a chave sem partes", () => {
    render(<PartsTable />);
    expect(rowOf("Markdown").getByText("sim")).toBeInTheDocument();
    expect(rowOf("Confirmation").getByText("sim")).toBeInTheDocument();
    expect(rowOf("Section").getByText("sem partes")).toBeInTheDocument();
    expect(rowOf("StatusBadge").getByText("sem partes")).toBeInTheDocument();
  });

  it("lista os campos que só usam Field e as peças sem chave, sem repetir as da tabela", () => {
    render(<PartsTable />);
    const fieldOnly = screen.getByRole("list", { name: "Usam Field, sem partes próprias" });
    for (const name of ["TextField", "Textarea", "Number", "Currency", "Secret"]) {
      expect(within(fieldOnly).getByText(name)).toBeInTheDocument();
    }
    const withoutKey = screen.getByRole("list", { name: "Ainda sem chave nos padrões" });
    for (const name of ["AppShell", "Page", "SplitLayout", "Stack", "Grid"]) {
      expect(within(withoutKey).getByText(name)).toBeInTheDocument();
    }
    for (const key of Object.keys(partsByKey)) {
      expect(within(withoutKey).queryByText(key)).toBeNull();
    }
  });
});
