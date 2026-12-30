# FieldBase

`P`: as partes próprias do tipo do campo, além das da moldura (`FieldPart`).
`S`: as subpeças do `slotProps`.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface FieldBase<V extends FieldValues, P extends string = never, S = FieldSlotProps> {
  name: Path<V>;
  /** Classes da célula do campo na grade do `FormBuilder`. */
  className?: string;
  /**
   * Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões)
   * e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo).
   * Somam às do kit e às dos padrões; no conflito, vence a da config.
   */
  classNames?: ClassNames<FieldPart | P>;
  /**
   * Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no
   * `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no
   * conflito, vence a da config.
   *
   * @example slotProps: { popover: { align: "start" } }
   */
  slotProps?: SlotProps<S>;
  /**
   * Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado
   * ao controle: o nome acessível é o texto que ele renderiza.
   */
  label: ReactNode;
  /** Texto de apoio sob o campo; entra na descrição acessível do controle. */
  hint?: ReactNode;
  /**
   * Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o
   * leitor de tela (a busca em pílula, o campo de uma barra), e o controle
   * segue com o nome; `inline` ao lado do controle, na mesma linha (barra de
   * filtros). A ajuda e o erro seguem embaixo. Por breakpoint
   * (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor
   * (tela ou contêiner); o `data-label-placement` leva o valor do `base`.
   * Padrão do app pela chave `Field` do `KitDefaults`.
   *
   * @example <SearchField label="Buscar músicas" labelPlacement="hidden" />
   */
  labelPlacement?: Responsive<FieldLabelPlacement>;
  placeholder?: string;
  /** Largura na grade (ver `ColSpan`): `6`, ou por breakpoint, `{ base: 12, sm: 6, lg: 4 }`. */
  colSpan?: ColSpan | Responsive<ColSpan>;
  /**
   * Função pura dos valores: `false` esconde o campo e o tira da validação.
   * Não é linguagem de regras: nada de efeito entre campos.
   */
  show?: (values: V) => boolean;
  /**
   * Obrigatório por condição, sem `superRefine` no schema: uma função pura
   * dos valores, como o `show` (`(values) => values.tipo === "pj"`). Quando
   * devolve `true` (ou a mensagem do erro, em texto), o campo ganha o
   * `aria-required` e a marca do rótulo (onde o `requiredMark` está ligado),
   * e o envio reprova se ele estiver vazio (sem valor, texto vazio ou lista
   * vazia) com a mensagem dada ou a do kit ("Preencha
   * este campo."). No schema, o campo fica `.optional()`: o obrigatório fixo
   * continua vindo do schema, e as outras regras dele seguem valendo.
   *
   * Aceita também `true` ou um texto fixos, para o form do app
   * (`FormSections`), que não tem schema: lá liga só a marca e o
   * `aria-required`; a validação é a do app. Não vale em campo de seção
   * repetível.
   *
   * @example
   * { name: "cnpj", type: "text", label: "CNPJ", required: (v) => v.tipo === "pj" && "Informe o CNPJ da empresa" }
   */
  required?: boolean | string | ((values: V) => boolean | string);
  /**
   * Desabilitado: o controle esmaece e não recebe foco nem edição. Aceita uma
   * função pura dos valores, como o `show` (`(values) => values.tipo === "pf"`).
   * O valor continua no formulário e vai no envio; só esconder (`show`) o tira.
   * O `disabled` do `FormBuilder` vale para todos os campos.
   *
   * A validação do schema continua valendo para o campo desabilitado: um
   * campo obrigatório que fica desabilitado e vazio bloqueia o envio com um
   * erro que a pessoa não consegue corrigir. Torne-o opcional no schema
   * (`.optional()` ou `superRefine`) para o caso em que ele fica desabilitado;
   * em desenvolvimento, o kit avisa no console quando isso acontece.
   */
  disabled?: boolean | ((values: V) => boolean);
  /**
   * Só leitura: não editável e não esmaecido (diferente de desabilitado). O
   * controle segue focável e o valor pode ser selecionado; nos campos com
   * moldura, o fio troca o cheio pelo tracejado e o botão de limpar some. O
   * `readonly` do `FormBuilder` vale para todos os campos.
   */
  readonly?: boolean;
  /**
   * Controle próprio no lugar do controle do `type`. O valor continua passando
   * pelo formulário (validação, estado de alterado, `show`); o `type` segue
   * dizendo que valor é esse. Ver `CustomFieldProps`.
   */
  component?: ComponentType<CustomFieldProps>;
  /**
   * Só com `component`: o próprio componente desenha rótulo, ajuda e erros.
   * Sem ele, o `FormBuilder` desenha os três em volta do componente, com o
   * rótulo ligado ao `id`.
   */
  customErrorHandling?: boolean;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ColSpan-components-form-field-types](https://geminexus.github.io/Reactify/api/tipos/ColSpan-components-form-field-types.md), [CustomFieldProps](https://geminexus.github.io/Reactify/api/tipos/CustomFieldProps.md), [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldPart](https://geminexus.github.io/Reactify/api/tipos/FieldPart.md), [FieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/FieldSlotProps.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldBase.json](https://geminexus.github.io/Reactify/api/types/FieldBase.json).
