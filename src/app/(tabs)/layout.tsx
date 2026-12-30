import { BottomBar } from "@/components/bottom-bar";
import { GuestStarter } from "@/components/guest-starter";

export default function TabsLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {children}
      <BottomBar />
      <GuestStarter />
    </>
  );
}
