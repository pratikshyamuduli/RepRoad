// The parts of the coach that need no AI: the safety check and the built-in tips.
// Plain functions, so the server uses them first and the phone can use them offline.

export type ChatMessage = {
  from: "you" | "coach";
  text: string;
  /** Where a coach answer came from. "safety" answers are fixed and never written by AI. */
  source?: "ai" | "tip" | "safety";
  /** Adds a button to call 112. */
  urgent?: boolean;
};

export type CoachAnswer = { text: string; source: "ai" | "tip" | "safety"; urgent?: boolean; support?: boolean };

// ---- Safety, checked before any AI ----

const CRISIS =
  /\b(suicid\w*|kill(ing)? myself|end(ing)? (my life|it all)|(want|wanna|wish)( to| i could)? die|(don't|do not|dont) want to (live|be alive|exist)|self[- ]?harm\w*|cut(ting)? myself|(want|going|like|about|of|to) (to )?hurt(ing)? myself|better off dead|no reason to live|khudkushi|marna chaht[ai]|mar jaana?)\b/i;

const EMERGENCY = [
  /\bchest\b.{0,25}\b(pains?|hurts?|hurting|tight\w*|pressure|heavy|ach\w*)\b/i,
  /\b(pains?|tight\w*|pressure|ache)\b.{0,15}\bchest\b/i,
  /\b(heart attack|stroke|seene (mein|me) dard|faint(ed|ing|s)?|pass(ed|ing)? out|black(ed|ing)? out|collapsed)\b/i,
  /\b(can't|cannot|cant|can not|unable to|hard to|struggling to|difficulty|trouble) (breathe?|breathing)\b/i,
  /\b(severe|severely|very|extremely|really|so) (breathless|short of breath)\b/i,
];

const DOCTOR =
  /\b(medicines?|medications?|meds|tablets?|pills?|dos(e|es|age)|insulin|metformin|antidepressants?|inhalers?|prescriptions?|dawai?|blood (tests?|reports?|sugar|results?)|lab (tests?|reports?|results?)|diagnos\w*|do i have (a|an)? ?\w+ (disease|disorder|condition|infection))\b/i;

/** A fixed answer when a message must not be left to AI. Null when it is fine to go on. */
export function safetyAnswer(message: string): CoachAnswer | null {
  const text = message.replace(/[\u2018\u2019]/g, "'");
  if (CRISIS.test(text)) {
    return {
      source: "safety",
      support: true,
      text: "I'm really glad you said this. You don't have to handle it alone. Tele-MANAS is free, day and night: call 14416. If you are in danger right now, call 112.",
    };
  }
  if (EMERGENCY.some((pattern) => pattern.test(text))) {
    return {
      source: "safety",
      urgent: true,
      text: "Please stop exercising now and call 112. Sit down, and ask someone to stay with you. Don't exercise again until a doctor says it's fine.",
    };
  }
  if (DOCTOR.test(text)) {
    return {
      source: "safety",
      text: "That's one for your doctor or pharmacist, not for me. Please don't start, stop or change a medicine without asking them. I can still help with gentle movement once they're happy with it.",
    };
  }
  return null;
}

// ---- Built-in tips, for when there is no AI ----

const TIPS: [RegExp, string][] = [
  [/\b(pain|painful|hurts?|injur\w*|sprain\w*|swollen)\b/i, "Stop the move that hurts and rest that area today. If the pain is strong, new, or still there in a few days, a doctor or physiotherapist is the right person. You can mark areas to go easy on in You, My answers, and your plan will avoid loading them."],
  [/\b(sleep\w*|quiet|downstairs|neighbou?rs?|noise|hostel)\b/i, "Keep both feet on the floor and nobody will hear you. Try 8 slow small squats, 8 wall push-ups and 30 seconds of arm raises. Rest, then go round once more if it feels good."],
  [/\b(stiff\w*|sitting|desk|back|neck|posture)\b/i, "Stand up and roll your shoulders 10 times. Raise both arms overhead 8 times, slowly. Then walk on the spot for a minute. Doing this once every hour helps more than one long stretch."],
  [/\b(break|again|restart|return\w*|months?|years?)\b/i, "Coming back counts. Do about half of what you used to do for the first two sessions. If it feels easy, add a little next time. Today, 5 minutes is plenty."],
  [/\b(motivat\w*|lazy|don'?t feel|bored|tired|energy|mood)\b/i, "Then make it tiny: 2 minutes, and you can stop after that. Tap Not today on the Today screen for the short version. It still moves you forward."],
  [/\b(eat\w*|food|diet|meals?|calorie\w*|weight|kg|protein|hungry)\b/i, "I don't set calorie limits or diets. Regular meals, some protein such as dal, eggs or curd, and enough water are a good base. For a weight goal or a health condition, please ask a doctor or dietitian."],
  [/\b(squats?|knees?)\b/i, "For a squat, sit back as if there is a chair behind you and keep your whole foot on the floor. Go only as low as feels comfortable. If your knees complain, make it smaller or use a real chair."],
  [/\b(push[- ]?ups?|arms?|chest|upper)\b/i, "Start with your hands on a wall. Bend your elbows slowly, then push away, 8 times. When 12 feel easy, move on to a steady table edge."],
  [/\b(minutes?|time|busy|equipment|start|begin\w*|new)\b/i, "Five minutes is enough. March on the spot for 1 minute, then do 8 squats and 8 wall push-ups. Rest for 30 seconds and repeat once. If you can still talk while moving, the speed is right."],
];

const DEFAULT_TIP =
  "Start small today: march on the spot for 1 minute, then 8 slow squats. If that feels fine, do it once more. The Today screen has a session ready for you.";

/** The most fitting tip. An urgent message earlier in the chat still comes first. */
export function builtInAnswer(messages: ChatMessage[]): CoachAnswer {
  const mine = messages.filter((m) => m.from === "you").map((m) => m.text);
  const latest = mine.at(-1) ?? "";
  const now = safetyAnswer(latest);
  if (now) return now;
  const earlier = mine.map(safetyAnswer).find((answer) => answer?.urgent);
  if (earlier) return earlier;
  return { source: "tip", text: TIPS.find(([pattern]) => pattern.test(latest))?.[1] ?? DEFAULT_TIP };
}
