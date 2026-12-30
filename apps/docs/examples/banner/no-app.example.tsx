import { AppBar, AppShell, Banner, ButtonToggle, Card, Page } from "@geminexus/reactify";
import { CreditCardIcon, StoreIcon, WifiOffIcon } from "lucide-react";
import { useState } from "react";

type Cenario = "plano" | "conexao" | "nenhum";

function Aviso({ cenario, onResolver }: { cenario: Cenario; onResolver: () => void }) {
  if (cenario === "plano") {
    return (
      <Banner
        color="warning"
        variant="tonal"
        prependIcon={<CreditCardIcon aria-hidden />}
        action={{ label: "Renovar plano", onSelect: onResolver }}
      >
        O plano da loja vence em 3 dias.
      </Banner>
    );
  }
  if (cenario === "conexao") {
    // `danger` é anunciado na hora ao leitor de tela.
    return (
      <Banner color="danger" prependIcon={<WifiOffIcon aria-hidden />}>
        Você está sem conexão. As mudanças serão enviadas quando ela voltar.
      </Banner>
    );
  }
  return null;
}

export default function NoApp() {
  const [cenario, setCenario] = useState<Cenario>("plano");
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-2">
        <span aria-hidden className="text-ui font-semibold">
          Aviso
        </span>
        <ButtonToggle
          label="Aviso"
          density="compact"
          mandatory
          value={[cenario]}
          onValueChange={([proximo]) => proximo && setCenario(proximo as Cenario)}
          items={[
            { value: "plano", label: "Plano vencendo" },
            { value: "conexao", label: "Sem conexão" },
            { value: "nenhum", label: "Nenhum" },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1">
        <AppShell
          appBar={
            <AppBar
              brand={
                <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
                  <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
                  Loja Aurora
                </span>
              }
            />
          }
          // A caixa do banner some sem conteúdo: a faixa entra e sai com o aviso.
          banner={
            cenario === "nenhum" ? null : (
              <Aviso cenario={cenario} onResolver={() => setCenario("nenhum")} />
            )
          }
        >
          <Page title="Pedidos" description="Os pedidos da semana.">
            <Card title="Pedido 4F2A9C" subtitle="Padaria Trigo Fino">
              <p className="m-0 text-body">12 itens · em separação</p>
            </Card>
          </Page>
        </AppShell>
      </div>
    </div>
  );
}
