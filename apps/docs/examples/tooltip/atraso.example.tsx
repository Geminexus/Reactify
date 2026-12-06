import { Button, Tooltip } from "@geminexus/reactify";

const delays = [0, 300, 800];

export default function TooltipDelay() {
  return (
    <div
      role="group"
      aria-label="Atrasos da dica"
      className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
    >
      {delays.map((delay) => (
        <Tooltip key={delay} content={`Abre depois de ${delay} ms`} delay={delay}>
          <Button variant="text" color="neutral" className="tabular-nums">
            {delay} ms
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
