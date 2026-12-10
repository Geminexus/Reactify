import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";
import { OtpField } from "./otp-field";

function renderOtp() {
  const onSubmit = vi.fn(async () => {});
  render(
    <FormBuilder
      schema={z.object({ code: z.string().length(6) })}
      sections={[
        { fields: [{ type: "otp", name: "code", label: "Código de verificação", length: 6 }] },
      ]}
      defaultValues={{ code: "" }}
      onSubmit={onSubmit}
      submitLabel="Confirmar"
    />,
  );
  return onSubmit;
}

const digits = () =>
  Array.from({ length: 6 }, (_, index) => screen.getByLabelText(`Dígito ${index + 1} de 6`));

describe("campo de código (OTP)", () => {
  it("colar o código preenche as 6 casas e o envio leva a string inteira", async () => {
    const onSubmit = renderOtp();

    await userEvent.click(digits()[0]!);
    await userEvent.paste("123456");

    expect(digits().map((input) => (input as HTMLInputElement).value)).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
    ]);
    expect(screen.getByRole("group", { name: "Código de verificação" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onSubmit).toHaveBeenCalledWith({ code: "123456" });
  });

  it("digitar avança de casa e Backspace volta", async () => {
    const onSubmit = renderOtp();

    await userEvent.click(digits()[0]!);
    await userEvent.keyboard("12a3");
    expect(digits()[3]).toHaveFocus();

    await userEvent.keyboard("{Backspace}{Backspace}");
    expect(digits()[1]).toHaveFocus();
    await userEvent.keyboard("98456");

    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onSubmit).toHaveBeenCalledWith({ code: "198456" });
  });
});

describe("campo de código (OTP): setas e Delete", () => {
  it("as setas andam entre as casas e Delete apaga a casa atual", async () => {
    const onSubmit = renderOtp();

    await userEvent.click(digits()[0]!);
    await userEvent.paste("123456");
    await userEvent.click(digits()[5]!);

    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(digits()[3]).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(digits()[5]).toHaveFocus();

    await userEvent.keyboard("{Delete}");
    expect(digits()[5]).toHaveValue("");
    expect(digits()[5]).toHaveFocus();
    await userEvent.keyboard("9");

    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onSubmit).toHaveBeenCalledWith({ code: "123459" });
  });
});

describe("campo de código (OTP): código completo", () => {
  it("onComplete chama uma vez com o código inteiro", async () => {
    const onComplete = vi.fn();
    render(<OtpField label="Código" length={6} onComplete={onComplete} />);

    await userEvent.click(digits()[0]!);
    await userEvent.keyboard("123456");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("123456");

    await userEvent.keyboard("{Backspace}");
    expect(onComplete).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("9");
    expect(onComplete).toHaveBeenCalledTimes(2);
    expect(onComplete).toHaveBeenLastCalledWith("123459");
  });

  it("submitOnComplete envia o formulário", async () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FormBuilder
        schema={z.object({ code: z.string().length(6) })}
        sections={[
          {
            fields: [
              {
                type: "otp",
                name: "code",
                label: "Código de verificação",
                length: 6,
                submitOnComplete: true,
              },
            ],
          },
        ]}
        defaultValues={{ code: "" }}
        onSubmit={onSubmit}
        submitLabel="Confirmar"
      />,
    );

    await userEvent.click(digits()[0]!);
    await userEvent.keyboard("123456");

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ code: "123456" }));
  });
});

describe("campo de código (OTP): letras, erro e carregando", () => {
  it("alphanumeric aceita letras em maiúsculas", async () => {
    const onChange = vi.fn();
    render(<OtpField label="Código" length={4} pattern="alphanumeric" onChange={onChange} />);

    await userEvent.click(screen.getByLabelText("Dígito 1 de 4"));
    await userEvent.keyboard("a1b2");

    expect(onChange).toHaveBeenLastCalledWith("A1B2");
    expect(screen.getByLabelText("Dígito 3 de 4")).toHaveValue("B");
  });

  it("cada casa descreve o erro e a ajuda", () => {
    render(<OtpField label="Código" length={4} hint="Enviado por SMS" error="Código inválido" />);

    for (let position = 1; position <= 4; position += 1) {
      const box = screen.getByRole("textbox", { name: `Dígito ${position} de 4` });
      expect(box).toHaveAccessibleDescription("Enviado por SMS Código inválido");
    }
  });

  it("a casa é quadrada: a largura segue a densidade da casa, por breakpoint", () => {
    render(
      <>
        <OtpField label="Código" length={2} density={{ base: "default", md: "compact" }} />
        <OtpField label="PIN" length={2} />
      </>,
    );

    const cell = (group: string) =>
      within(screen.getByRole("group", { name: group }))
        .getByLabelText("Dígito 1 de 2")
        .closest("[data-slot=otp-field-cell]");
    expect(cell("Código")).toHaveClass(
      "w-(--density-default-field-height)",
      "md:w-(--density-compact-field-height)",
    );
    expect(cell("PIN")).toHaveClass("w-(--density-field-height)");
  });

  it("masked esconde os dígitos e loading marca o grupo como ocupado", () => {
    render(<OtpField label="Código" length={4} masked loading defaultValue="1234" />);

    expect(screen.getByLabelText("Dígito 1 de 4")).toHaveAttribute("type", "password");
    expect(screen.getByRole("group", { name: "Código" })).toHaveAttribute("aria-busy", "true");
  });
});
