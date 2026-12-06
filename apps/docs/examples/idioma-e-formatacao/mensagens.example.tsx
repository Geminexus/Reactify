import {
  ButtonToggle,
  KitProvider,
  QueryState,
  SelectField,
  type KitMessages,
  type KitMessagesByLocale,
} from "@geminexus/reactify";
import { useState } from "react";

// #region messages
// Troca parcial: só estes textos mudam; o resto vem do catálogo do `locale`.
const storeTexts: Partial<KitMessages> = {
  retry: "Recarregar pedidos",
  selectPlaceholder: "Selecione",
};

// Mapa por locale: um idioma que o kit não traz. O que faltar cai no pt-BR.
const spanish: KitMessagesByLocale = {
  es: {
    retry: "Reintentar",
    loadError: "No se pudo cargar",
    selectPlaceholder: "Elige una opción",
  },
};
// #endregion

const setups = {
  kit: { label: "Do kit", locale: "pt-BR", messages: undefined, field: "Transportadora" },
  partial: {
    label: "Parcial",
    locale: "pt-BR",
    messages: storeTexts,
    field: "Transportadora",
  },
  spanish: { label: "Espanhol", locale: "es-ES", messages: spanish, field: "Transportista" },
} as const;

type Setup = keyof typeof setups;

const carriers = [
  { value: "rota-sul", label: "Rota Sul" },
  { value: "expresso-norte", label: "Expresso Norte" },
];

export default function KitTexts() {
  const [setup, setSetup] = useState<Setup>("partial");
  // O rótulo do campo é texto do app: ele traduz o dele; o kit traduz o seu.
  const { locale, messages, field } = setups[setup];
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ButtonToggle
        label="Mensagens"
        mandatory
        value={[setup]}
        onValueChange={([next]) => next && setSetup(next as Setup)}
        items={Object.entries(setups).map(([value, { label }]) => ({ value, label }))}
      />
      <div lang={locale} className="flex flex-col gap-4">
        <KitProvider locale={locale} messages={messages}>
          <SelectField label={field} options={carriers} />
          <QueryState
            query={{
              status: "error",
              error: { status: 503 },
              refetch: () => {},
            }}
          >
            {() => null}
          </QueryState>
        </KitProvider>
      </div>
    </div>
  );
}
