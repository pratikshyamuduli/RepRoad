import { AppIcon } from "@/components/app-icon";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";

export default function CoachPage() {
  return (
    <Screen title="Coach">
      <Card className="flex flex-col gap-4 p-6">
        <AppIcon name="coach" size={44} />
        <h2 className="text-2xl leading-tight font-extrabold">Kind, short and practical</h2>
        <p className="text-soft">Little time, no gym and no equipment is a fine place to start.</p>
      </Card>
    </Screen>
  );
}
