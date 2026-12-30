"use client";
// One crew: the road, who is in it, the invite and the feed.
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Sheet } from "@/components/sheet";
import { useToast } from "@/components/toast";
import { FIRST_ROAD } from "@/data/road";
import { BRAND } from "@/lib/brand";
import { send, useCrew } from "@/lib/use-crew";
import { Avatar } from "./avatar";
import { CrewRoad } from "./crew-road";
import { Feed } from "./feed";

export function CrewView({ id, onLeft }: { id: string; onLeft: () => void }) {
  const { data: crew, error } = useCrew(id);
  const toast = useToast();
  const [leaving, setLeaving] = useState(false);

  if (!crew) return <p className="text-soft">{error ? "We can't reach the crew right now. We'll keep trying." : "Opening the road"}</p>;

  const today = crew.members.filter((m) => m.today).length;
  const next = FIRST_ROAD.stops.find((stop) => stop.atMoves > crew.moves);

  async function invite(code: string) {
    const url = `${window.location.origin}/join/${code}`;
    if (navigator.share) {
      // Closing the share panel is not an error.
      await navigator.share({ title: BRAND.name, text: `Join ${crew!.name} on ${BRAND.name}. You only need a name.`, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Invite link copied");
    } catch {
      toast(`Share the code ${code}`);
    }
  }

  async function leave() {
    try {
      await send(`/api/crews/${id}`, undefined, "DELETE");
      setLeaving(false);
      onLeft();
    } catch (error) {
      toast((error as Error).message);
    }
  }

  return (
    <>
      <Card className="flex flex-col gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h2 className="min-w-0 text-xl font-extrabold break-words">{crew.name}</h2>
            {crew.isDemo && <span className="rounded-full bg-crew/25 px-3 py-1 text-xs font-bold">Demo</span>}
          </div>
          <p className="text-sm text-soft">{FIRST_ROAD.name}</p>
        </div>
        <CrewRoad moves={crew.moves} />
        <div>
          <p className="text-4xl font-extrabold tabular-nums">{crew.moves.toLocaleString("en-IN")}</p>
          <p className="text-soft">
            {next ? `moves together, ${(next.atMoves - crew.moves).toLocaleString("en-IN")} to ${next.name}` : "moves together. You all reached Puri"}
          </p>
        </div>
      </Card>

      {crew.isDemo && <p className="text-soft">These three people are invented, to show how a crew works. Start your own crew to move a road.</p>}
      {crew.code && (
        <div className="flex flex-col gap-2">
          <Button onClick={() => invite(crew.code!)} className="flex items-center justify-center gap-2">
            <UserPlus size={20} /> Invite a friend
          </Button>
          <p className="text-center text-sm text-soft">
            or share the code <strong className="tracking-widest text-text">{crew.code}</strong>
          </p>
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-bold">
          Today: {today} of {crew.members.length} moved the crew
        </h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-3">
          {crew.members.map((m) => (
            <li key={m.id} className="flex items-center gap-2">
              <Avatar name={m.nickname} colour={m.colour} />
              <span className="text-sm">
                <span className="block font-bold">{m.nickname ?? "A friend"}</span>
                <span className="text-soft">{m.today ? "Showed up today" : "On the road"}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-bold">Crew feed</h2>
        <Feed crew={crew} />
      </section>

      {crew.isMember && (
        <button type="button" onClick={() => setLeaving(true)} className="mx-auto min-h-11 px-3 text-sm font-semibold text-soft underline underline-offset-4">
          Leave this crew
        </button>
      )}
      <Sheet open={leaving} onClose={() => setLeaving(false)} title={`Leave ${crew.name}?`}>
        <p className="mb-6 text-soft">The moves you gave stay on the road. You can come back with the invite link.</p>
        <div className="flex flex-col gap-3">
          <Button onClick={() => setLeaving(false)}>Stay</Button>
          <Button variant="secondary" onClick={leave}>Leave</Button>
        </div>
      </Sheet>
    </>
  );
}
