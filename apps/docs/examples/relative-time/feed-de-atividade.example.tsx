import { Avatar, Card, RelativeTime, Skeleton } from "@geminexus/reactify";

import { day, useOpenedAt } from "./abertura";
import { activities } from "./atividades";

export default function ActivityFeed() {
  const openedAt = useOpenedAt();
  return (
    <Card title="Atividade da loja" subtitle="Últimos 60 dias" className="w-full max-w-md">
      {openedAt === undefined ? (
        <Skeleton preset="list" rows={activities.length} avatar />
      ) : (
        <ol className="flex flex-col gap-4">
          {activities.map((activity) => (
            <li key={activity.id} className="flex items-start gap-3">
              {/* O nome está no texto ao lado: `alt=""` tira o avatar do leitor de tela. */}
              <Avatar name={activity.author} size="sm" alt="" />
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-ui font-normal break-words">
                  <span className="font-medium text-foreground">{activity.author}</span>{" "}
                  {activity.action} <span className="font-medium">{activity.target}</span>
                </p>
                {/* Depois de 30 dias, a data diz mais do que "há 1 mês". */}
                <RelativeTime
                  value={openedAt - activity.age}
                  absoluteAfter={30 * day}
                  format="date"
                  className="self-start text-meta text-muted-foreground"
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
