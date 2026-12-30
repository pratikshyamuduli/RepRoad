"use client";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AppIcon } from "@/components/app-icon";
import { DeleteEverything } from "@/components/delete-everything";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";
import { Sheet } from "@/components/sheet";
import { ThemePicker } from "@/components/theme-switch";
import { useShowUps } from "@/lib/use-guest";

const ROW = "flex min-h-13 items-center justify-between text-left font-bold";

export default function YouPage() {
  const showUps = useShowUps();
  const [storeOpen, setStoreOpen] = useState(false);

  return (
    <Screen title="You">
      <Card className="flex items-center gap-5 p-6">
        <AppIcon name="consistency" size={44} />
        <div>
          <p className="text-4xl font-extrabold">{showUps}</p>
          <p className="text-soft">
            {showUps === 1 ? "time you've shown up" : "times you've shown up"}
          </p>
        </div>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="font-bold">Theme</h2>
        <ThemePicker />
      </section>

      <div className="flex flex-col">
        <Link href="/start" className={ROW}>
          My answers
          <ChevronRight size={20} className="text-soft" />
        </Link>
        <button type="button" onClick={() => setStoreOpen(true)} className={ROW}>
          What we store
          <ChevronRight size={20} className="text-soft" />
        </button>
        <DeleteEverything className={ROW} />
      </div>

      <Sheet open={storeOpen} onClose={() => setStoreOpen(false)} title="What we store">
        <div className="flex flex-col gap-4 text-soft">
          <p>
            <strong className="text-text">On our server:</strong> your nickname, colour, level and
            finished sessions, your crews and cheers, and how many coach messages you sent today. It is a guest
            profile without an email. That is why you don&apos;t need to log in.
          </p>
          <p>
            <strong className="text-text">Shown to your crew:</strong> your nickname, colour and the
            sessions you finish while you are in it.
          </p>
          <p>
            <strong className="text-text">Sent to Google Gemini:</strong> only what you write to the
            coach. The chat itself is kept on this phone.
          </p>
          <p>
            <strong className="text-text">Only on this phone:</strong> age, height, weight, what to
            go easy on, cycle details, check-ins, water, your session settings and your theme. We
            never send these to our server or to any AI.
          </p>
          <p>A cookie tells us which guest you are.</p>
        </div>
      </Sheet>
    </Screen>
  );
}
