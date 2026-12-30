"use client";
// Opened from an invite link. A name is all it asks for.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import useSWR from "swr";
import { AppIcon } from "@/components/app-icon";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Logo } from "@/components/logo";
import { Screen } from "@/components/screen";
import { saveNickname, useDevice } from "@/lib/device";
import { send } from "@/lib/use-crew";

export function JoinCrew({ code }: { code: string }) {
  const router = useRouter();
  const device = useDevice();
  const url = `/api/join/${encodeURIComponent(code)}`;
  const { data: crew, error: loadError } = useSWR<{ name: string; members: number }>(url, (u: string) => send(u, undefined, "GET"), {
    shouldRetryOnError: false,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nickname = String(new FormData(event.currentTarget).get("nickname")).trim();
    setBusy(true);
    setError("");
    try {
      await send(url, { nickname });
      saveNickname(nickname);
      router.replace("/crew");
    } catch (error) {
      setError((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <Screen title={crew ? `Join ${crew.name}` : "Join a crew"} top={<Logo size={32} />}>
      {loadError && (
        <>
          <p className="text-soft">{loadError.message}. Ask your friend to send it again, or have a look around.</p>
          <Link href="/" className="grid min-h-13 place-items-center rounded-[14px] bg-accent font-bold text-on-accent">Open the app</Link>
        </>
      )}
      {!crew && !loadError && <p className="text-soft">Opening your invite</p>}
      {crew && device && (
        <Card className="flex flex-col gap-4 p-6">
          <AppIcon name="crew" size={44} />
          <p className="text-soft">
            {crew.members === 0 ? "This crew is waiting for you." : crew.members === 1 ? "1 person is on this road." : `${crew.members} people are on this road.`} Every rep you do moves all of you forward.
          </p>
          <form onSubmit={join} className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-bold">
              Your name
              <input name="nickname" required maxLength={20} defaultValue={device.profile?.nickname ?? ""} autoComplete="given-name" className="field" />
            </label>
            <p className="text-sm text-soft">Your crew sees your name and your finished sessions. No email, no password.</p>
            {error && <p role="alert" className="font-semibold">{error}</p>}
            <Button type="submit" disabled={busy}>{busy ? "Joining" : "Join the crew"}</Button>
          </form>
        </Card>
      )}
    </Screen>
  );
}
