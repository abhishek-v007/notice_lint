import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ScanLine,
  ShieldCheck,
  SunMoon,
  ArrowUpRight,
  SlidersHorizontal,
  Download,
  FileText,
} from "lucide-react";
import {
  analyze,
  compare,
  defaults,
  limit,
  parseConfig,
  rules,
  version,
  type Analysis,
  type Config,
  type Evidence,
} from "./engine";
import { demo, samples } from "./samples";
import "./style.css";
const caveat =
  "Heuristic score from visible wording. It cannot establish sender authenticity, destination safety, whether an app route exists, or applicable legal obligations and deadlines.";
const editable: Record<string, string> = {
  NL01: "Remove or replace the login link after confirming an accessible alternative.",
  NL02: "Enter the verified calendar date and time zone if needed.",
  NL04: "Enter the verified consequence in factual language.",
  NL07: "Enter a verified navigation path the recipient can reach independently.",
};
function download(name: string, value: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function initialConfig() {
  try {
    const raw = localStorage.getItem("noticelint-config");
    return raw ? parseConfig(JSON.parse(raw)) : defaults();
  } catch {
    return defaults();
  }
}
function Trust({ result }: { result: Analysis }) {
  const status = (pass: boolean, review: boolean) =>
    result.score === null
      ? "Unknown"
      : pass
        ? "Pass"
        : review
          ? "Review"
          : "Unknown";
  const rows = [
    [
      "Independent verification",
      status(!!result.independent, true),
      result.independent?.text ?? "No independent route recognized.",
    ],
    [
      "Action without a login link",
      status(!!result.independent, !!result.link),
      result.independent?.text ??
        result.link?.text ??
        "No independent action route recognized.",
    ],
    [
      "Deadline readable as a date",
      status(!!result.calendar && !result.relative, !!result.relative),
      result.relative?.text ??
        result.calendar?.text ??
        "No calendar deadline recognized.",
    ],
  ];
  return (
    <div className="trust">
      {rows.map(([label, state, evidence]) => (
        <div key={label}>
          <strong>{label}</strong>
          <span className={"badge " + state.toLowerCase()}>{state}</span>
          <small>
            {result.score === null ? "Add notice text to assess." : evidence}
          </small>
        </div>
      ))}
    </div>
  );
}
function Highlight({ text, ranges }: { text: string; ranges: Evidence[] }) {
  const merged: Evidence[] = [];
  for (const e of [...ranges].sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && e.start <= last.end) last.end = Math.max(last.end, e.end);
    else merged.push({ ...e });
  }
  let index = 0;
  return (
    <pre className="evidence">
      {merged.map((e) => {
        const prefix = text.slice(index, e.start);
        index = e.end;
        return (
          <span key={e.start}>
            {prefix}
            <mark>{text.slice(e.start, e.end)}</mark>
          </span>
        );
      })}
      {text.slice(index)}
    </pre>
  );
}
function TextDiff({ before, after }: { before: string; after: string }) {
  const a = before.split("\n"),
    b = after.split("\n");
  if (a.length * b.length > 160000)
    return (
      <div className="textdiff">
        <pre>
          <del>{before}</del>
        </pre>
        <pre>
          <ins>{after}</ins>
        </pre>
      </div>
    );
  const lookup = Array.from(
    { length: a.length + 1 },
    () => new Uint16Array(b.length + 1),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lookup[i][j] =
        a[i] === b[j]
          ? 1 + lookup[i + 1][j + 1]
          : Math.max(lookup[i + 1][j], lookup[i][j + 1]);
  const lines = [];
  let i = 0,
    j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j])
      lines.push({ kind: "same", text: a[i++] });
    else if (
      i < a.length &&
      (j === b.length || lookup[i + 1][j] >= lookup[i][j + 1])
    )
      lines.push({ kind: "removed", text: a[i++] });
    else lines.push({ kind: "added", text: b[j++] });
  }
  return (
    <pre className="textdiff" aria-label="Line differences">
      {lines.map((line, n) => (
        <span key={n} className={line.kind}>
          {line.kind === "removed" ? "− " : line.kind === "added" ? "+ " : "  "}
          {line.text}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}
export function App() {
  const [text, setText] = useState(demo.text),
    [original, setOriginal] = useState<string | null>(demo.text),
    [config, setConfig] = useState<Config>(initialConfig),
    [view, setView] = useState("Review"),
    [status, setStatus] = useState(""),
    [dark, setDark] = useState(
      () => matchMedia("(prefers-color-scheme: dark)").matches,
    ),
    [proposal, setProposal] = useState<{
      id: string;
      start: number;
      end: number;
      value: string;
    } | null>(null);
  const editor = useRef<HTMLTextAreaElement>(null),
    importFile = useRef<HTMLInputElement>(null);
  const current = useMemo(() => analyze(text, config), [text, config]),
    baseline = useMemo(
      () => (original === null ? null : analyze(original, config)),
      [original, config],
    );
  const diff = baseline ? compare(baseline, current) : null;
  const customized = rules.some(
    (r) => !config[r.id].enabled || config[r.id].weight !== r.weight,
  );
  const hypothetical = proposal
    ? text.slice(0, proposal.start) + proposal.value + text.slice(proposal.end)
    : null;
  const preview = hypothetical === null ? null : analyze(hypothetical, config);
  useEffect(() => {
    try {
      localStorage.setItem("noticelint-config", JSON.stringify(config));
    } catch {
      /* private browsing may restrict storage */
    }
  }, [config]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.code === "KeyE") {
        e.preventDefault();
        editor.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  function change(value: string) {
    setText(value);
    setProposal(null);
    setStatus("");
  }
  function locate(e: Evidence) {
    editor.current?.focus();
    editor.current?.setSelectionRange(e.start, e.end);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Notice copied.");
    } catch {
      editor.current?.focus();
      editor.current?.select();
      setStatus(
        "Clipboard unavailable. Use your browser’s copy command on the selected text.",
      );
    }
  }
  function report() {
    download("noticelint-report.json", {
      version,
      configuration: config,
      score: current.score,
      risk: current.risk,
      total: current.total,
      limitations: caveat,
      findings: current.findings.map((f) => ({
        id: f.rule.id,
        name: f.rule.name,
        points: f.points,
        suppressed: f.suppressed,
        offsets: f.evidence.map(({ start, end }) => ({ start, end })),
      })),
      comparison: diff && {
        previousScore: baseline?.score,
        delta: diff.delta,
        removed: diff.removed.map((f) => f.rule.id),
        remaining: diff.remaining.map((f) => f.rule.id),
        introduced: diff.introduced.map((f) => f.rule.id),
      },
    });
    setStatus("Report exported without draft text or matched excerpts.");
  }
  return (
    <>
      <header>
        <div className="mast">
          <a className="brand" href="#main">
            <ScanLine size={24} />
            NoticeLint
          </a>
          <span className="mono version">RULES v{version}</span>
          <span className="spacer" />
          <span className="local">
            <ShieldCheck size={16} /> Browser-local
          </span>
          <button
            className="icon"
            onClick={() => setDark(!dark)}
            aria-label="Toggle dark mode"
            aria-pressed={dark}
          >
            <SunMoon size={18} />
          </button>
        </div>
      </header>
      <main id="main">
        <section className="intro">
          <p className="eyebrow">COMMUNICATION SECURITY / NOTICE REVIEW</p>
          <h1>
            Does your legitimate notice
            <br className="desktop" /> look like a phishing attack?
          </h1>
          <p>Review the signals your notice teaches recipients to trust.</p>
        </section>
        <div className="workspace">
          <section className="panel">
            <div className="panelhead">
              <h2>
                <FileText size={18} /> Notice editor
              </h2>
              <label className="sample">
                Sample{" "}
                <select
                  aria-label="Load sample notice"
                  value=""
                  onChange={(e) => {
                    const s = samples[Number(e.target.value)];
                    if (s) {
                      change(s.text);
                      setOriginal(s.text);
                    }
                  }}
                >
                  <option value="" disabled>
                    Load a notice
                  </option>
                  {samples.map((s, i) => (
                    <option key={s.name} value={i}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="sr" htmlFor="notice">
              Notice text
            </label>
            <textarea
              ref={editor}
              id="notice"
              spellCheck={false}
              autoComplete="off"
              maxLength={limit}
              value={text}
              onChange={(e) => change(e.target.value)}
              placeholder="Paste a privacy, security, or account notice…"
            />
            <div className="toolbar">
              <span className="mono">
                {text.length.toLocaleString()} / {limit.toLocaleString()}
              </span>
              <button
                onClick={() => {
                  change("");
                  setOriginal(null);
                  editor.current?.focus();
                }}
              >
                Clear
              </button>
              <button disabled={!text.trim()} onClick={copy}>
                Copy notice
              </button>
              <button
                disabled={current.score === null}
                onClick={() => {
                  setOriginal(text);
                  setStatus("Current notice saved as comparison baseline.");
                }}
              >
                Set baseline
              </button>
            </div>
            <div className="demo">
              <div>
                <strong>Featured walkthrough</strong>
                <small>
                  Compare two fictional versions of an account notice.
                </small>
              </div>
              <button
                onClick={() => {
                  setOriginal(demo.text);
                  change(demo.revised);
                  setView("Compare");
                }}
              >
                Try revision <ArrowUpRight size={15} />
              </button>
            </div>
          </section>
          <section className="panel score">
            <div className="panelhead">
              <h2>Phishability Scorecard</h2>
              <span className="badge">
                {customized ? "Customized" : "Default rules"}
              </span>
            </div>
            <div className="scorebody">
              <div className="scoreline">
                <div className={"metric " + current.risk.toLowerCase()}>
                  {current.score ?? "—"}
                  <small>/100</small>
                </div>
                <span className={"badge " + current.risk.toLowerCase()}>
                  {current.risk}
                </span>
              </div>
              <meter
                min={0}
                max={100}
                low={20}
                high={70}
                optimum={0}
                value={current.score ?? 0}
                aria-label="Phishability score"
                hidden={current.score === null}
              />
              <div className="scale mono">
                <span>0 LOW</span>
                <span>20 MODERATE</span>
                <span>40 HIGH</span>
                <span>70 CRITICAL</span>
              </div>
              <p className="muted">
                {current.score === null
                  ? "Enter a notice to calculate a score."
                  : `min(100, ${current.total} contributing points). Thresholds are heuristics.`}
              </p>
              <h3>Trust gaps</h3>
              <Trust result={current} />
            </div>
          </section>
        </div>
        <p className="status" role="status">
          {status}
        </p>
        <div className="nav" aria-label="Review sections">
          {["Review", "Compare", "Rules", "Transparency"].map((x) => (
            <button
              key={x}
              aria-pressed={view === x}
              onClick={() => setView(x)}
            >
              {x === "Rules" && <SlidersHorizontal size={15} />} {x}
            </button>
          ))}
          <span className="spacer" />
          <button onClick={report} disabled={current.score === null}>
            <Download size={16} /> Export report
          </button>
        </div>
        {view === "Review" && (
          <div className="review">
            <section>
              <h2>
                Findings{" "}
                <span className="badge">{current.findings.length}</span>
              </h2>
              {current.score === null ? (
                <p>Paste a notice or load a sample.</p>
              ) : current.findings.length === 0 ? (
                <p>No enabled check matched this wording.</p>
              ) : (
                current.findings.map((f) => (
                  <article className="finding" key={f.rule.id}>
                    <div className="findinghead">
                      <code>{f.rule.id}</code>
                      <h3>{f.rule.name}</h3>
                      <span className="spacer" />
                      <strong>+{f.points}</strong>
                    </div>
                    <small>
                      {f.rule.classification}
                      {f.suppressed
                        ? " · Overlaps with a higher scoring rule"
                        : ""}
                    </small>
                    <p>{f.rule.advice}</p>
                    {f.evidence.map((e) => (
                      <button
                        className="quote"
                        key={e.start}
                        onClick={() => locate(e)}
                      >
                        {e.text} <ArrowUpRight size={14} />
                      </button>
                    ))}
                    {!f.evidence.length && (
                      <small>No matching wording found for this check.</small>
                    )}
                    {editable[f.rule.id] && (
                      <button
                        className="previewbutton"
                        onClick={() =>
                          setProposal({
                            id: f.rule.id,
                            start: f.evidence[0]?.start ?? text.length,
                            end: f.evidence[0]?.end ?? text.length,
                            value: f.evidence[0]?.text ?? "\n",
                          })
                        }
                      >
                        Preview an edit
                      </button>
                    )}
                    {proposal?.id === f.rule.id && (
                      <div className="proposal">
                        <label>
                          {editable[f.rule.id]}
                          <textarea
                            rows={3}
                            maxLength={
                              limit -
                              (text.length - (proposal.end - proposal.start))
                            }
                            value={proposal.value}
                            onChange={(e) =>
                              setProposal({
                                ...proposal,
                                value: e.target.value,
                              })
                            }
                          />
                        </label>
                        <p>
                          Score preview: {current.score} →{" "}
                          {preview?.score ?? "Unscored"}
                        </p>
                        <button
                          onClick={() => {
                            if (hypothetical !== null) {
                              setOriginal(original ?? text);
                              change(hypothetical);
                            }
                          }}
                        >
                          Apply edit
                        </button>{" "}
                        <button onClick={() => setProposal(null)}>
                          Cancel
                        </button>
                      </div>
                    )}
                  </article>
                ))
              )}
            </section>
            <aside>
              <h2>Recipient perspective</h2>
              <dl>
                <dt>Asked to act on</dt>
                <dd>{current.requested?.text ?? "No action recognized."}</dd>
                <dt>Asked to trust</dt>
                <dd>
                  {current.link
                    ? `An embedded login destination: ${current.link.text}`
                    : "The message and claimed sender."}
                </dd>
                <dt>Independent route</dt>
                <dd>{current.independent?.text ?? "No route recognized."}</dd>
                <dt>Details to confirm</dt>
                <dd>
                  {[
                    !current.calendar && "calendar deadline",
                    !current.independent && "independent verification",
                    current.findings.some((f) => f.rule.id === "NL10") &&
                      "sender identity",
                  ]
                    .filter(Boolean)
                    .join(", ") ||
                    "Confirm the route works and the stated deadline applies."}
                </dd>
              </dl>
              <h3>Evidence in context</h3>
              <Highlight
                text={text}
                ranges={current.findings.flatMap((f) => f.evidence)}
              />
            </aside>
          </div>
        )}
        {view === "Compare" && (
          <section className="section">
            <h2>Risk diff</h2>
            {diff && original !== null && diff.delta !== null ? (
              <>
                <p>
                  Score{" "}
                  <strong>
                    {baseline?.score} → {current.score}
                  </strong>{" "}
                  ({diff.delta > 0 ? "+" : ""}
                  {diff.delta} points)
                </p>
                <div className="diffsummary">
                  {(["removed", "remaining", "introduced"] as const).map(
                    (k) => (
                      <div key={k}>
                        <h3>{k}</h3>
                        <ul>
                          {diff[k].map((f) => (
                            <li key={f.rule.id}>{f.rule.name}</li>
                          ))}
                        </ul>
                        {!diff[k].length && <p>None</p>}
                      </div>
                    ),
                  )}
                </div>
                <TextDiff before={original} after={text} />
              </>
            ) : (
              <p>Set a baseline from the editor and enter a revised notice.</p>
            )}
          </section>
        )}
        {view === "Rules" && (
          <section className="section">
            <h2>Rule playground</h2>
            <p>
              Changes apply immediately. Configuration is saved in this browser.
            </p>
            <div className="tools">
              <button
                onClick={() => {
                  setConfig(defaults());
                  setStatus("Default rules restored.");
                }}
              >
                Restore defaults
              </button>
              <button
                onClick={() =>
                  download("noticelint-rules.json", { version, rules: config })
                }
              >
                Export configuration
              </button>
              <button onClick={() => importFile.current?.click()}>
                Import configuration
              </button>
              <input
                type="file"
                accept="application/json,.json"
                ref={importFile}
                hidden
                onChange={async (e) => {
                  const entry = e.currentTarget;
                  const file = entry.files?.[0];
                  entry.value = "";
                  if (!file) return;
                  try {
                    if (file.size > 16000)
                      throw new Error("Configuration exceeds the size limit.");
                    const value = JSON.parse(await file.text());
                    if (value?.version !== version)
                      throw new Error("Configuration version does not match.");
                    setConfig(parseConfig(value.rules));
                    setStatus("Configuration imported.");
                  } catch (error) {
                    setStatus(
                      error instanceof Error
                        ? error.message
                        : "Invalid configuration.",
                    );
                  }
                }}
              />
            </div>
            {rules.map((r) => (
              <details className="rule" key={r.id}>
                <summary>
                  <code>{r.id}</code> {r.name} ·{" "}
                  {config[r.id].enabled
                    ? `${config[r.id].weight} points`
                    : "Disabled"}
                </summary>
                <p>
                  {r.severity} · {r.classification} · v{version}
                </p>
                <p>
                  {r.description} {r.advice} {r.limitation}
                </p>
                <p>
                  Matches: <code>{r.pattern.source}</code>
                </p>
                <p>
                  Flags: {r.positive}
                  <br />
                  Does not flag: {r.negative}
                </p>
                <label>
                  <input
                    type="checkbox"
                    checked={config[r.id].enabled}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        [r.id]: { ...config[r.id], enabled: e.target.checked },
                      })
                    }
                  />{" "}
                  Enable {r.id}
                </label>{" "}
                <label>
                  Weight{" "}
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={config[r.id].weight}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        [r.id]: {
                          ...config[r.id],
                          weight: Math.max(
                            0,
                            Math.min(
                              100,
                              Math.round(Number(e.target.value) || 0),
                            ),
                          ),
                        },
                      })
                    }
                  />
                </label>
              </details>
            ))}
          </section>
        )}
        {view === "Transparency" && (
          <section className="section">
            <h2>What this tool cannot know</h2>
            <p>{caveat}</p>
            <p>
              Checks are English language heuristics. A Pass means the wording
              supplied a recognizable signal. Verify accessibility, real
              deadlines, and any consequences before publishing.
            </p>
            <p>
              Each enabled rule contributes at most once. Related rules compete
              by weight, with ties resolved in rule order. The total is capped
              at 100. Scores do not estimate the probability of phishing.
            </p>
            <p>
              Notice text stays in page memory. Reports omit draft text and
              excerpts. A downloaded report or a copied notice is handled by
              your browser and operating system.
            </p>
          </section>
        )}
        <footer>
          <span>NoticeLint · MIT</span>
          <span>
            Focus editor <kbd>Ctrl/⌘ Shift E</kbd>
          </span>
        </footer>
      </main>
    </>
  );
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
