import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import type { FieldConfig } from "../field-types";
import { FormBuilder } from "../form-builder";
import { FormDialog } from "../form-dialog";
import { FileField } from "./file-field";

const schema = z.object({ files: z.array(z.instanceof(File)) });
type Values = z.infer<typeof schema>;

function pdf(name: string, bytes = 10) {
  return new File(["x".repeat(bytes)], name, { type: "application/pdf" });
}

function renderFile(field: Partial<Extract<FieldConfig<Values>, { type: "file" }>>) {
  const onSubmit = vi.fn(async (_values: Values) => {});
  render(
    <FormBuilder
      schema={schema}
      sections={[{ fields: [{ type: "file", name: "files", label: "Anexos", ...field }] }]}
      defaultValues={{ files: [] }}
      onSubmit={onSubmit}
      submitLabel="Salvar"
    />,
  );
  return { onSubmit };
}

const dropZone = () => screen.getByRole("button", { name: /Anexos/ });

function drop(files: File[]) {
  fireEvent.drop(dropZone(), { dataTransfer: { files, types: ["Files"] } });
}

/** O item da lista com o nome do arquivo. */
function item(name: string) {
  const items = screen.getAllByRole("listitem");
  const found = items.find((element) => within(element).queryByText(name));
  if (!found) throw new Error(`Sem item para ${name}.`);
  return found;
}

describe("campo de arquivo: limites", () => {
  it("soltar 3 arquivos com maxFiles 2 aceita 2 e mostra o erro no terceiro", async () => {
    const [a, b, c] = [pdf("a.pdf"), pdf("b.pdf"), pdf("c.pdf")];
    const { onSubmit } = renderFile({ multiple: true, maxFiles: 2 });

    drop([a, b, c]);

    expect(within(item("c.pdf")).getByText("Envie no máximo 2 arquivos.")).toBeInTheDocument();
    expect(within(item("a.pdf")).queryByText(/Envie no máximo/)).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ files: [a, b] });
  });

  it("arquivo acima de maxSize mostra o erro nele e fica fora do valor", async () => {
    const small = pdf("pequeno.pdf", 100);
    const big = pdf("grande.pdf", 2048);
    const { onSubmit } = renderFile({ multiple: true, maxSize: 1024 });

    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) throw new Error("Sem input de arquivo.");
    await userEvent.upload(input, [small, big]);

    expect(within(item("grande.pdf")).getByText("Maior que o limite de 1 KB.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ files: [small] });
  });

  it("tipo fora de accept mostra o erro no arquivo", () => {
    renderFile({ multiple: true, accept: "image/*,.pdf" });

    drop([pdf("ok.pdf"), new File(["x"], "nota.txt", { type: "text/plain" })]);

    expect(
      within(item("nota.txt")).getByText("Tipo não aceito. Use image/*,.pdf."),
    ).toBeInTheDocument();
    expect(within(item("ok.pdf")).queryByText(/Tipo não aceito/)).toBeNull();
  });

  it("remover tira o arquivo do valor", async () => {
    const [a, b] = [pdf("a.pdf"), pdf("b.pdf")];
    const { onSubmit } = renderFile({ multiple: true });

    drop([a, b]);
    await userEvent.click(screen.getByRole("button", { name: "Remover a.pdf" }));
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith({ files: [b] });
  });

  it("sem multiple, a nova escolha substitui a anterior", async () => {
    const [a, b] = [pdf("a.pdf"), pdf("b.pdf")];
    const { onSubmit } = renderFile({});

    drop([a]);
    drop([b]);
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onSubmit).toHaveBeenCalledWith({ files: [b] });
  });

  it("Enter na área de soltar abre o seletor de arquivos", async () => {
    renderFile({ multiple: true });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) throw new Error("Sem input de arquivo.");
    const open = vi.spyOn(input, "click");

    dropZone().focus();
    await userEvent.keyboard("{Enter}");

    expect(open).toHaveBeenCalled();
  });
});

