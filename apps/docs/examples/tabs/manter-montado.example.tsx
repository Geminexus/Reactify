import { Tabs, TextField } from "@geminexus/reactify";

export default function ManterMontado() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        label="Cadastro do produto"
        tabs={[
          {
            value: "geral",
            label: "Geral",
            // Digite aqui, troque de aba e volte: o texto continua.
            content: (
              <div className="pt-4">
                <TextField label="Nome do produto" placeholder="Caneca esmaltada 350 ml" />
              </div>
            ),
          },
          {
            value: "preco",
            label: "Preço",
            content: (
              <div className="pt-4">
                <TextField label="Preço de venda" placeholder="R$ 49,90" />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
