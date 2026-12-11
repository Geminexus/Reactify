import { AppBar, AppShell, Button, Drawer } from "@geminexus/reactify";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, Tela, navegacao } from "./loja";

export default function FundoSoNoConteudo() {
  const [aberta, setAberta] = useState(false);
  return (
    <AppDeExemplo>
      {(caminho) => (
        <AppShell
          nav={navegacao}
          appBar={
            <AppBar
              actions={
                <>
                  <Button variant="tonal" onClick={() => setAberta(true)}>
                    Detalhes do pedido
                  </Button>
                  <AcoesDaBarra />
                </>
              }
            />
          }
          start={<Drawer header={<Marca />} footer={<Conta />} />}
          end={
            <Drawer
              location="end"
              mode="temporary"
              // O fundo cobre só o conteúdo: o menu da esquerda fica nítido e
              // clicável, e o clique nele fecha os detalhes.
              backdrop="content"
              open={aberta}
              onOpenChange={setAberta}
              label="Detalhes do pedido"
              header={<span className="text-title">Pedido 1042</span>}
            >
              <div className="flex flex-col gap-2 px-4 pb-6 text-body">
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
