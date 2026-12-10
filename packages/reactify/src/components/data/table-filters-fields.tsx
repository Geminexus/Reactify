import { useState } from "react";

import type { FieldConfig } from "../form/field-types";
import { rendererFor } from "../form/field-registry";
import { noUploads } from "../form/fields/conventional";
import { useDebouncedCallback } from "../../lib/use-debounced";

/** Data em digitação chega como `Date` inválido; não vale como filtro. */
function isInvalidDate(value: unknown): boolean {
  return value instanceof Date && Number.isNaN(value.getTime());
}

/** Campo que aplica sozinho (grade e barra): texto depois da pausa, o resto na hora. */
export function LiveFilter({
  field,
  id,
  value,
  onApply,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  onApply: (value: unknown) => void;
}) {
  if (field.type === "text") {
    return <DraftTextFilter field={field} id={id} value={value} onCommit={onApply} />;
  }
  return (
    <FilterField
      field={field}
      id={id}
      value={value}
      onChange={(next) => {
        // No formulário, quem barra a data incompleta é o schema. Aqui não há
        // schema: o filtro anterior fica até a data valer. Não vira vazio,
        // senão o campo apagaria o texto que está sendo digitado.
        if (isInvalidDate(next)) return;
        onApply(next);
      }}
    />
  );
}

/**
 * Campo do painel: edita o rascunho a cada mudança, sem pausa (nada se
 * aplica antes do "Aplicar"). Texto vazio é `""`, não `undefined`, para o
 * campo seguir controlado depois do "Limpar".
 */
export function DraftField({
  field,
  id,
  value,
  onChange,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  return (
    <FilterField
      field={field}
      id={id}
      value={field.type === "text" && value === undefined ? "" : value}
      onChange={(next) => {
        if (isInvalidDate(next)) return;
        onChange(next);
      }}
    />
  );
}

function FilterField({
  field,
  id,
  value,
  onChange,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const Renderer = rendererFor(field);
  return (
    <Renderer
      config={field}
      id={id}
      value={value}
      onChange={onChange}
      onBlur={() => {}}
      inputRef={() => {}}
      disabled={false}
      readonly={false}
      required={false}
      uploads={noUploads}
    />
  );
}

/**
 * Texto com rascunho local: digitar não aplica a cada tecla; a pausa aplica.
 * Valor que chega de fora (pílula removida, "Limpar filtros") troca o rascunho.
 */
function DraftTextFilter({
  field,
  id,
  value,
  onCommit,
}: {
  field: FieldConfig;
  id: string;
  value: unknown;
  onCommit: (value: unknown) => void;
}) {
  const external = typeof value === "string" ? value : "";
  const [draft, setDraft] = useState(external);
  const [synced, setSynced] = useState(external);
  // A pausa na digitação antes de o filtro valer (cada valor vira URL e query).
  const commitSoon = useDebouncedCallback(onCommit);

  // Ajuste durante a renderização (sem efeito): o valor de fora mudou e não
  // foi este campo que o aplicou.
  if (external !== synced) {
    setSynced(external);
    if (external !== draft) {
      commitSoon.cancel();
      setDraft(external);
    }
  }

  return (
    <FilterField
      field={field}
      id={id}
      value={draft}
      onChange={(next) => {
        const text = typeof next === "string" ? next : "";
        setDraft(text);
        commitSoon(text);
      }}
    />
  );
}
