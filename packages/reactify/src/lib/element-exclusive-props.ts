/*
 * As props de um elemento fechadas (`never`) nas formas de uma peça que
 * desenham outro elemento. Numa união de props sem o discriminante presente
 * (sem `href`, sem `onClick`), o TypeScript aceita a prop que existe em
 * qualquer membro; a chave `never` explícita faz a prop do outro elemento não
 * compilar. Interno: o `Button` e o `Chip` usam.
 */

/**
 * Sem as props de `<a>`: a forma que não é link. O `rel` fica de fora: nos
 * tipos do React ele é atributo global (RDFa, `HTMLAttributes`), e fechá-lo
 * quebraria quem repassa as props nativas de qualquer elemento.
 */
export interface WithoutAnchorProps {
  target?: never;
  download?: never;
  hrefLang?: never;
  referrerPolicy?: never;
}

/** Sem as props de formulário de `<button>`: a forma que não é botão. */
export interface WithoutFormProps {
  type?: never;
  form?: never;
  formAction?: never;
}
