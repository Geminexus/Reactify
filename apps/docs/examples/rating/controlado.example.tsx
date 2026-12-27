import { Button, Rating } from "@geminexus/reactify";
import { useState } from "react";

export default function ControlledRating() {
  const [score, setScore] = useState(3);
  return (
    <div className="flex flex-col items-start gap-3">
      {/* #region controlado */}
      {/* Clicar de novo na estrela da nota limpa: o `onValueChange` recebe 0. */}
      <Rating label="Nota do atendimento" value={score} onValueChange={setScore} />
      {/* #endregion */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-ui text-muted-foreground tabular-nums">
          {score === 0 ? "Sem nota" : `Nota: ${score} de 5`}
        </span>
        <Button variant="text" size="sm" onClick={() => setScore(0)}>
          Limpar
        </Button>
      </div>
    </div>
  );
}
