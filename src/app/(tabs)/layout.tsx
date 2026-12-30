import { BottomBar } from "@/components/bottom-bar";
import { GuestSync } from "@/components/guest-sync";
import { WaterReminder } from "@/components/water-reminder";

export default function TabsLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <BottomBar />
      <GuestSync />
      <WaterReminder />
    </>
  );
}
