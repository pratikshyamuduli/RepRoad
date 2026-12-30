"use client";
import { useState } from "react";
import { AppIcon } from "@/components/app-icon";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CodeForm, CreateCrewForm } from "@/components/crew/crew-forms";
import { CrewView } from "@/components/crew/crew-view";
import { Pill } from "@/components/pill";
import { Screen } from "@/components/screen";
import { Sheet } from "@/components/sheet";
import { useCrews } from "@/lib/use-crew";

export default function CrewPage() {
  const { data, error, mutate } = useCrews();
  const [picked, setPicked] = useState<string>();
  const [form, setForm] = useState<"create" | "code" | null>(null);

  const mine = data?.crews ?? [];
  const demo = data?.demo;
  // The newest crew opens first. The demo opens only when someone picks it.
  const open = [...mine, ...(demo ? [demo] : [])].find((crew) => crew.id === picked) ?? mine[0];

  async function show(id?: string) {
    await mutate();
    setPicked(id);
    setForm(null);
  }

  return (
    <Screen title="Crew">
      {!data && <p className="text-soft">{error ? "We can't reach your crews right now. Your sessions still count on this phone." : "Finding your crews"}</p>}

      {(mine.length > 1 || (open && demo)) && (
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5">
          {[...mine, ...(demo ? [demo] : [])].map((crew) => (
            <Pill key={crew.id} selected={crew.id === open?.id} onClick={() => setPicked(crew.id)} className="shrink-0">
              {crew.name}
            </Pill>
          ))}
        </div>
      )}

      {data && !open && (
        <Card className="flex flex-col gap-4 p-6">
          <AppIcon name="crew" size={44} />
          <h2 className="text-2xl leading-tight font-extrabold">One road, shared</h2>
          <p className="text-soft">Every rep anyone does moves the whole crew along it. Nobody can fall behind.</p>
          <Button onClick={() => setForm("create")}>Start a crew</Button>
          <Button variant="secondary" onClick={() => setForm("code")}>I have a code</Button>
          {demo && (
            <button type="button" onClick={() => setPicked(demo.id)} className="min-h-11 text-sm font-semibold text-soft underline underline-offset-4">
              Look at the Demo crew
            </button>
          )}
        </Card>
      )}

      {open && <CrewView key={open.id} id={open.id} onLeft={() => show()} />}
      {open && (
        <div className="flex flex-col gap-3">
          <Button variant="secondary" onClick={() => setForm("create")}>Start {mine.length ? "another" : "your own"} crew</Button>
          <Button variant="secondary" onClick={() => setForm("code")}>I have a code</Button>
        </div>
      )}

      <Sheet open={form === "create"} onClose={() => setForm(null)} title="Start a crew">
        <CreateCrewForm onMade={show} />
      </Sheet>
      <Sheet open={form === "code"} onClose={() => setForm(null)} title="Join with a code">
        <CodeForm />
      </Sheet>
    </Screen>
  );
}
