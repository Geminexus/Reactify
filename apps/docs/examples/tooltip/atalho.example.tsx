import { Button, Tooltip } from "@geminexus/reactify";
import { Kbd, KbdGroup } from "@geminexus/reactify/primitives";
import { SaveIcon } from "lucide-react";

export default function ShortcutHint() {
  return (
    <Tooltip
      // `content` aceita qualquer nó: o rótulo e o atalho da ação.
      content={
        <>
          Salvar rascunho
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>S</Kbd>
          </KbdGroup>
        </>
      }
    >
      <Button variant="outlined" color="neutral" prependIcon={<SaveIcon aria-hidden />}>
        Salvar
      </Button>
    </Tooltip>
  );
}
