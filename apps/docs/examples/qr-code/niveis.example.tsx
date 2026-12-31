import { QrCode, Text } from "@geminexus/reactify";

const levels = [
  { level: "L", recovers: "7%" },
  { level: "M", recovers: "15%" },
  { level: "Q", recovers: "25%" },
  { level: "H", recovers: "30%" },
] as const;

export default function Niveis() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-4">
      {levels.map(({ level, recovers }) => (
        <figure key={level} className="m-0 flex flex-col items-center gap-1.5">
          <QrCode
            value="https://loja.example.com/produtos/cafe-em-graos-1kg"
            level={level}
            size={132}
            label={`Código QR do produto, nível ${level}`}
          />
          <figcaption className="text-center">
            <Text as="span" size="ui">
              {level}
            </Text>{" "}
            <Text as="span" size="meta" color="muted">
              recupera {recovers}
            </Text>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
