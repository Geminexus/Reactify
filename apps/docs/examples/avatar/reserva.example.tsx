import { Avatar } from "@geminexus/reactify";

import { brokenPhoto, people } from "./people";

const [maria, joao] = people;

export default function Fallbacks() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name={maria.name} src={maria.photo} size="lg" />
      {/* Sem `src`: as iniciais do nome. */}
      <Avatar name={joao.name} size="lg" color="primary" />
      {/* A foto que falha mostra as iniciais no mesmo tamanho. */}
      <Avatar name={maria.name} src={brokenPhoto} size="lg" />
      {/* Sem nome: o ícone `user` do provider, com o `alt` como nome. */}
      <Avatar alt="Cliente sem cadastro" size="lg" />
      {/* O logo de uma marca: raio em vez de círculo. */}
      <Avatar name="Mercado Central" size="lg" rounded="xl" color="success" />
      {/* A amostra de uma cor: `flat` pinta a cor cheia. */}
      <Avatar name="Azul oceano" size="lg" variant="flat" color="#1d4ed8" />
    </div>
  );
}
