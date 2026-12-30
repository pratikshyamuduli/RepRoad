"use client";
import { useRouter } from "next/navigation";
import { AppIcon } from "@/components/app-icon";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { useDevice } from "@/lib/device";
import { COMEBACK_TIMES, SHOW_UP_MOVES } from "@/lib/rules";
import { useShowUps } from "@/lib/use-guest";

export function EndScreen({ didSomething }: { didSomething: boolean }) {
  const router = useRouter();
  const last = useDevice()?.lastSession;
  const showUps = useShowUps();
  const toToday = <Button onClick={() => router.replace("/")}>Back to Today</Button>;

  if (!didSomething) {
    return (
      <Layout title="Another time, then" button={toToday}>
        <p className="text-soft">Opening the app was a start. Two minutes is always enough.</p>
      </Layout>
    );
  }
  if (!last) return null; // saved a moment after this first shows

  return (
    <Layout title={last.comeback ? "Welcome back" : "You did it"} button={toToday}>
      <div>
        <p className="text-7xl leading-none font-extrabold tabular-nums">{last.moves}</p>
        <p className="mt-2 font-semibold text-soft">moves earned</p>
      </div>
      <Card className="flex flex-col gap-3 text-left">
        <Line label="From your moves" value={last.effort} />
        <Line label="For showing up" value={SHOW_UP_MOVES} />
        {last.comeback && <Line label="Welcome back bonus" value={`× ${COMEBACK_TIMES}`} />}
      </Card>
      <p className="text-lg font-bold">
        You&apos;ve shown up {showUps === 1 ? "once" : `${showUps} times`}
      </p>
      {!last.saved && <p className="text-sm text-soft">Saved on this phone. We&apos;ll send it when we can reach the server.</p>}
    </Layout>
  );
}

function Layout({ title, button, children }: { title: string; button: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="screen-in flex h-full flex-col px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-7 overflow-y-auto text-center">
        <div className="flex flex-col items-center gap-4">
          <AppIcon name="comeback" size={64} />
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        </div>
        {children}
      </div>
      {button}
    </main>
  );
}

function Line({ label, value }: { label: string; value: number | string }) {
  return (
    <p className="flex justify-between">
      <span className="text-soft">{label}</span>
      <span className="font-extrabold">{value}</span>
    </p>
  );
}
