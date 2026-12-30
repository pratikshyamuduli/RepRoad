// Loads the guest profile. The first call is also what creates it, without a login.
import useSWR from "swr";
import { useDevice } from "./device";

export type GuestProfile = {
  nickname: string | null;
  avatarColour: string | null;
  level: string | null;
  showUps: number;
};

async function load(url: string): Promise<GuestProfile> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load the guest");
  return response.json();
}

export function useGuest() {
  return useSWR("/api/me", load);
}

/** Total sessions, right away and offline: the server's count plus what is still waiting here. */
export function useShowUps() {
  const device = useDevice();
  const { data: guest } = useGuest();
  return Math.max(device?.showUps ?? 0, (guest?.showUps ?? 0) + (device?.pending.length ?? 0));
}
