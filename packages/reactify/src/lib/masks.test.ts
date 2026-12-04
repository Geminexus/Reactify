import { describe, expect, it } from "vitest";

import { applyMask, unmask } from "./masks";

describe("applyMask e unmask", () => {
  it("formata cada preset", () => {
    expect(applyMask("52998224725", "cpf")).toBe("529.982.247-25");
    expect(applyMask("11222333000181", "cnpj")).toBe("11.222.333/0001-81");
    expect(applyMask("11912345678", "phone")).toBe("(11) 91234-5678");
    expect(applyMask("1131234567", "phone")).toBe("(11) 3123-4567");
    expect(applyMask("01310100", "cep")).toBe("01310-100");
  });

  it("unmask devolve o que foi digitado nos tokens", () => {
    expect(unmask("529.982.247-25", "cpf")).toBe("52998224725");
    expect(unmask("(11) 91234-5678", "phone")).toBe("11912345678");
  });

  it("CNPJ alfanumérico maiusculiza", () => {
    expect(applyMask("12abc34501de35", "cnpj")).toBe("12.ABC.345/01DE-35");
    expect(unmask("12.ABC.345/01DE-35", "cnpj")).toBe("12ABC34501DE35");
  });

  describe("padrão próprio mantém o vocabulário", () => {
    it("o C continua literal no padrão do dev", () => {
      expect(applyMask("1234", "C-####")).toBe("C-1234");
    });
  });
});
