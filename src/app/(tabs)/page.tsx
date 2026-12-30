import { AppIcon } from "@/components/app-icon";
import { Card } from "@/components/card";
import { Logo } from "@/components/logo";
import { Screen } from "@/components/screen";
import { ThemeIcon } from "@/components/theme-switch";
import { BRAND } from "@/lib/brand";

export default function TodayPage() {
  return (
    <Screen
      title="Today"
      top={
        <div className="flex h-11 items-center justify-between">
          <Logo size={32} />
          <ThemeIcon />
        </div>
      }
    >
      <Card className="flex flex-col gap-4 p-6">
        <AppIcon name="strength" size={44} />
        <h2 className="text-2xl leading-tight font-extrabold">10 minutes is enough</h2>
        <p className="text-soft">{BRAND.tagline}</p>
      </Card>
    </Screen>
  );
}
