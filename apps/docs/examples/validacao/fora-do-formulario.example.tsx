import { Button, TextField, createKitErrorMap, rules, useKit } from "@geminexus/reactify";
import { useMemo, useState } from "react";

// #region check
// O mesmo mapa de erros do FormBuilder, nas mensagens e no locale do provider.
function useCnpjCheck() {
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  return (value: string) => {
    const result = rules.cnpj().safeParse(value, { error: errorMap });
    return result.success ? undefined : result.error.issues[0]?.message;
  };
}
// #endregion

/** Conferir o CNPJ de um fornecedor antes de buscar os dados dele. */
export default function SupplierLookup() {
  const check = useCnpjCheck();
  // Começa com um dígito verificador errado, para o quadro já mostrar o erro.
  const [value, setValue] = useState<string | undefined>("11.222.333/0001-82");
  const [error, setError] = useState(() => check("11.222.333/0001-82"));
  const [found, setFound] = useState(false);
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const message = check(value ?? "");
        setError(message);
        setFound(message === undefined);
      }}
    >
      <TextField
        label="CNPJ do fornecedor"
        mask="cnpj"
        value={value}
        onChange={(next) => {
          setValue(next);
          setFound(false);
        }}
        error={error}
      />
      <Button type="submit" className="self-start">
        Buscar fornecedor
      </Button>
      <p role="status" className="m-0 text-body text-muted-foreground">
        {found ? "CNPJ válido: buscando os dados do fornecedor." : ""}
      </p>
    </form>
  );
}
