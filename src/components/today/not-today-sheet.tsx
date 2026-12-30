"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/button";
import { Sheet } from "@/components/sheet";
import { updateDay } from "@/lib/device";

type NotTodaySheetProps = { open: boolean; onClose: () => void; date: string };

export function NotTodaySheet({ open, onClose, date }: NotTodaySheetProps) {
  const router = useRouter();

  return (
    <Sheet open={open} onClose={onClose} title="That's okay">
      <p className="mb-6 text-soft">Two minutes is a real session. A rest day is a good choice too.</p>
      <div className="flex flex-col gap-3">
        <Button
          onClick={() => {
            updateDay(date, { choice: "short" });
            router.push("/session");
          }}
        >
          Do 2 minutes
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            updateDay(date, { choice: "rest" });
            onClose();
          }}
        >
          Take a rest day
        </Button>
      </div>
    </Sheet>
  );
}
