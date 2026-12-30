import { AppIcon } from "@/components/app-icon";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";

export default function PlayPage() {
  return (
    <Screen title="Play">
      <Card className="flex flex-col gap-4 p-6">
        <AppIcon name="challenge" size={44} />
        <h2 className="text-2xl leading-tight font-extrabold">Nobody loses here</h2>
        <p className="text-soft">When two people play, both move forward.</p>
      </Card>
    </Screen>
  );
}
