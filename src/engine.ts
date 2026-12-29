export const version = "1.0.0";
export const limit = 12000;
export type Rule = {
  id: string;
  name: string;
  weight: number;
  severity: string;
  classification: string;
  pattern: RegExp;
  missing?: boolean;
  group?: string;
  advice: string;
  limitation: string;
  version: string;
  description: string;
  positive: string;
  negative: string;
};
const verification =
  /\b(?:open|launch) (?:the |your )?[^.\n]{0,45}\bapp\b[^.\n]{0,45}\b(?:directly|yourself|navigate|settings|check|verify|review)\b|\b(?:type|enter) (?:our |the )?(?:known|official) (?:address|website)\b/i;
const date =
  /\b(?:\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}|(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2},? \d{4}|\d{4}-\d{2}-\d{2})\b/i;
const action =
  /(?:^|[.!?\n]\s*|\b(?:please|to)\s+)(?:log in|sign in|open|review|verify|reset|confirm|contact|update|visit|renew)\b|\bno action (?:is )?(?:needed|required)\b/i;
const consequences =
  /\b(?:if you (?:do not|don't|take no action)|otherwise|will be (?:deleted|erased|suspended|retained)|nothing will change)\b/i;
function rule(
  id: string,
  name: string,
  weight: number,
  pattern: RegExp,
  advice: string,
  positive: string,
  negative: string,
  options: Partial<Rule> = {},
): Rule {
  return {
    id,
    name,
    weight,
    pattern,
    advice,
    positive,
    negative,
    version,
    description: options.missing
      ? `Flags when no wording is recognized for: ${name}.`
      : `Flags recognized wording for: ${name}.`,
    severity: weight >= 18 ? "High" : weight >= 10 ? "Moderate" : "Low",
    classification: "Security recommendation",
    limitation:
      "Checks wording only. Context and equivalent wording can change the result.",
    ...options,
  };
}
export const rules: readonly Rule[] = [
  rule(
    "NL01",
    "Embedded login link",
    24,
    /\bhttps?:\/\/[^\s<>]+/i,
    "Give recipients an independent route to sign in. Keep links needed for accessibility or informational use under review.",
    "Log in at https://example.test/login",
    "Read the guide at https://example.test/help",
    { group: "link" },
  ),
  rule(
    "NL02",
    "Relative countdown",
    16,
    /\b(?:within|in|next)\s+\d+\s*(?:hours?|days?|minutes?)\b/i,
    "State the real calendar deadline and time zone where relevant.",
    "Respond within 48 hours.",
    "Respond by 15 January 2027.",
    { group: "deadline", classification: "Accessibility recommendation" },
  ),
  rule(
    "NL03",
    "Urgency pressure",
    13,
    /\b(?:immediately|act now|urgent action|last chance|final warning|right now)\b/i,
    "Explain the reason for urgency and give a clear deadline.",
    "Act now.",
    "Review by the stated date.",
  ),
  rule(
    "NL04",
    "Threatening consequences",
    15,
    /\b(?:lose (?:all |your )?(?:access|data)|permanently (?:locked|banned)|account will be suspended)\b/i,
    "State the verified consequence neutrally and explain when it applies.",
    "Your account will be suspended.",
    "If you do not complete the review, your account access will be suspended.",
    { classification: "Product recommendation" },
  ),
  rule(
    "NL05",
    "Credential request",
    28,
    /\b(?:provide|share|send|reply with|enter|submit)\s+(?:us\s+)?(?:your\s+|the\s+|a\s+)?(?:password|otp|one.time (?:code|password)|verification code|PIN)\b/i,
    "Direct users to an established authenticated workflow. Never request secrets in a reply.",
    "Send your OTP.",
    "Never share your OTP.",
    { group: "secrets" },
  ),
  rule(
    "NL06",
    "Sensitive information request",
    21,
    /\b(?:provide|share|send|reply with|enter|submit)\s+(?:us\s+)?(?:your\s+|the\s+|a\s+)?(?:aadhaar|passport|social security|ssn|card number|bank details|date of birth)\b/i,
    "Explain why the information is needed and direct recipients to the official authenticated workflow.",
    "Send your passport number.",
    "We will never ask you to send your passport number.",
    { group: "secrets" },
  ),
  rule(
    "NL07",
    "No independent verification instructions",
    18,
    verification,
    "State a verified route recipients can reach on their own.",
    "Review your account.",
    "Open the Example app directly and navigate to Settings.",
    { missing: true },
  ),
  rule(
    "NL08",
    "Ambiguous deadline",
    10,
    /\b(?:soon|as soon as possible|by end of day|by tomorrow|by \d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/i,
    "Use a clear calendar date and time zone where relevant.",
    "Respond by tomorrow.",
    "Respond by 15 January 2027.",
    { group: "deadline", classification: "Accessibility recommendation" },
  ),
  rule(
    "NL09",
    "Shortened URL",
    14,
    /\bhttps?:\/\/(?:bit\.ly|t\.co|tinyurl\.com|ow\.ly|is\.gd)(?=[:/\s?#]|$)[^\s<>]*/i,
    "Use an independently reachable official route or a recognizable destination where a link is needed.",
    "See https://bit.ly/demo",
    "See https://example.test/help",
    { group: "link" },
  ),
  rule(
    "NL10",
    "Sender identity unclear",
    8,
    /^\s*(?:from|sender)\s*:\s*\S[^\n]*|^\s*[—–]\s*\S[^\n]*$/im,
    "Name the organization or responsible team in the notice.",
    "Review your account.",
    "From: Example Privacy Team",
    { missing: true, classification: "Product recommendation" },
  ),
  rule(
    "NL11",
    "Requested action unclear",
    9,
    action,
    "Say what to do, or explicitly state that no action is required.",
    "An update is available.",
    "No action required.",
    { missing: true, classification: "Accessibility recommendation" },
  ),
  rule(
    "NL12",
    "Consequences unexplained",
    8,
    consequences,
    "Explain the verified effect of taking no action. Confirm legally significant wording with counsel.",
    "Please review your account.",
    "If you do not act, nothing will change.",
    { missing: true, classification: "Legal review required" },
  ),
];
export type Config = Record<string, { enabled: boolean; weight: number }>;
export const defaults = (): Config =>
  Object.fromEntries(
    rules.map((r) => [r.id, { enabled: true, weight: r.weight }]),
  );
export function parseConfig(value: unknown): Config {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Expected a rule configuration object.");
  const data = value as Record<string, unknown>;
  if (Object.keys(data).length !== rules.length)
    throw new Error("Configuration must include each current rule.");
  return Object.fromEntries(
    rules.map((r) => {
      const x = data[r.id] as Partial<Config[string]> | undefined;
      if (
        !x ||
        typeof x.enabled !== "boolean" ||
        typeof x.weight !== "number" ||
        !Number.isInteger(x.weight) ||
        x.weight < 0 ||
        x.weight > 100
      )
        throw new Error(`Invalid configuration for ${r.id}.`);
      return [r.id, { enabled: x.enabled, weight: x.weight }];
    }),
  );
}
export type Evidence = { start: number; end: number; text: string };
function matches(text: string, pattern: RegExp): Evidence[] {
  return Array.from(
    text.matchAll(new RegExp(pattern.source, pattern.flags + "g")),
    (m) => ({ start: m.index, end: m.index + m[0].length, text: m[0] }),
  );
}
const negated =
  /\b(?:never|do not|don't|won't|will not|not required to|should not)\b/i;
function clause(text: string, index: number) {
  return (
    text
      .slice(Math.max(0, index - 100), index)
      .split(/[.!?;\n]/)
      .at(-1) ?? ""
  );
}
export function evidenceFor(rule: Rule, text: string) {
  return matches(text, rule.pattern).filter((e) => {
    const before = clause(text, e.start);
    if (rule.id === "NL01")
      return (
        /\b(?:log[ -]?in|sign[ -]?in|verify|reset)\b/i.test(before) ||
        /\/(?:login|signin|sign-in|reset)(?:[/?#]|$)/i.test(e.text)
      );
    if (
      ["NL03", "NL04", "NL05", "NL06", "NL07"].includes(rule.id) &&
      negated.test(before)
    )
      return false;
    if (rule.id === "NL04" && /\bif\s+you\b/i.test(before)) return false;
    return true;
  });
}
function validDate(value: string) {
  const months =
    "january february march april may june july august september october november december".split(
      " ",
    );
  const numbers = value.match(/\d+/g)?.map(Number) ?? [];
  const iso = value.includes("-");
  const [year, month, day] = iso
    ? numbers
    : [
        numbers[1],
        months.indexOf(value.match(/[a-z]+/i)?.[0].toLowerCase() ?? "") + 1,
        numbers[0],
      ];
  const calendar = new Date(Date.UTC(year, month - 1, day));
  return (
    calendar.getUTCFullYear() === year &&
    calendar.getUTCMonth() === month - 1 &&
    calendar.getUTCDate() === day
  );
}
export type Finding = {
  rule: Rule;
  evidence: Evidence[];
  points: number;
  suppressed: boolean;
};
export function analyze(text: string, config: Config = defaults()) {
  const valid = Boolean(text.trim()) && text.length <= limit;
  const findings: Finding[] = valid
    ? rules.flatMap((rule) => {
        if (!config[rule.id]?.enabled) return [];
        const evidence = evidenceFor(rule, text);
        if (rule.missing ? evidence.length > 0 : evidence.length === 0)
          return [];
        return [
          {
            rule,
            evidence: rule.missing ? [] : evidence,
            points: config[rule.id].weight,
            suppressed: false,
          },
        ];
      })
    : [];
  const groups = new Map<string, Finding>();
  for (const f of findings) {
    if (!f.rule.group) continue;
    const previous = groups.get(f.rule.group);
    if (!previous || previous.points < f.points) groups.set(f.rule.group, f);
  }
  for (const f of findings) {
    if (f.rule.group && groups.get(f.rule.group) !== f) {
      f.points = 0;
      f.suppressed = true;
    }
  }
  const total = findings.reduce((sum, f) => sum + f.points, 0);
  const score = valid ? Math.min(100, total) : null;
  const risk =
    score === null
      ? "Unscored"
      : score < 20
        ? "Low"
        : score < 40
          ? "Moderate"
          : score < 70
            ? "High"
            : "Critical";
  const independent = valid ? evidenceFor(rules[6], text)[0] : undefined;
  const calendar = valid
    ? matches(text, date).find(
        (e) =>
          /\b(?:by|before|until|deadline(?: is|:)?|no later than)\s*$/i.test(
            text.slice(Math.max(0, e.start - 80), e.start),
          ) && validDate(e.text),
      )
    : undefined;
  const requested = valid ? matches(text, action)[0] : undefined;
  const relative = valid
    ? (evidenceFor(rules[1], text)[0] ?? evidenceFor(rules[7], text)[0])
    : undefined;
  const link = valid ? evidenceFor(rules[0], text)[0] : undefined;
  return {
    score,
    risk,
    total,
    findings,
    independent,
    calendar,
    requested,
    relative,
    link,
  };
}
export type Analysis = ReturnType<typeof analyze>;
export function compare(original: Analysis, revised: Analysis) {
  const a = new Set(original.findings.map((f) => f.rule.id));
  const b = new Set(revised.findings.map((f) => f.rule.id));
  return {
    removed: original.findings.filter((f) => !b.has(f.rule.id)),
    remaining: revised.findings.filter((f) => a.has(f.rule.id)),
    introduced: revised.findings.filter((f) => !a.has(f.rule.id)),
    delta:
      original.score === null || revised.score === null
        ? null
        : revised.score - original.score,
  };
}
