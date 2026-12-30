// Today's plan and check-in for any screen that needs them. Null while loading, or before onboarding.
import { EMPTY_DAY, useDevice } from "./device";
import { dateKey, planForToday } from "./today";
import { useShowUps } from "./use-guest";

export function useToday() {
  const device = useDevice();
  const showUps = useShowUps();
  if (!device?.profile) return null;

  const date = dateKey();
  const day = { ...EMPTY_DAY, ...device.days[date] };
  const plan = planForToday(device, device.profile, day, date, showUps);
  return { device, profile: device.profile, date, day, plan };
}
