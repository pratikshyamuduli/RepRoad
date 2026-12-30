"use client";
// Deletes the guest on the server first, then clears the phone. If the server cannot be
// reached we say so, and offer to clear only the phone.
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { clearDevice } from "@/lib/device";
import { Button } from "./button";
import { Sheet } from "./sheet";

export function DeleteEverything({ className }: { className: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"ask" | "working" | "failed">("ask");

  function clearPhone() {
    clearDevice();
    // A full reload also drops everything the app holds in memory.
    window.location.replace("/start");
  }

  async function deleteAll() {
    setState("working");
    const response = await fetch("/api/me", { method: "DELETE" }).catch(() => null);
    if (response?.ok) clearPhone();
    else setState("failed");
  }

  return (
    <>
      <button type="button" className={className} onClick={() => { setState("ask"); setOpen(true); }}>
        Delete everything
        <ChevronRight size={20} className="text-soft" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Delete everything?">
        <p className="mb-6 text-soft">
          {state === "failed"
            ? "We couldn't reach our server, so nothing has been deleted. Try again, or clear only this phone for now."
            : "This removes your profile and sessions from our server and clears this phone. It can't be undone. Moves you gave a crew stay on its road, without your name."}
        </p>
        <div className="flex flex-col gap-3">
          <Button onClick={deleteAll} disabled={state === "working"}>
            {state === "working" ? "Deleting" : state === "failed" ? "Try again" : "Delete everything"}
          </Button>
          {state === "failed" ? (
            <Button variant="secondary" onClick={clearPhone}>Clear only this phone</Button>
          ) : (
            <Button variant="secondary" onClick={() => setOpen(false)}>Keep my data</Button>
          )}
        </div>
      </Sheet>
    </>
  );
}
