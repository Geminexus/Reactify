import { Kbd } from "@geminexus/reactify";

import { shortcuts } from "./atalhos";

export default function OrderShortcuts() {
  return (
    <ul className="flex w-full max-w-sm flex-col divide-y divide-border">
      {shortcuts.map((shortcut) => (
        <li key={shortcut.keys} className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-ui">{shortcut.action}</span>
          {/* O mesmo texto do `useShortcut`: ⌘ no Mac, Ctrl no resto. */}
          <Kbd keys={shortcut.keys} />
        </li>
      ))}
    </ul>
  );
}
