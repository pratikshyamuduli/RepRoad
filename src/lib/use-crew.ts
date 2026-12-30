// Crew data for the screens. It checks for new moves every few seconds, so the road moves by itself.
import useSWR from "swr";
import { useGuest } from "./use-guest";

export type CrewLink = { id: string; name: string };
export type Member = { id: string; nickname: string | null; colour: string | null; today: boolean };
export type FeedEntry = {
  id: string;
  nickname: string | null;
  colour: string | null;
  isMe: boolean;
  did: string[];
  at: string;
  cheers: number;
  cheered: boolean;
};
export type Crew = {
  id: string;
  name: string;
  isDemo: boolean;
  isMember: boolean;
  code: string | null;
  moves: number;
  members: Member[];
  feed: FeedEntry[];
};

const REFRESH_MS = 8000;

async function load(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load the crew");
  return response.json();
}

/** My crews. Waits for the guest, so two first requests never make two guests. */
export function useCrews() {
  const guest = useGuest();
  const crews = useSWR<{ crews: CrewLink[]; demo: CrewLink | null }>(guest.data ? "/api/crews" : null, load);
  return { ...crews, error: guest.error ?? crews.error };
}

export function useCrew(id: string | undefined) {
  return useSWR<Crew>(id ? `/api/crews/${id}` : null, load, { refreshInterval: REFRESH_MS });
}

/** Sends JSON and returns the answer, or throws an Error with a message we can show. */
export async function send(url: string, body?: unknown, method = "POST") {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => null);
  const answer = await response?.json().catch(() => null);
  if (!response?.ok) throw new Error(answer?.error ?? "We couldn't reach our server. Please try again");
  return answer;
}
