"use client";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { AppIcon } from "@/components/app-icon";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";
import { Sheet } from "@/components/sheet";
import { ThemePicker } from "@/components/theme-switch";
import { useGuest } from "@/lib/use-guest";

export default function YouPage() {
  const { data: guest, error } = useGuest();
  const [storeOpen, setStoreOpen] = useState(false);

  return (
    <Screen title="You">
      <Card className="flex items-center gap-5 p-6">
        <AppIcon name="consistency" size={44} />
        <div>
          <p className="text-4xl font-extrabold">{guest?.showUps ?? "–"}</p>
          <p className="text-soft">
            {error ? "We can't load this right now" : "times you've shown up"}
          </p>
        </div>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="font-bold">Theme</h2>
        <ThemePicker />
      </section>

      <button
        type="button"
        onClick={() => setStoreOpen(true)}
        className="flex min-h-13 items-center justify-between text-left font-bold"
      >
        What we store
        <ChevronRight size={20} className="text-soft" />
      </button>

      <Sheet open={storeOpen} onClose={() => setStoreOpen(false)} title="What we store">
        <div className="flex flex-col gap-4 text-soft">
          <p>
            <strong className="text-text">On our server:</strong> a guest profile with no name or
            email. It was made when you opened the app, so you don&apos;t need to log in.
          </p>
          <p>
            <strong className="text-text">On this phone:</strong> your theme choice, and a cookie
            that tells us which guest you are.
          </p>
        </div>
      </Sheet>
    </Screen>
  );
}
