import {
  Alert,
  ButtonToggle,
  Chip,
  KitProvider,
  Pagination,
  Stepper,
  type KitIcons,
} from "@geminexus/reactify";
import { useState, type ReactNode } from "react";

// Ícones próprios, desenhados à mão: o mesmo caminho serve para um ícone de
// qualquer biblioteca. Sem tamanho e com `currentColor`.
function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      {children}
    </svg>
  );
}

// #region icons
// Fora do componente; os papéis que faltam ficam no padrão do kit.
const squareIcons: Partial<KitIcons> = {
  close: (
    <Glyph>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="square" />
    </Glyph>
  ),
  success: (
    <Glyph>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 12l3 3 5-6" />
    </Glyph>
  ),
  check: (
    <Glyph>
      <path d="M5 12l4 4 10-10" strokeLinecap="square" />
    </Glyph>
  ),
  separator: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
  prev: (
    <Glyph>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Glyph>
  ),
  next: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
};
// #endregion

const orderSteps = [
  { id: "cart", title: "Carrinho" },
  { id: "shipping", title: "Entrega" },
  { id: "payment", title: "Pagamento" },
];

function Showcase() {
  const [page, setPage] = useState(2);
  return (
    <div className="flex flex-col gap-4">
      <Alert tone="success" title="Fatura 2026-117 paga" closable>
        O cliente recebe o recibo por e-mail.
      </Alert>
      <div className="flex flex-wrap items-center gap-2">
        <Chip closable onClose={() => {}}>
          Status: enviado
        </Chip>
        <Chip closable onClose={() => {}}>
          Transportadora: Rota Sul
        </Chip>
      </div>
      <Stepper steps={orderSteps} value="payment" label="Etapas do pedido" />
      <Pagination page={page} pageCount={4} onPageChange={setPage} />
    </div>
  );
}

export default function IconSwap() {
  const [set, setSet] = useState("square");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Ícones do kit"
        mandatory
        value={[set]}
        onValueChange={([next]) => next && setSet(next)}
        items={[
          { value: "square", label: "Próprios" },
          { value: "kit", label: "Padrão" },
        ]}
      />
      <KitProvider icons={set === "square" ? squareIcons : undefined}>
        <Showcase />
      </KitProvider>
    </div>
  );
}