describe("campo de arquivo: upload", () => {
  it("upload que rejeita mostra Tentar de novo, e o clique chama upload de novo", async () => {
    const file = pdf("relatorio.pdf");
    const upload = vi
      .fn<(file: File, onProgress: (ratio: number) => void) => Promise<void>>()
      .mockRejectedValueOnce(new Error("rede"))
      .mockResolvedValueOnce(undefined);
    const { onSubmit } = renderFile({ multiple: true, upload });

    drop([file]);
    const retry = await within(item("relatorio.pdf")).findByRole("button", {
      name: "Tentar de novo",
    });
    expect(within(item("relatorio.pdf")).getByText("Não foi possível enviar.")).toBeVisible();

    // Falhou: o envio do formulário para, com o motivo no campo.
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      await screen.findByText("Há arquivos que não foram enviados. Tente de novo ou remova-os."),
    ).toBeVisible();

    await userEvent.click(retry);
    expect(upload).toHaveBeenCalledTimes(2);
    expect(upload).toHaveBeenLastCalledWith(file, expect.any(Function));
    await waitFor(() =>
      expect(
        within(item("relatorio.pdf")).queryByRole("button", { name: "Tentar de novo" }),
      ).toBeNull(),
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ files: [file] });
  });

  it("o envio do formulário espera o upload terminar, com o progresso à vista", async () => {
    const file = pdf("planilha.pdf");
    let finish: () => void = () => {};
    const upload = vi.fn(
      (_file: File, onProgress: (ratio: number) => void) =>
        new Promise<void>((resolve) => {
          onProgress(0.4);
          finish = resolve;
        }),
    );
    const { onSubmit } = renderFile({ multiple: true, upload });

    drop([file]);
    expect(within(item("planilha.pdf")).getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "40",
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(await screen.findByText("Espere o envio dos arquivos terminar.")).toBeVisible();

    finish();
    await waitFor(() =>
      expect(screen.queryByText("Espere o envio dos arquivos terminar.")).toBeNull(),
    );
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ files: [file] });
  });
});

describe("campo de arquivo: upload sobrevive à remontagem", () => {
  beforeEach(() => {
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  });

  const wizardSchema = z.object({ name: z.string().min(1), files: z.array(z.instanceof(File)) });

  it("upload que falhou numa etapa segue bloqueando depois de Voltar e Próximo", async () => {
    const onSubmit = vi.fn(async () => {});
    const upload = vi.fn(async () => {
      throw new Error("rede");
    });
    render(
      <FormDialog
        open
        onOpenChange={() => {}}
        title="Nova proposta"
        submitLabel="Enviar"
        schema={wizardSchema}
        sections={[
          { id: "basics", fields: [{ type: "text", name: "name", label: "Nome" }] },
          {
            id: "files",
            fields: [{ type: "file", name: "files", label: "Anexos", multiple: true, upload }],
          },
        ]}
        steps={[
          { title: "Básico", sectionIds: ["basics"] },
          { title: "Arquivos", sectionIds: ["files"] },
        ]}
        defaultValues={{ name: "", files: [] }}
        onSubmit={onSubmit}
      />,
    );

    await userEvent.type(await screen.findByRole("textbox", { name: "Nome" }), "Proposta");
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }));
    await screen.findByRole("button", { name: /Anexos/ });
    drop([pdf("anexo.pdf")]);
    await within(item("anexo.pdf")).findByRole("button", { name: "Tentar de novo" });

    await userEvent.click(screen.getByRole("button", { name: "Voltar" }));
    await userEvent.click(await screen.findByRole("button", { name: "Próximo" }));

    // Remontou com o estado real: o arquivo segue com falha.
    await within(item("anexo.pdf")).findByRole("button", { name: "Tentar de novo" });
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(
      await screen.findByText("Há arquivos que não foram enviados. Tente de novo ou remova-os."),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("upload que termina com o campo escondido aparece pronto ao mostrar de novo", async () => {
    const file = pdf("laudo.pdf");
    let finish: () => void = () => {};
    const upload = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ attach: z.boolean().optional(), files: z.array(z.instanceof(File)) })}
        sections={[
          {
            fields: [
              { type: "checkbox", name: "attach", label: "Anexar laudo" },
              {
                type: "file",
                name: "files",
                label: "Anexos",
                multiple: true,
                upload,
                show: (values) => values.attach === true,
              },
            ],
          },
        ]}
        defaultValues={{ attach: true, files: [] }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );

    drop([file]);
    expect(within(item("laudo.pdf")).getByRole("progressbar")).toBeInTheDocument();

    const toggle = () => userEvent.click(screen.getByRole("checkbox", { name: "Anexar laudo" }));
    const gone = () =>
      waitFor(() => expect(screen.queryByRole("button", { name: /Anexos/ })).toBeNull());

    // Esconder e mostrar com o envio em andamento: segue enviando e bloqueando.
    await toggle();
    await gone();
    await toggle();
    await screen.findByRole("button", { name: /Anexos/ });
    expect(within(item("laudo.pdf")).getByRole("progressbar")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).not.toHaveBeenCalled();

    // O envio termina com o campo escondido; ao mostrar, o arquivo está pronto.
    await toggle();
    await gone();
    await act(async () => finish());
    await toggle();

    await screen.findByRole("button", { name: /Anexos/ });
    expect(within(item("laudo.pdf")).queryByRole("progressbar")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ attach: true, files: [file] });
  });
});

