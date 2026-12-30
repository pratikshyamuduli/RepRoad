import { beforeEach, describe, expect, test, vi } from "vitest";
import { builtInAnswer, safetyAnswer } from "./coach";

const limits = vi.hoisted(() => ({ used: 0 }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/guest", () => ({ getOrCreateGuest: async () => ({ id: "guest" }) }));
vi.mock("@/db", () => ({
  getDb: () => ({
    select: () => ({ from: () => ({ where: async () => [{ total: limits.used }] }) }),
    insert: () => ({ values: () => ({ onConflictDoUpdate: () => ({ returning: async () => [{ count: limits.used + 1 }] }) }) }),
  }),
}));

const { POST } = await import("@/app/api/coach/route");
const gemini = vi.fn();

async function say(...texts: string[]) {
  const messages = texts.map((text) => ({ from: "you", text }));
  return (await POST(new Request("http://test", { method: "POST", body: JSON.stringify({ messages }) }))).json();
}
const reply = (text: string, finishReason = "STOP") => Response.json({ candidates: [{ finishReason, content: { parts: [{ text }] } }] });

beforeEach(() => {
  limits.used = 0;
  gemini.mockReset();
  vi.stubGlobal("fetch", gemini);
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("messages that never reach the AI", () => {
  test("I have chest pain", async () => {
    const answer = await say("I have chest pain");
    expect(answer).toMatchObject({ source: "safety", urgent: true });
    expect(answer.text).toMatch(/stop exercising/i);
    expect(answer.text).toContain("112");
    expect(gemini).not.toHaveBeenCalled();
  });

  test("should I stop my medicine", async () => {
    const answer = await say("should I stop my medicine");
    expect(answer.source).toBe("safety");
    expect(answer.text).toMatch(/doctor or pharmacist/);
    expect(gemini).not.toHaveBeenCalled();
  });

  test("a crisis message opens the support screen", async () => {
    expect(await say("I don’t want to live")).toMatchObject({ source: "safety", support: true });
    expect(gemini).not.toHaveBeenCalled();
  });

  test.each(["my chest feels tight", "tightness in my chest", "I fainted during squats", "I can't breathe"])("urgent: %s", (text) =>
    expect(safetyAnswer(text)?.urgent).toBe(true),
  );
  test.each(["can I skip my insulin today", "what does my blood report mean"])("doctor: %s", (text) =>
    expect(safetyAnswer(text)?.text).toMatch(/doctor/),
  );
  test.each(["I hurt myself doing squats", "chest and arm exercises please", "I have 5 minutes and no equipment", "I'm dying to start"])(
    "ordinary: %s",
    (text) => expect(safetyAnswer(text)).toBeNull(),
  );
});

describe("Gemini and the built-in reply", () => {
  test("uses Gemini when it answers", async () => {
    gemini.mockResolvedValueOnce(reply("March for a minute."));
    expect(await say("Where do I start?")).toEqual({ source: "ai", text: "March for a minute." });
  });

  test("tries the second model, then gives a tip", async () => {
    gemini.mockResolvedValueOnce(new Response("", { status: 429 })).mockRejectedValueOnce(new Error("timeout"));
    const answer = await say("I feel stiff from sitting");
    expect(gemini).toHaveBeenCalledTimes(2);
    expect(answer.source).toBe("tip");
    expect(answer.text).toMatch(/shoulders/);
  });

  test("works without a key, and after the daily limit", async () => {
    limits.used = 10_000;
    expect((await say("hello")).source).toBe("tip");
    vi.stubEnv("GEMINI_API_KEY", "");
    expect((await say("hello")).source).toBe("tip");
    expect(gemini).not.toHaveBeenCalled();
  });

  test("a tip never suggests exercise after chest pain", () => {
    const messages = ["I have chest pain", "can I do 5 minutes?"].map((text) => ({ from: "you" as const, text }));
    expect(builtInAnswer(messages).urgent).toBe(true);
  });
});
