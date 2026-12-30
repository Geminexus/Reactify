var e={id:`FieldBase`,name:`FieldBase`,kind:`interface`,internal:!0,description:"`P`: as partes próprias do tipo do campo, além das da moldura (`FieldPart`).\n`S`: as subpeças do `slotProps`.",definition:`interface FieldBase<V extends FieldValues, P extends string = never, S = FieldSlotProps> {
  name: Path<V>;
  /** Classes da célula do campo na grade do \`FormBuilder\`. */
  className?: string;
  /**
   * Classes por parte: as da moldura (\`fieldParts\`, chave \`Field\` nos padrões)
   * e as próprias do tipo (\`selectFieldParts\` e afins, com a chave do campo).
   * Somam às do kit e às dos padrões; no conflito, vence a da config.
   */
  classNames?: ClassNames<FieldPart | P>;
  /**
   * Props das subpeças do kit que o campo desenha (\`FieldSlotProps\`; no
   * \`autocomplete\`, \`AutocompleteFieldSlotProps\`). Somam às do kit; no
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
   * Onde fica o rótulo: \`top\` (padrão) acima do controle; \`hidden\` só para o
   * leitor de tela (a busca em pílula, o campo de uma barra), e o controle
   * segue com o nome; \`inline\` ao lado do controle, na mesma linha (barra de
   * filtros). A ajuda e o erro seguem embaixo. Por breakpoint
   * (\`{ base: "hidden", md: "inline" }\`), resolvido por CSS no escopo em vigor
   * (tela ou contêiner); o \`data-label-placement\` leva o valor do \`base\`.
   * Padrão do app pela chave \`Field\` do \`KitDefaults\`.
   *
   * @example <SearchField label="Buscar músicas" labelPlacement="hidden" />
   */
  labelPlacement?: Responsive<FieldLabelPlacement>;
  placeholder?: string;
  /** Largura na grade (ver \`ColSpan\`): \`6\`, ou por breakpoint, \`{ base: 12, sm: 6, lg: 4 }\`. */
  colSpan?: ColSpan | Responsive<ColSpan>;
  /**
   * Função pura dos valores: \`false\` esconde o campo e o tira da validação.
   * Não é linguagem de regras: nada de efeito entre campos.
   */
  show?: (values: V) => boolean;
  /**
   * Obrigatório por condição, sem \`superRefine\` no schema: uma função pura
   * dos valores, como o \`show\` (\`(values) => values.tipo === "pj"\`). Quando
   * devolve \`true\` (ou a mensagem do erro, em texto), o campo ganha o
   * \`aria-required\` e a marca do rótulo (onde o \`requiredMark\` está ligado),
   * e o envio reprova se ele estiver vazio (sem valor, texto vazio ou lista
   * vazia) com a mensagem dada ou a do kit ("Preencha
   * este campo."). No schema, o campo fica \`.optional()\`: o obrigatório fixo
   * continua vindo do schema, e as outras regras dele seguem valendo.
   *
   * Aceita também \`true\` ou um texto fixos, para o form do app
   * (\`FormSections\`), que não tem schema: lá liga só a marca e o
   * \`aria-required\`; a validação é a do app. Não vale em campo de seção
   * repetível.
   *
   * @example
   * { name: "cnpj", type: "text", label: "CNPJ", required: (v) => v.tipo === "pj" && "Informe o CNPJ da empresa" }
   */
  required?: boolean | string | ((values: V) => boolean | string);
  /**
   * Desabilitado: o controle esmaece e não recebe foco nem edição. Aceita uma
   * função pura dos valores, como o \`show\` (\`(values) => values.tipo === "pf"\`).
   * O valor continua no formulário e vai no envio; só esconder (\`show\`) o tira.
   * O \`disabled\` do \`FormBuilder\` vale para todos os campos.
   *
   * A validação do schema continua valendo para o campo desabilitado: um
   * campo obrigatório que fica desabilitado e vazio bloqueia o envio com um
   * erro que a pessoa não consegue corrigir. Torne-o opcional no schema
   * (\`.optional()\` ou \`superRefine\`) para o caso em que ele fica desabilitado;
   * em desenvolvimento, o kit avisa no console quando isso acontece.
   */
  disabled?: boolean | ((values: V) => boolean);
  /**
   * Só leitura: não editável e não esmaecido (diferente de desabilitado). O
   * controle segue focável e o valor pode ser selecionado; nos campos com
   * moldura, o fio troca o cheio pelo tracejado e o botão de limpar some. O
   * \`readonly\` do \`FormBuilder\` vale para todos os campos.
   */
  readonly?: boolean;
  /**
   * Controle próprio no lugar do controle do \`type\`. O valor continua passando
   * pelo formulário (validação, estado de alterado, \`show\`); o \`type\` segue
   * dizendo que valor é esse. Ver \`CustomFieldProps\`.
   */
  component?: ComponentType<CustomFieldProps>;
  /**
   * Só com \`component\`: o próprio componente desenha rótulo, ajuda e erros.
   * Sem ele, o \`FormBuilder\` desenha os três em volta do componente, com o
   * rótulo ligado ao \`id\`.
   */
  customErrorHandling?: boolean;
}`,types:[`ClassNames`,`ColSpan-components-form-field-types`,`CustomFieldProps`,`FieldLabelPlacement`,`FieldPart`,`FieldSlotProps`,`Responsive`,`SlotProps`],usedIn:[],usedByTypes:[`FieldConfig`],lines:[[{text:`interface`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldBase`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`V`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldValues`,light:`#702C00`,dark:`#FFA657`},{text:`, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`P`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`extends`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`=`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`never`,light:`#023B95`,dark:`#79C0FF`},{text:`, `,light:`#0E1116`,dark:`#E6EDF3`},{text:`S`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`=`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`FieldSlotProps`,light:`#702C00`,dark:`#FFA657`,ref:`FieldSlotProps`},{text:`> {`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`name`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Path`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`V`,light:`#702C00`,dark:`#FFA657`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Classes da célula do campo na grade do `FormBuilder`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`className`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões)",light:`#66707B`,dark:`#8B949E`}],[{text:"   * e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo).",light:`#66707B`,dark:`#8B949E`}],[{text:`   * Somam às do kit e às dos padrões; no conflito, vence a da config.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`classNames`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ClassNames`,light:`#702C00`,dark:`#FFA657`,ref:`ClassNames`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`FieldPart`,light:`#702C00`,dark:`#FFA657`,ref:`FieldPart`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`P`,light:`#702C00`,dark:`#FFA657`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no",light:`#66707B`,dark:`#8B949E`}],[{text:`   * conflito, vence a da config.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`},{text:` slotProps: { popover: { align: "start" } }`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`slotProps`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`SlotProps`,light:`#702C00`,dark:`#FFA657`,ref:`SlotProps`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`S`,light:`#702C00`,dark:`#FFA657`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Rótulo do campo; aceita componente (ícone, ênfase, link). Continua ligado`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * ao controle: o nome acessível é o texto que ele renderiza.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`label`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/** Texto de apoio sob o campo; entra na descrição acessível do controle. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`hint`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ReactNode`,light:`#702C00`,dark:`#FFA657`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o",light:`#66707B`,dark:`#8B949E`}],[{text:`   * leitor de tela (a busca em pílula, o campo de uma barra), e o controle`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * segue com o nome; `inline` ao lado do controle, na mesma linha (barra de",light:`#66707B`,dark:`#8B949E`}],[{text:`   * filtros). A ajuda e o erro seguem embaixo. Por breakpoint`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor',light:`#66707B`,dark:`#8B949E`}],[{text:"   * (tela ou contêiner); o `data-label-placement` leva o valor do `base`.",light:`#66707B`,dark:`#8B949E`}],[{text:"   * Padrão do app pela chave `Field` do `KitDefaults`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`},{text:` <SearchField label="Buscar músicas" labelPlacement="hidden" />`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`labelPlacement`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`FieldLabelPlacement`,light:`#702C00`,dark:`#FFA657`,ref:`FieldLabelPlacement`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`placeholder`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:"/** Largura na grade (ver `ColSpan`): `6`, ou por breakpoint, `{ base: 12, sm: 6, lg: 4 }`. */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`colSpan`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ColSpan`,light:`#702C00`,dark:`#FFA657`,ref:`ColSpan-components-form-field-types`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`Responsive`,light:`#702C00`,dark:`#FFA657`,ref:`Responsive`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`ColSpan`,light:`#702C00`,dark:`#FFA657`,ref:`ColSpan-components-form-field-types`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Função pura dos valores: `false` esconde o campo e o tira da validação.",light:`#66707B`,dark:`#8B949E`}],[{text:`   * Não é linguagem de regras: nada de efeito entre campos.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`show`,light:`#622CBC`,dark:`#D2A8FF`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` (`,light:`#0E1116`,dark:`#E6EDF3`},{text:`values`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`V`,light:`#702C00`,dark:`#FFA657`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Obrigatório por condição, sem `superRefine` no schema: uma função pura",light:`#66707B`,dark:`#8B949E`}],[{text:'   * dos valores, como o `show` (`(values) => values.tipo === "pj"`). Quando',light:`#66707B`,dark:`#8B949E`}],[{text:"   * devolve `true` (ou a mensagem do erro, em texto), o campo ganha o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `aria-required` e a marca do rótulo (onde o `requiredMark` está ligado),",light:`#66707B`,dark:`#8B949E`}],[{text:`   * e o envio reprova se ele estiver vazio (sem valor, texto vazio ou lista`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * vazia) com a mensagem dada ou a do kit ("Preencha`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * este campo."). No schema, o campo fica `.optional()`: o obrigatório fixo',light:`#66707B`,dark:`#8B949E`}],[{text:`   * continua vindo do schema, e as outras regras dele seguem valendo.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Aceita também `true` ou um texto fixos, para o form do app",light:`#66707B`,dark:`#8B949E`}],[{text:"   * (`FormSections`), que não tem schema: lá liga só a marca e o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * `aria-required`; a validação é a do app. Não vale em campo de seção",light:`#66707B`,dark:`#8B949E`}],[{text:`   * repetível.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * `,light:`#66707B`,dark:`#8B949E`},{text:`@example`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`   * { name: "cnpj", type: "text", label: "CNPJ", required: (v) => v.tipo === "pj" && "Informe o CNPJ da empresa" }`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`required`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` ((`,light:`#0E1116`,dark:`#E6EDF3`},{text:`values`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`V`,light:`#702C00`,dark:`#FFA657`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`string`,light:`#023B95`,dark:`#79C0FF`},{text:`);`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Desabilitado: o controle esmaece e não recebe foco nem edição. Aceita uma`,light:`#66707B`,dark:`#8B949E`}],[{text:'   * função pura dos valores, como o `show` (`(values) => values.tipo === "pf"`).',light:`#66707B`,dark:`#8B949E`}],[{text:"   * O valor continua no formulário e vai no envio; só esconder (`show`) o tira.",light:`#66707B`,dark:`#8B949E`}],[{text:"   * O `disabled` do `FormBuilder` vale para todos os campos.",light:`#66707B`,dark:`#8B949E`}],[{text:`   *`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * A validação do schema continua valendo para o campo desabilitado: um`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * campo obrigatório que fica desabilitado e vazio bloqueia o envio com um`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * erro que a pessoa não consegue corrigir. Torne-o opcional no schema`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * (`.optional()` ou `superRefine`) para o caso em que ele fica desabilitado;",light:`#66707B`,dark:`#8B949E`}],[{text:`   * em desenvolvimento, o kit avisa no console quando isso acontece.`,light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`disabled`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:` `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` ((`,light:`#0E1116`,dark:`#E6EDF3`},{text:`values`,light:`#702C00`,dark:`#FFA657`},{text:`:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`V`,light:`#702C00`,dark:`#FFA657`},{text:`) `,light:`#0E1116`,dark:`#E6EDF3`},{text:`=>`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`);`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * Só leitura: não editável e não esmaecido (diferente de desabilitado). O`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * controle segue focável e o valor pode ser selecionado; nos campos com`,light:`#66707B`,dark:`#8B949E`}],[{text:`   * moldura, o fio troca o cheio pelo tracejado e o botão de limpar some. O`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * `readonly` do `FormBuilder` vale para todos os campos.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`readonly`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Controle próprio no lugar do controle do `type`. O valor continua passando",light:`#66707B`,dark:`#8B949E`}],[{text:"   * pelo formulário (validação, estado de alterado, `show`); o `type` segue",light:`#66707B`,dark:`#8B949E`}],[{text:"   * dizendo que valor é esse. Ver `CustomFieldProps`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`component`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ComponentType`,light:`#702C00`,dark:`#FFA657`},{text:`<`,light:`#0E1116`,dark:`#E6EDF3`},{text:`CustomFieldProps`,light:`#702C00`,dark:`#FFA657`,ref:`CustomFieldProps`},{text:`>;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`  `},{text:`/**`,light:`#66707B`,dark:`#8B949E`}],[{text:"   * Só com `component`: o próprio componente desenha rótulo, ajuda e erros.",light:`#66707B`,dark:`#8B949E`}],[{text:"   * Sem ele, o `FormBuilder` desenha os três em volta do componente, com o",light:`#66707B`,dark:`#8B949E`}],[{text:"   * rótulo ligado ao `id`.",light:`#66707B`,dark:`#8B949E`}],[{text:`   */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`customErrorHandling`,light:`#702C00`,dark:`#FFA657`},{text:`?:`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`boolean`,light:`#023B95`,dark:`#79C0FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}],[{text:`}`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};