describe("campo de arquivo: casos de borda", () => {
  it("upload que lança antes de devolver a promessa vira falha com Tentar de novo", async () => {
    const upload = vi.fn(() => {
      throw new Error("sem token");
    });
    renderFile({ multiple: true, upload });

    drop([pdf("nota.pdf")]);

    await within(item("nota.pdf")).findByRole("button", { name: "Tentar de novo" });
    expect(within(item("nota.pdf")).queryByRole("progressbar")).toBeNull();
  });

  it("sem multiple, a escolha recusada não tira o arquivo válido atual", async () => {
    const valid = pdf("valido.pdf", 100);
    const { onSubmit } = renderFile({ maxSize: 1024 });

    drop([valid]);
    drop([pdf("enorme.pdf", 4096)]);

    expect(within(item("enorme.pdf")).getByText("Maior que o limite de 1 KB.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ files: [valid] });
  });

  it("loading marca a área de soltar como ocupada e segue usável", () => {
    renderFile({ multiple: true, loading: true });

    expect(dropZone()).toHaveAttribute("aria-busy", "true");
    drop([pdf("a.pdf")]);
    expect(item("a.pdf")).toBeInTheDocument();
  });
});

describe("campo de arquivo convencional", () => {
  it("FileField convencional sobe o arquivo e mostra o concluído sem FormBuilder", async () => {
    const file = pdf("nota-fiscal.pdf");
    let finish: () => void = () => {};
    const upload = vi.fn(
      (_file: File, onProgress: (ratio: number) => void) =>
        new Promise<void>((resolve) => {
          onProgress(0.5);
          finish = resolve;
        }),
    );
    const onChange = vi.fn();
    render(<FileField label="Anexos" upload={upload} onChange={onChange} />);

    drop([file]);

    expect(onChange).toHaveBeenCalledWith([file]);
    expect(within(item("nota-fiscal.pdf")).getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "50",
    );

    await act(async () => finish());

    await waitFor(() =>
      expect(within(item("nota-fiscal.pdf")).queryByRole("progressbar")).toBeNull(),
    );
    expect(
      within(item("nota-fiscal.pdf")).queryByRole("button", { name: "Tentar de novo" }),
    ).toBeNull();
  });
});

describe("campo de arquivo convencional: estado do envio", () => {
  it("avisa envio em andamento, falha e a remoção do arquivo falho", async () => {
    const onUploadStateChange = vi.fn();
    let rejectUpload: (reason: Error) => void = () => {};
    const upload = vi.fn(
      (_file: File, _onProgress: (ratio: number) => void) =>
        new Promise<void>((_resolve, reject) => {
          rejectUpload = reject;
        }),
    );
    render(<FileField label="Anexos" upload={upload} onUploadStateChange={onUploadStateChange} />);
    expect(onUploadStateChange).not.toHaveBeenCalled();

    drop([pdf("nota.pdf")]);
    await waitFor(() =>
      expect(onUploadStateChange).toHaveBeenLastCalledWith({ uploading: true, failed: false }),
    );

    await act(async () => rejectUpload(new Error("rede")));
    await waitFor(() =>
      expect(onUploadStateChange).toHaveBeenLastCalledWith({ uploading: false, failed: true }),
    );

    await userEvent.click(screen.getByRole("button", { name: /Remover/ }));
    await waitFor(() =>
      expect(onUploadStateChange).toHaveBeenLastCalledWith({ uploading: false, failed: false }),
    );
    expect(onUploadStateChange).toHaveBeenCalledTimes(3);
  });
});

describe("campo de arquivo: arquivo já enviado", () => {
  const sent = {
    name: "nota-fiscal-1032.pdf",
    url: "https://arquivos.example.com/faturas/nota-fiscal-1032.pdf",
    size: 120_000,
  };
  const itemsSchema = z.object({
    files: z.array(
      z.union([
        z.instanceof(File),
        z.object({ name: z.string(), url: z.string(), size: z.number() }),
      ]),
    ),
  });
  type Items = z.infer<typeof itemsSchema>;

  function renderItems(field: Partial<Extract<FieldConfig<Items>, { type: "file" }>>) {
    const onSubmit = vi.fn(async (_values: Items) => {});
    render(
      <FormBuilder
        schema={itemsSchema}
        sections={[{ fields: [{ type: "file", name: "files", label: "Anexos", ...field }] }]}
        defaultValues={{ files: [sent] }}
        onSubmit={onSubmit}
        submitLabel="Salvar"
      />,
    );
    return { onSubmit };
  }

  it("arquivo existente aparece com link e sai ao remover", async () => {
    const { onSubmit } = renderItems({});

    const link = screen.getByRole("link", { name: "nota-fiscal-1032.pdf" });
    expect(link).toHaveAttribute("href", sent.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");

    await userEvent.click(screen.getByRole("button", { name: "Remover nota-fiscal-1032.pdf" }));
    expect(screen.queryByRole("link", { name: "nota-fiscal-1032.pdf" })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ files: [] });
  });

  it("existente conta no maxFiles", async () => {
    const [a, b] = [pdf("a.pdf"), pdf("b.pdf")];
    const { onSubmit } = renderItems({ multiple: true, maxFiles: 2 });

    drop([a, b]);

    expect(within(item("b.pdf")).getByText("Envie no máximo 2 arquivos.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ files: [sent, a] });
  });

  it("existente não passa por accept, maxSize nem upload, e não bloqueia o envio", async () => {
    const upload = vi.fn(async () => {});
    const { onSubmit } = renderItems({ accept: ".png", maxSize: 10, upload });

    expect(screen.getByRole("link", { name: "nota-fiscal-1032.pdf" })).toBeInTheDocument();
    expect(screen.queryByText(/Tipo não aceito|Maior que o limite/)).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(upload).not.toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledWith({ files: [sent] });
  });

  it("sem multiple, o arquivo novo substitui o existente", async () => {
    const novo = pdf("nota-fiscal-1033.pdf");
    const { onSubmit } = renderItems({});

    drop([novo]);

    // O existente sai com a animação de saída da lista.
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "nota-fiscal-1032.pdf" })).toBeNull(),
    );
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSubmit).toHaveBeenCalledWith({ files: [novo] });
  });
});

describe("campo de arquivo: layout input", () => {
  it("mostra o botão Escolher arquivo e os nomes na moldura", async () => {
    const onChange = vi.fn();
    render(<FileField label="Anexos" layout="input" onChange={onChange} />);

    const choose = screen.getByRole("button", { name: /Escolher arquivo/ });
    expect(choose).toBeInTheDocument();
    expect(screen.queryByText("Solte o arquivo aqui ou clique para escolher")).toBeNull();

    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    if (!input) throw new Error("Sem input de arquivo.");
    const file = pdf("contrato.pdf");
    await userEvent.upload(input, file);

    expect(onChange).toHaveBeenCalledWith([file]);
    expect(document.querySelector("[data-slot=field-box]")).toHaveTextContent("contrato.pdf");
  });

  it("classNames.box vai à moldura e dropzone não vai ao botão", () => {
    render(
      <FileField
        label="Anexos"
        layout="input"
        classNames={{ box: "classe-da-moldura", dropzone: "classe-da-area" }}
      />,
    );

    expect(document.querySelector("[data-slot=field-box]")).toHaveClass("classe-da-moldura");
    expect(screen.getByRole("button", { name: /Escolher arquivo/ })).not.toHaveClass(
      "classe-da-area",
    );
  });
});
