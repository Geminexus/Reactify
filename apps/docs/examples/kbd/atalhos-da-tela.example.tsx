import { Button, DescriptionList, Dialog, Kbd, useShortcut } from "@geminexus/reactify";
import { KeyboardIcon } from "lucide-react";
import { useState } from "react";

import { shortcuts } from "./atalhos";

export default function ShortcutsHelp() {
  const [open, setOpen] = useState(false);
  // O atalho que mostra os atalhos; o botão ao lado faz o mesmo para quem não o conhece.
  useShortcut("shift+?", () => setOpen(true));
  return (
    <div className="flex flex-wrap items-center gap-3 p-6">
      <Button prependIcon={<KeyboardIcon aria-hidden />} onClick={() => setOpen(true)}>
        Atalhos do teclado
      </Button>
      <span className="flex items-center gap-2 text-meta text-muted-foreground">
        ou pressione <Kbd keys="shift+?" size="sm" />
      </span>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Atalhos do teclado"
        description="Valem na tela de pedidos, fora dos campos de texto."
        size="sm"
      >
        {/* A lista sai dos mesmos dados que ligam os atalhos. */}
        <DescriptionList
          items={shortcuts.map((shortcut) => ({
            label: shortcut.action,
            value: <Kbd keys={shortcut.keys} />,
          }))}
        />
      </Dialog>
    </div>
  );
}
