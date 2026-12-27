import { CopyButton, TextField } from "@geminexus/reactify";

export default function ApiKeyField() {
  return (
    <div className="w-full max-w-md">
      <TextField
        label="Chave da API de pedidos"
        hint="Mostrada só agora. Guarde num cofre de senhas."
        defaultValue="loja_live_7f3k92mxq4tz81bn"
        readonly
        classNames={{ control: "font-mono" }}
        // O botão mora no fim do campo, onde a pessoa espera a ação do valor.
        slots={{
          appendInner: (
            <CopyButton value="loja_live_7f3k92mxq4tz81bn" aria-label="Copiar a chave da API" />
          ),
        }}
      />
    </div>
  );
}
