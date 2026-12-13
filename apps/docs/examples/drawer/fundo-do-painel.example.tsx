import { AppShell, Drawer } from "@geminexus/reactify";

import { AppDeExemplo, Marca, Tela, navegacao } from "./loja";

export default function FundoDoPainel() {
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          start={<Drawer header={<Marca />} />}
          end={
            <Drawer
              location="end"
              label="Detalhes do pedido"
              header={<span className="text-title">Pedido 1042</span>}
              // Atrás do painel inteiro, parado enquanto o conteúdo rola.
              background={
                <div className="h-full bg-linear-to-b from-primary/35 via-primary/10 to-transparent" />
              }
            >
              <div className="flex flex-col gap-2 px-3 pb-6 text-body">
                <span>Cliente: Marina Alves</span>
                <span className="text-muted-foreground">3 itens · R$ 418,90</span>
              </div>
            </Drawer>
          }
        >
          <Tela caminho={caminho} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
