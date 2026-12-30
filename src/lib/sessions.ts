// Finished sessions. They are saved on the phone first, then sent to the server.
// Each has its own id, so sending one twice can never count it twice.
import { EXERCISE_BY_ID } from "@/data/exercises";
import { getDevice, updateDay, updateDevice, type PendingSession } from "./device";
import { countMoves, isComeback } from "./rules";
import { dateKey } from "./today";

/** Call when a session ends. Calling it again with the same id does nothing. */
export function recordSession(session: PendingSession, showUpsBefore: number) {
  const { lastSession, days } = getDevice();
  if (lastSession?.id === session.id) return;

  const comeback = isComeback(lastSession?.at ?? null, session.finishedAt);
  const { effort, total } = countMoves(
    session.done.map((d) => ({ count: d.count, unit: EXERCISE_BY_ID.get(d.exerciseId)!.unit })),
    session.seconds,
    comeback,
  );
  updateDevice((device) => ({
    ...device,
    showUps: showUpsBefore + 1,
    lastSession: { id: session.id, at: session.finishedAt, effort, moves: total, comeback, saved: false },
    pending: [...device.pending, session],
  }));
  const today = dateKey();
  updateDay(today, { sessionsDone: (days[today]?.sessionsDone ?? 0) + 1, choice: "normal" });
}

let sending = false;

/** Sends everything that is waiting. Whatever fails stays on the phone for next time. */
export async function flushSessions() {
  if (sending) return;
  sending = true;
  try {
    for (const session of getDevice().pending) {
      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(session),
      });
      // 400 and 409 can never succeed later. Anything else is worth another try.
      const refused = response.status === 400 || response.status === 409;
      if (!response.ok && !refused) break;
      const result = response.ok ? await response.json() : null;

      updateDevice((device) => {
        const pending = device.pending.filter((p) => p.id !== session.id);
        const last = device.lastSession;
        return {
          ...device,
          pending,
          showUps: Math.max(device.showUps, (result?.showUps ?? 0) + pending.length),
          lastSession:
            result && last?.id === session.id
              ? { ...last, effort: result.effort, moves: result.moves, comeback: result.comeback, saved: true }
              : last,
        };
      });
    }
  } catch {
    // Offline. The sessions stay in the list.
  } finally {
    sending = false;
  }
}
