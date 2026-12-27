import { TagsField } from "@geminexus/reactify";
import { useState } from "react";

const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

export default function InviteByEmail() {
  const [emails, setEmails] = useState<string[]>(["compras@bompreco.com.br"]);
  return (
    <TagsField
      className="w-full max-w-md"
      label="Convidar para a loja"
      placeholder="nome@empresa.com.br"
      hint="Cole uma lista: vírgula, ponto e vírgula, espaço e quebra de linha separam os e-mails."
      value={emails}
      onChange={setEmails}
      // E-mail não tem espaço: ele fecha a etiqueta, como a vírgula.
      separators={[",", ";", " "]}
      // Ajusta antes de validar; o recusado fica no campo, com o motivo.
      transform={(email) => email.toLowerCase()}
      validate={(email) => isEmail(email) || "Digite um e-mail válido."}
      slotProps={{ input: { inputMode: "email", autoCapitalize: "none", spellCheck: false } }}
    />
  );
}
