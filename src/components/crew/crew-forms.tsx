"use client";
// Two small forms: make a crew, or open an invite with its 6-letter code.
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/button";
import { saveNickname, useDevice } from "@/lib/device";
import { send } from "@/lib/use-crew";

export function CreateCrewForm({ onMade }: { onMade: (id: string) => void }) {
  const savedName = useDevice()?.profile?.nickname ?? "";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nickname = String(form.get("nickname")).trim();
    setBusy(true);
    setError("");
    try {
      const { id } = await send("/api/crews", { name: form.get("name"), nickname });
      saveNickname(nickname);
      onMade(id);
    } catch (error) {
      setError((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm font-bold">
        Crew name
        <input name="name" required maxLength={30} autoComplete="off" placeholder="Sunday walkers" className="field" />
      </label>
      <label className="flex flex-col gap-2 text-sm font-bold">
        Your name in the crew
        <input name="nickname" required maxLength={20} defaultValue={savedName} autoComplete="given-name" className="field" />
      </label>
      <p className="text-sm text-soft">Your crew sees your name and your finished sessions. Nothing about your body or your answers.</p>
      {error && <p role="alert" className="font-semibold">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? "Making your crew" : "Make the crew"}</Button>
    </form>
  );
}

export function CodeForm() {
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code")).trim().toUpperCase();
    router.push(`/join/${encodeURIComponent(code)}`);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2 text-sm font-bold">
        6-letter code
        <input name="code" required pattern="\s*[A-Za-z]{6}\s*" title="Six letters" autoComplete="off" autoCapitalize="characters" className="field uppercase" />
      </label>
      <Button type="submit">Find the crew</Button>
    </form>
  );
}
