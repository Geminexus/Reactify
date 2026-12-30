# Validação

O schema Zod diz o que vale, as regras do kit cobrem documento, telefone e CEP, validateOn diz quando, e o erro do servidor volta ao campo certo.

O formulário valida por um schema Zod. As mensagens saem do kit, no idioma do `KitProvider`: o schema diz a regra, não o texto.

## O schema

```tsx
const customerSchema = z.object({
  name: z.string().min(3),
  cnpj: rules.cnpj(),
  phone: rules.phone({ required: false }),
  cep: rules.cep(),
  email: z.email(),
});
```

`rules.cpf()`, `rules.cnpj()`, `rules.phone()` e `rules.cep()` (de `helpers`) conferem o formato e os dígitos verificadores. Elas aceitam a forma crua (`"11222333000181"`) e a mascarada completa (`"11.222.333/0001-81"`); o CNPJ aceita letras nas 12 primeiras posições.

- **Obrigatório por padrão:** o vazio mostra só "Preencha este campo.".
- **`required: false`:** a regra aceita o vazio (`""` e `undefined`).
- **`message`:** a mensagem própria vence a do kit.

O obrigatório que depende de outro campo (o CNPJ só para empresa) não precisa de `superRefine`: deixe o campo `.optional()` no schema e ponha `required: (values) => values.kind === "company"` na config dele. Devolver um texto dá a mensagem do erro; veja em [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md).

Para e-mail, use `z.email()`; o mapa de erros do kit traduz a falha, como as de `min`, `max` e tipo. A máscara do campo (`mask: "cnpj"`) usa o mesmo preset da regra e entrega o valor sem a máscara (com `preserveMask`, mascarado).

## Quando validar

`validateOn` decide o momento (padrão `"submit"`): `"submit"` valida no envio e, depois dele, a cada mudança; `"blur"`, ao sair do campo; `"change"`, a cada mudança. Campo com erro sempre revalida quando o valor muda. O padrão do app vai no `KitDefaults` (`FormBuilder: { validateOn: "blur" }`).

### Cadastro de cliente

```tsx title="cadastro.tsx"
import {
  ButtonToggle,
  FormBuilder,
  FormSubmitError,
  rules,
  unmask,
  toast,
  type ValidateOn,
} from "@geminexus/reactify";
import { useState } from "react";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(3),
  cnpj: rules.cnpj(),
  phone: rules.phone({ required: false }),
  cep: rules.cep(),
  email: z.email(),
});

// O CNPJ que o servidor do exemplo já tem cadastrado.
const takenCnpj = "11222333000181";

async function saveCustomer(values: z.infer<typeof customerSchema>) {
  // No app, a resposta 409 da API vira este erro.
  if (unmask(values.cnpj, "cnpj") === takenCnpj) {
    throw new FormSubmitError({
      fieldErrors: { cnpj: "Já existe um cliente com este CNPJ." },
    });
  }
  toast.success(`${values.name} cadastrado`);
}

const modes = [
  { value: "submit", label: "No envio" },
  { value: "blur", label: "Ao sair" },
  { value: "change", label: "Ao digitar" },
];

function CustomerSignup() {
  const [validateOn, setValidateOn] = useState<ValidateOn>("submit");
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <ButtonToggle
        label="Quando validar"
        mandatory
        value={[validateOn]}
        onValueChange={([next]) => next && setValidateOn(next as ValidateOn)}
        items={modes}
      />
      <FormBuilder
        // Remonta ao trocar o modo, para começar sem erros.
        key={validateOn}
        schema={customerSchema}
        validateOn={validateOn}
        defaultValues={{ name: "", cnpj: "11.222.333/0001-81", phone: "", cep: "", email: "" }}
        submitLabel="Cadastrar cliente"
        onSubmit={saveCustomer}
        sections={[
          {
            title: "Novo cliente",
            fields: [
              { type: "text", name: "name", label: "Razão social", colSpan: 12 },
              { type: "text", name: "cnpj", label: "CNPJ", mask: "cnpj", colSpan: 6 },
              { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 6 },
              { type: "text", name: "cep", label: "CEP", mask: "cep", colSpan: 6 },
              { type: "text", name: "email", label: "E-mail", colSpan: 6 },
            ],
          },
        ]}
      />
    </div>
  );
}
```

