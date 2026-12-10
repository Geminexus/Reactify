import { useState } from "react";
import {
  Chip,
  Container,
  Image,
  List,
  ScrollRow,
  ScrollRowItem,
  useFormat,
} from "@geminexus/reactify";
import {
  ArmchairIcon,
  BackpackIcon,
  CookingPotIcon,
  LampIcon,
  LayoutGridIcon,
  ShirtIcon,
  SparklesIcon,
  ToyBrickIcon,
} from "lucide-react";

import { produtos } from "./produtos";

const categorias = [
  { id: "todas", nome: "Todas", icone: <LayoutGridIcon aria-hidden /> },
  { id: "cozinha", nome: "Cozinha", icone: <CookingPotIcon aria-hidden /> },
  { id: "decoracao", nome: "Decoração", icone: <SparklesIcon aria-hidden /> },
  { id: "iluminacao", nome: "Iluminação", icone: <LampIcon aria-hidden /> },
  { id: "acessorios", nome: "Acessórios", icone: <BackpackIcon aria-hidden /> },
  { id: "moveis", nome: "Móveis", icone: <ArmchairIcon aria-hidden /> },
  { id: "roupas", nome: "Roupa de cama e banho", icone: <ShirtIcon aria-hidden /> },
  // Sem produto no estoque: o item não se marca, e o chip mostra o motivo.
  {
    id: "brinquedos",
    nome: "Brinquedos",
    icone: <ToyBrickIcon aria-hidden />,
    esgotada: "Sem estoque até a próxima entrega",
  },
];

export default function CategoriasDaLoja() {
  const [categoria, setCategoria] = useState("todas");
  const { formatPlural, formatNumber } = useFormat();
  const filtrados =
    categoria === "todas"
      ? produtos
      : produtos.filter((produto) => produto.categoria === categoria);
  return (
    // O `Container` dá a calha da página (`--page-gutter`), que a sangria usa.
    <Container className="flex flex-col gap-3 py-6">
      <h2 className="text-title">Produtos</h2>
      {/* #region fileira */}
      <ScrollRow
        label="Categorias de produto"
        value={categoria}
        onValueChange={setCategoria}
        // A categoria marcada vai ao centro, também ao clicar.
        centerActive
        snap="center"
        // No celular, a fileira corre até a borda da tela.
        bleed={{ mobile: true }}
      >
        {categorias.map((c) => (
          <ScrollRowItem key={c.id} value={c.id} disabled={c.esgotada}>
            {({ selected, select, disabled }) => (
              <Chip
                selected={selected}
                // O motivo (texto) abre num tooltip; `true` só desabilita.
                disabled={disabled}
                prependIcon={c.icone}
                onClick={select}
              >
                {c.nome}
              </Chip>
            )}
          </ScrollRowItem>
        ))}
      </ScrollRow>
      {/* #endregion */}
      <p className="text-meta text-muted-foreground tabular-nums">
        {formatPlural(filtrados.length, {
          0: "Nenhum produto nesta categoria",
          one: "# produto",
          other: "# produtos",
        })}
      </p>
      {filtrados.length > 0 && (
        <List
          label="Produtos da categoria"
          layout="media"
          divider="inset"
          items={filtrados}
          render={(produto) => ({
            id: produto.id,
            title: produto.nome,
            media: <Image src={produto.foto} alt="" aspect="square" rounded="sm" />,
            details: (
              <span className="tabular-nums">{formatNumber("currency", produto.preco)}</span>
            ),
          })}
        />
      )}
    </Container>
  );
}
