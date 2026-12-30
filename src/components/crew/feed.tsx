"use client";
// Finished sessions in this crew, newest first, with a cheer button for members.
import { Heart } from "lucide-react";
import { useToast } from "@/components/toast";
import { send, useCrew, type Crew, type FeedEntry } from "@/lib/use-crew";
import { Avatar } from "./avatar";

function ago(at: string) {
  const minutes = Math.floor((Date.now() - new Date(at).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  const days = Math.floor(minutes / (24 * 60));
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export function Feed({ crew }: { crew: Crew }) {
  const { mutate } = useCrew(crew.id);
  const toast = useToast();

  async function cheer(entry: FeedEntry) {
    const on = !entry.cheered;
    const change = (now?: Crew) =>
      now && {
        ...now,
        feed: now.feed.map((e) => (e.id === entry.id ? { ...e, cheered: on, cheers: e.cheers + (on ? 1 : -1) } : e)),
      };
    try {
      // Show the cheer right away, then load the real count. SWR takes it back if saving fails.
      await mutate(async (now) => { await send(`/api/crews/${crew.id}/cheers`, { postId: entry.id, on }); return change(now); }, {
        optimisticData: (now) => change(now) as Crew,
        rollbackOnError: true,
      });
    } catch (error) {
      toast((error as Error).message);
    }
  }

  if (crew.feed.length === 0) {
    return <p className="text-soft">Finished sessions show up here. Yours can be the first.</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {crew.feed.map((entry) => (
        <li key={entry.id} className="card flex items-center gap-3 rounded-[20px] p-4">
          <Avatar name={entry.nickname} colour={entry.colour} />
          <div className="min-w-0 flex-1">
            <p className="font-bold break-words">{entry.isMe ? "You" : (entry.nickname ?? "A friend")} showed up</p>
            <p className="text-sm text-soft">{entry.did.slice(0, 2).join(", ")}{entry.did.length > 2 ? ` and ${entry.did.length - 2} more` : ""}</p>
            <p className="text-sm text-soft">{ago(entry.at)}</p>
          </div>
          {crew.isMember ? (
            <button
              type="button"
              aria-pressed={entry.cheered}
              aria-label={`Cheer, ${entry.cheers} so far`}
              onClick={() => cheer(entry)}
              className={`flex min-h-11 min-w-14 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold ${entry.cheered ? "bg-accent-soft text-accent" : "bg-quiet text-soft"}`}
            >
              <Heart size={18} fill={entry.cheered ? "currentColor" : "none"} /> {entry.cheers}
            </button>
          ) : (
            <span className="flex items-center gap-1.5 px-3 text-sm font-bold text-soft" aria-label={`${entry.cheers} cheers`}>
              <Heart size={18} /> {entry.cheers}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
