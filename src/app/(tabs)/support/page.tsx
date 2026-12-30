import { Phone } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";

const CALL = "flex min-h-13 w-full items-center justify-center gap-2 rounded-[14px] px-5 font-bold";

export default function SupportPage() {
  return (
    <Screen title="You don't have to handle this alone" top={<BackLink />}>
      <p className="text-lg text-soft">
        If you can, tell someone you trust how today feels. A friend, a parent, a teacher. A short message is enough.
      </p>
      <Card className="flex flex-col gap-3 p-6">
        <h2 className="text-xl font-extrabold">Talk to someone now</h2>
        <p className="text-soft">Tele-MANAS is a free mental health helpline in India. It is open day and night.</p>
        <a href="tel:14416" className={`${CALL} mt-2 bg-accent text-on-accent`}>
          <Phone size={18} /> Call 14416
        </a>
        <a href="tel:18008914416" className={`${CALL} border border-line bg-quiet`}>
          Call 1800-89-14416
        </a>
      </Card>
      <p className="text-soft">
        If you or someone else is in danger, call{" "}
        <a href="tel:112" className="inline-block py-2.5 font-bold text-text underline underline-offset-4">
          112
        </a>{" "}
        in India.
      </p>
    </Screen>
  );
}
