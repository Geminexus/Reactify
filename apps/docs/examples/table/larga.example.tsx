import { Table } from "@geminexus/reactify";

const entregas = [
  {
    id: "1",
    pedido: "1042",
    cliente: "Mercado Bom Preço",
    cidade: "Curitiba",
    transportadora: "Rápida Cargas",
    volumes: 12,
    peso: 86.4,
    frete: 142.9,
  },
  {
    id: "2",
    pedido: "1043",
    cliente: "Padaria Trigo Fino",
    cidade: "São José dos Pinhais",
    transportadora: "Expresso Sul",
    volumes: 4,
    peso: 21.5,
    frete: 58,
  },
  {
    id: "3",
    pedido: "1039",
    cliente: "Restaurante Sabor da Serra",
    cidade: "Campo Largo",
    transportadora: "Rápida Cargas",
    volumes: 31,
    peso: 240,
    frete: 312.5,
  },
];

export default function EntregasEmTabelaLarga() {
  return (
    // Sem largura para as oito colunas, a tabela rola de lado e esmaece a ponta
    // que esconde colunas; a caixa vira uma região com nome e parada de Tab.
    <Table
      label="Entregas da semana"
      items={entregas}
      className="w-full"
      columns={[
        { id: "pedido", header: "Pedido", nowrap: true },
        { id: "cliente", header: "Cliente", nowrap: true },
        { id: "cidade", header: "Cidade", nowrap: true },
        { id: "transportadora", header: "Transportadora", nowrap: true },
        { id: "volumes", header: "Volumes", format: "integer" },
        { id: "peso", header: "Peso (kg)", format: "decimal" },
        { id: "frete", header: "Frete", format: "currency" },
      ]}
    />
  );
}
