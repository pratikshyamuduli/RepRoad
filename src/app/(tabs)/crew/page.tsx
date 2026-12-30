import { AppIcon } from "@/components/app-icon";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";

export default function CrewPage() {
  return (
    <Screen title="Crew">
      <Card className="flex flex-col gap-4 p-6">
        <AppIcon name="crew" size={44} />
        <h2 className="text-2xl leading-tight font-extrabold">One road, shared</h2>
        <p className="text-soft">Every rep anyone does moves the whole crew along it. Nobody can fall behind.</p>
      </Card>
    </Screen>
  );
}
