import { Tabs, TabsContent, TabsList, TabsTrigger } from "@geminexus/reactify/primitives";

const abas = [
  { value: "em-aberto", label: "Em aberto", texto: "14 faturas em aberto, 4 vencem esta semana." },
  { value: "vencidas", label: "Vencidas", texto: "3 faturas vencidas somam R$ 1.870,00." },
  { value: "pagas", label: "Pagas", texto: "52 faturas pagas no mês." },
];

export default function AbasDeFaturas() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <Tabs defaultValue="em-aberto">
        <TabsList>
          {abas.map((aba) => (
            <TabsTrigger key={aba.value} value={aba.value}>
              {aba.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {abas.map((aba) => (
          <TabsContent key={aba.value} value={aba.value} className="text-sm">
            {aba.texto}
          </TabsContent>
        ))}
      </Tabs>
      <Tabs defaultValue="vencidas">
        <TabsList variant="line">
          {abas.map((aba) => (
            <TabsTrigger key={aba.value} value={aba.value}>
              {aba.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {abas.map((aba) => (
          <TabsContent key={aba.value} value={aba.value} className="text-sm">
            {aba.texto}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
