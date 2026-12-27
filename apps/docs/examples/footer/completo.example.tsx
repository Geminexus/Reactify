import { Button, Footer, TextField, ThemeToggle, toast } from "@geminexus/reactify";
import { useState } from "react";

import { columns, legal, social } from "./links";
import { Brand } from "./marca";

// A assinatura da novidade: um campo e um botão, na coluna da marca.
function Newsletter() {
  const [email, setEmail] = useState<string>();
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!email) return;
        toast.success("Inscrição feita", { description: `Vamos escrever para ${email}.` });
        setEmail(undefined);
      }}
    >
      <TextField
        label="Novidades por e-mail"
        placeholder="voce@loja.com.br"
        inputType="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
      />
      <Button type="submit" variant="tonal">
        Assinar
      </Button>
    </form>
  );
}

export default function SiteFooter() {
  return (
    // #region rodape
    <Footer
      brand={<Brand />}
      brandHref="/"
      description="Pedidos, estoque e faturas da sua loja num só lugar."
      columns={columns}
      social={social}
      copyright="© 2026 Balcão Sistemas. Todos os direitos reservados."
      legal={legal}
      actions={<ThemeToggle />}
    >
      <Newsletter />
    </Footer>
    // #endregion
  );
}
