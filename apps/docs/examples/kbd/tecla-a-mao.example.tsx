import { Kbd } from "@geminexus/reactify";

export default function HandWrittenKeys() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 text-ui">
      <p>
        Pressione <Kbd>F2</Kbd> para renomear o produto e <Kbd>Esc</Kbd> para desistir da edição.
      </p>
      <p>
        Na tabela, <Kbd>Tab</Kbd> vai à próxima célula e <Kbd>Home</Kbd> volta à primeira coluna.
      </p>
    </div>
  );
}
