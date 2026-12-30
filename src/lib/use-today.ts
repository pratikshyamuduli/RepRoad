// Today's plan and check-in for any screen that needs them. Null while loading, or before onboarding.
import { EMPTY_DAY, useDevice } from "./device";
import { dateKey, planForToday } from "./today";
import { useGuest } from "./use-guest";

export function useToday() {
  const device = useDevice();
  // Show-ups come from the server. Without it, the plan simply starts at zero.
  const { data: guest } = useGuest();
  if (!device?.profile) return null;

  const date = dateKey();
  const day = { ...EMPTY_DAY, ...device.days[date] };
  const plan = planForToday(device, device.profile, day, date, guest?.showUps ?? 0);
  return { device, profile: device.profile, date, day, plan };
}