No envio com erro, o foco vai ao primeiro campo inválido, e cada campo anuncia o erro como descrição acessível. O CNPJ do exemplo já está cadastrado: preencha o resto e envie para ver o erro do servidor.

## Erro do servidor

O `onSubmit` lança `FormSubmitError` para mostrar a falha do envio. `fieldErrors` vai para o campo de mesmo `name`; o `formError`, e o que não tem campo visível, vai para o erro geral, no topo. O kit não conhece o formato de erro da sua API: o app converte o dele neste.

```tsx
async function saveCustomer(values: z.infer<typeof customerSchema>) {
  // No app, a resposta 409 da API vira este erro.
  if (unmask(values.cnpj, "cnpj") === takenCnpj) {
    throw new FormSubmitError({
      fieldErrors: { cnpj: "Já existe um cliente com este CNPJ." },
    });
  }
  toast.success(`${values.name} cadastrado`);
}
```

Outro erro lançado no `onSubmit` vai ao console em dev, e o topo mostra a mensagem do `onSubmitError` (ou a do kit). Nunca a `message` crua do erro.

## Fora do formulário

Para validar sem `FormBuilder`, crie o mesmo mapa de erros com `createKitErrorMap(messages, locale)` e passe-o ao `safeParse`. Em componente, `messages` e `locale` vêm do `useKit()`.

```tsx
// O mesmo mapa de erros do FormBuilder, nas mensagens e no locale do provider.
function useCnpjCheck() {
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  return (value: string) => {
    const result = rules.cnpj().safeParse(value, { error: errorMap });
    return result.success ? undefined : result.error.issues[0]?.message;
  };
}
```

### CNPJ do fornecedor

```tsx title="fora-do-formulario.tsx"
import { Button, TextField, createKitErrorMap, rules, useKit } from "@geminexus/reactify";
import { useMemo, useState } from "react";

// O mesmo mapa de erros do FormBuilder, nas mensagens e no locale do provider.
function useCnpjCheck() {
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  return (value: string) => {
    const result = rules.cnpj().safeParse(value, { error: errorMap });
    return result.success ? undefined : result.error.issues[0]?.message;
  };
}

/** Conferir o CNPJ de um fornecedor antes de buscar os dados dele. */
function SupplierLookup() {
  const check = useCnpjCheck();
  // Começa com um dígito verificador errado, para o quadro já mostrar o erro.
  const [value, setValue] = useState<string | undefined>("11.222.333/0001-82");
  const [error, setError] = useState(() => check("11.222.333/0001-82"));
  const [found, setFound] = useState(false);
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const message = check(value ?? "");
        setError(message);
        setFound(message === undefined);
      }}
    >
      <TextField
        label="CNPJ do fornecedor"
        mask="cnpj"
        value={value}
        onChange={(next) => {
          setValue(next);
          setFound(false);
        }}
        error={error}
      />
      <Button type="submit" className="self-start">
        Buscar fornecedor
      </Button>
      <p role="status" className="m-0 text-body text-muted-foreground">
        {found ? "CNPJ válido: buscando os dados do fornecedor." : ""}
      </p>
    </form>
  );
}
```

Campos sem o FormBuilder

Os campos convencionais (`TextField`, `SelectField`…) recebem `error` e `required` por prop: a validação fica com o app, com o mesmo `createKitErrorMap` ou com o `react-hook-form` e o `zodResolver`. O que muda entre os dois jeitos está em [Schema ou convencional](https://geminexus.github.io/Reactify/comecar/schema-ou-convencional.md).
