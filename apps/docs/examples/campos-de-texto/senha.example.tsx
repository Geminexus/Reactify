import { useState } from "react";
import { SecretField } from "@geminexus/reactify";

export default function PortalPassword() {
  // O `onChange` recebe o texto; aqui só o tamanho aparece, nunca a senha.
  const [password, setPassword] = useState("");
  const ok = password.length >= 8;
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SecretField
        label="Senha do portal do cliente"
        revealable
        hint="Pelo menos 8 caracteres."
        value={password}
        onChange={setPassword}
      />
      <p className="m-0 text-meta text-muted-foreground tabular-nums">
        {password.length} de 8 caracteres{ok ? ": pronta para salvar." : "."}
      </p>
    </div>
  );
}
