import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

import { FormBuilder } from "../form-builder";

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
