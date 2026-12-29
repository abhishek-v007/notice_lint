import { describe, expect, it } from "vitest";
import {
  analyze,
  compare,
  defaults,
  limit,
  parseConfig,
  rules,
} from "./engine";
import { demo, samples } from "./samples";
for (const rule of rules)
  describe(rule.id, () => {
    it("flags its positive example", () =>
      expect(
        analyze(rule.positive).findings.some((f) => f.rule.id === rule.id),
      ).toBe(true));
    it("accepts its negative example", () =>
      expect(
        analyze(rule.negative).findings.some((f) => f.rule.id === rule.id),
      ).toBe(false));
  });
it("leaves whitespace unscored", () =>
  expect(analyze(" \n ").score).toBeNull());
it("leaves oversized input unscored", () =>
  expect(analyze("a".repeat(limit + 1)).score).toBeNull());
it("finds exact offsets across lines and casing", () => {
  const text = "Intro\nACT NOW.\nAct now.";
  const f = analyze(text).findings.find((x) => x.rule.id === "NL03")!;
  expect(f.evidence.map((e) => text.slice(e.start, e.end))).toEqual([
    "ACT NOW",
    "Act now",
  ]);
  expect(f.points).toBe(13);
});
it("ignores a negated command", () =>
  expect(
    analyze("Do not send your password.").findings.map((f) => f.rule.id),
  ).not.toContain("NL05"));
it("detects a following affirmative command", () =>
  expect(
    analyze("Do not send it here. Send your password.").findings.map(
      (f) => f.rule.id,
    ),
  ).toContain("NL05"));
it("groups overlapping links", () => {
  const f = analyze("Log in at https://bit.ly/demo").findings.filter(
    (x) => x.rule.group === "link",
  );
  expect(f.map((x) => x.points)).toEqual([24, 0]);
});
it("caps the total", () => {
  const config = defaults();
  config.NL05.weight = 100;
  expect(analyze("Send your OTP.", config).score).toBe(100);
});
it("honors disabled rules", () => {
  const config = defaults();
  config.NL03.enabled = false;
  expect(
    analyze("Act now.", config).findings.map((f) => f.rule.id),
  ).not.toContain("NL03");
});
it("rejects fractional weights", () => {
  const config = defaults();
  config.NL03.weight = 1.5;
  expect(() => parseConfig(config)).toThrow();
});
it("rejects incomplete settings", () =>
  expect(() => parseConfig({})).toThrow());
it("round trips settings", () =>
  expect(parseConfig(JSON.parse(JSON.stringify(defaults())))).toEqual(
    defaults(),
  ));
it("calculates the demo difference", () => {
  const before = analyze(demo.text),
    after = analyze(demo.revised);
  expect(before.score).toBe(94);
  expect(after.score).toBe(8);
  expect(compare(before, after).delta).toBe(-86);
});
it("recognizes the fictional route and date", () => {
  const a = analyze(demo.revised);
  expect(a.independent?.text).toMatch(/open the example app directly/i);
  expect(a.calendar?.text).toBe("15 January 2027");
});
it("scores all library entries", () =>
  expect(samples.every((s) => analyze(s.text).score !== null)).toBe(true));
it("identifies new risks in reverse", () =>
  expect(
    compare(analyze(demo.revised), analyze(demo.text)).introduced.map(
      (f) => f.rule.id,
    ),
  ).toContain("NL01"));
it("reports an unusable comparison for empty drafts", () =>
  expect(compare(analyze(""), analyze(demo.text)).delta).toBeNull());
it("does not treat a date in the sender header as a deadline", () =>
  expect(
    analyze("Sent: 2027-01-15\nPlease review soon.").calendar,
  ).toBeUndefined());
it("rejects impossible calendar dates", () =>
  expect(analyze("Review by 2027-02-31.").calendar).toBeUndefined());
it("does not accept negated verification instructions", () =>
  expect(
    analyze("Do not open the Example app directly.").independent,
  ).toBeUndefined());
