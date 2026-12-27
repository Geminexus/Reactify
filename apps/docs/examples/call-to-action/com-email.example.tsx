import { Button, CallToAction, TextField, toast } from "@geminexus/reactify";
import { useState } from "react";

export default function EmailCall() {
  const [email, setEmail] = useState<string>();
  return (
    <CallToAction
      title="Receba o guia de fechamento de caixa"
      description="Um e-mail por semana com um passo do fechamento, do estoque às faturas."
      note="Sem propaganda. Saia quando quiser."
    >
      {/* O `children` recebe o formulário no lugar das ações. */}
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!email) return;
          toast.success("Guia a caminho", { description: `Enviamos para ${email}.` });
          setEmail(undefined);
        }}
      >
        <TextField
          label="Seu e-mail"
          placeholder="voce@loja.com.br"
          inputType="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />
        <Button type="submit" variant="flat" color="primary">
          Quero o guia
        </Button>
      </form>
    </CallToAction>
  );
}
