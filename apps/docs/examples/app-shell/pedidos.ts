export interface PedidoDoCliente {
  codigo: string;
  total: number;
  cliente: {
    nome: string;
    desde: string;
    cnpj: string;
    contato: string;
    telefone: string;
    creditoLivre: number;
  };
}

export const pedidos: PedidoDoCliente[] = [
  {
    codigo: "4821",
    total: 1249.9,
    cliente: {
      nome: "Mercado Bom Preço Ltda.",
      desde: "março de 2021",
      cnpj: "12.345.678/0001-90",
      contato: "Renata Souza",
      telefone: "(31) 3274-1180",
      creditoLivre: 5700,
    },
  },
  {
    codigo: "4820",
    total: 386,
    cliente: {
      nome: "Padaria Trigo Fino",
      desde: "agosto de 2022",
      cnpj: "23.456.789/0001-01",
      contato: "Carlos Menezes",
      telefone: "(31) 3352-0947",
      creditoLivre: 2140,
    },
  },
  {
    codigo: "4819",
    total: 2180.5,
    cliente: {
      nome: "Café Serra Azul",
      desde: "janeiro de 2020",
      cnpj: "34.567.890/0001-12",
      contato: "Lúcia Andrade",
      telefone: "(31) 3541-2236",
      creditoLivre: 8320,
    },
  },
  {
    codigo: "4818",
    total: 714.2,
    cliente: {
      nome: "Empório Vila Rica",
      desde: "maio de 2023",
      cnpj: "45.678.901/0001-23",
      contato: "Paulo Teixeira",
      telefone: "(31) 3412-5508",
      creditoLivre: 1460,
    },
  },
];
