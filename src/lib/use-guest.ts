// Loads the guest profile. The first call is also what creates it, without a login.
import useSWR from "swr";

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
