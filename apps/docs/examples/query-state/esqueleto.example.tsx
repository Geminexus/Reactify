import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

// A primeira busca, ainda sem resposta.
const query: DataStateInput<Invoice[]> = { status: "pending" };

export default function SkeletonWhileLoading() {
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState query={query} skeleton={{ preset: "list", rows: 3 }}>
        {(data) => <p className="text-ui">{data.length} faturas</p>}
      </QueryState>
    </Card>
  );
}
