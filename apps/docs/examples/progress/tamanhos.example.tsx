import { Progress } from "@geminexus/reactify";

export default function Sizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-wrap items-center gap-6">
        <Progress type="circular" size="sm" label="Pequeno" value={40} hideLabel />
        <Progress type="circular" size="md" label="Médio" value={40} showValue hideLabel />
        <Progress type="circular" size="lg" label="Grande" value={40} showValue hideLabel />
      </div>
      <div className="flex flex-col gap-4">
        <Progress size="sm" label="Trilho de 4px (sm)" value={40} />
        <Progress size="md" label="Trilho de 6px (md)" value={40} />
        <Progress size="lg" label="Trilho de 10px (lg)" value={40} />
      </div>
    </div>
  );
}
