import { useState } from "react";

// Security: threat modeling for agentic AI. Draws on Security Compass, "Threat Modeling for
// Agentic AI" (June 2026): STRIDE per element, MAESTRO as the agentic lens, trust boundaries
// around what the agent can reach, an attack chain, and a five-step process.

const SOURCE_URL = "https://www.securitycompass.com/wp-content/uploads/Threat-Modeling-for-Agentic-AI.pdf";

// ---------- Interactive STRIDE map ----------

type ElId = "user" | "runtime" | "provider" | "memory" | "retrieval" | "tools" | "a2a";
type Letter = "S" | "T" | "R" | "I" | "D" | "E";

const STRIDE: Record<Letter, { name: string; color: string; agentic: string; examples: string[]; controls: string[]; hits: ElId[] }> = {
  S: {
    name: "Spoofing",
    color: "#2563eb",
    agentic: "Maps directly, with a twist: you now authenticate agents, not just users.",
    examples: ["A rogue agent claims to act for a real user", "A fake MCP server impersonates an approved one", "A sub-agent speaks for a user it shouldn't"],
    controls: ["Entra Agent ID: an identity per agent", "OAuth on every MCP server; registry of approved servers", "Verify agent identity at the agent gateway on every handoff"],
    hits: ["user", "a2a", "tools"],
  },
  T: {
    name: "Tampering",
    color: "#dc2626",
    agentic: "Where injection lives. Tampering with instructions (prompt injection) and with state (memory and retrieval poisoning).",
    examples: ["A poisoned ticket carries hidden instructions", "A scraped page rewrites the agent's goal", "An attacker writes false facts into long-term memory"],
    controls: ["Mark retrieved text as data, not instructions", "Prompt and document shields at the gateway or platform", "Validate and attribute every memory write"],
    hits: ["user", "retrieval", "memory"],
  },
  R: {
    name: "Repudiation",
    color: "#7c3aed",
    agentic: "Gets harder. When an action causes harm, who decided: the human, the model, or an attacker speaking through it?",
    examples: ["Nobody can say why the agent issued a refund", "Logs show the outcome but not the reasoning or the prompt that caused it"],
    controls: ["An action-level audit trail with user and agent identity", "One trace per request across model, tool and agent calls", "Tamper-proof log storage"],
    hits: ["runtime", "tools"],
  },
  I: {
    name: "Information disclosure",
    color: "#0891b2",
    agentic: "Expands. Data flows through prompts and context windows, may be kept by a model provider, and can be over-retrieved by an eager RAG pipeline.",
    examples: ["RAG returns documents the user may not see", "Customer data leaves in an email to an outside address", "Sensitive data is retained by the model provider"],
    controls: ["Filter retrieval on the user's access", "PII and PCI redaction at the gateway", "Zero-retention agreements; data-loss checks on outbound tools"],
    hits: ["provider", "retrieval", "tools", "memory"],
  },
  D: {
    name: "Denial of service",
    color: "#d97706",
    agentic: "Picks up an economic flavour: denial of wallet through unbounded token use, alongside the traditional kind.",
    examples: ["An agent loops \"until optimal\" and runs up a five-figure bill", "Recursive sub-agents exhaust quotas for everyone else"],
    controls: ["Step budgets and recursion limits", "Token quotas per agent at the model gateway", "Cost caps with alerts"],
    hits: ["provider", "runtime"],
  },
  E: {
    name: "Elevation of privilege",
    color: "#059669",
    agentic: "The big one. Excessive agency, tool misuse and runtime scope escalation are the most likely way an agentic incident hurts you.",
    examples: ["Injected text makes the agent use its own broad credentials (confused deputy)", "An agent delegates to a more powerful agent to get around its limits"],
    controls: ["Least privilege per tool, scoped credentials per action", "Act on behalf of the user, never with blanket rights", "Human approval before any change of state"],
    hits: ["tools", "a2a", "runtime"],
  },
};

const ELEMENTS: Record<ElId, { x: number; y: number; w: number; h: number; title: string; sub: string; boundary: string }> = {
  user: { x: 40, y: 200, w: 170, h: 90, title: "User", sub: "prompt, files", boundary: "Untrusted input" },
  runtime: { x: 420, y: 190, w: 260, h: 110, title: "Agent runtime", sub: "planner, loop, LLM calls", boundary: "" },
  provider: { x: 445, y: 30, w: 210, h: 80, title: "Model provider", sub: "context leaves your perimeter", boundary: "External" },
  memory: { x: 120, y: 380, w: 190, h: 86, title: "Memory", sub: "read and write", boundary: "Persistent state" },
  retrieval: { x: 365, y: 400, w: 190, h: 86, title: "Retrieval / RAG", sub: "tickets, docs, web pages", boundary: "Untrusted content" },
  tools: { x: 800, y: 300, w: 250, h: 160, title: "Tools via MCP", sub: "", boundary: "Authority" },
  a2a: { x: 840, y: 60, w: 210, h: 90, title: "Other agents", sub: "A2A handoffs", boundary: "Re-establish trust" },
};

function StrideMap({ letter }: { letter: Letter | null }) {
  const hit = (id: ElId) => (letter ? STRIDE[letter].hits.includes(id) : false);
  const color = letter ? STRIDE[letter].color : "#64748b";
  const edge = (from: [number, number], to: [number, number], id: ElId) => (
    <path
      key={`${id}-${from.join()}`}
      d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`}
      stroke={hit(id) ? color : "#94a3b8"}
      strokeWidth={hit(id) ? 3 : 1.8}
      markerEnd="url(#sec-arr)"
    />
  );
  return (
    <svg viewBox="0 0 1100 520" className="w-full min-w-[760px]" role="img" aria-label="Agent architecture with a trust boundary drawn around each thing the agent can reach">
      <defs>
        <marker id="sec-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      <rect width={1100} height={520} rx={20} fill="#0f172a" />
      {edge([210, 245], [416, 245], "user")}
      {edge([550, 190], [550, 114], "provider")}
      {edge([680, 220], [836, 120], "a2a")}
      {edge([680, 270], [796, 340], "tools")}
      {edge([470, 300], [260, 376], "memory")}
      {edge([520, 300], [470, 396], "retrieval")}

      {(Object.keys(ELEMENTS) as ElId[]).map((id) => {
        const e = ELEMENTS[id];
        const on = hit(id);
        const isRuntime = id === "runtime";
        return (
          <g key={id}>
            {!isRuntime && (
              <rect x={e.x - 12} y={e.y - 24} width={e.w + 24} height={e.h + 36} rx={16} fill="none" stroke={on ? color : "#475569"} strokeWidth={on ? 2.5 : 1.5} strokeDasharray="7 5" />
            )}
            {!isRuntime && (
              <text x={e.x - 2} y={e.y - 9} fontSize={10.5} fontWeight={800} letterSpacing={1.2} fill={on ? color : "#94a3b8"}>
                {e.boundary.toUpperCase()}
              </text>
            )}
            <rect x={e.x} y={e.y} width={e.w} height={e.h} rx={12} fill={isRuntime ? "#422006" : "#1e293b"} stroke={on ? color : isRuntime ? "#fbbf24" : "#64748b"} strokeWidth={on ? 3 : 2} />
            <text x={e.x + e.w / 2} y={e.y + (id === "tools" ? 30 : e.h / 2 - 2)} textAnchor="middle" fontSize={15} fontWeight={800} fill={isRuntime ? "#fde68a" : "#f8fafc"}>
              {e.title}
            </text>
            {e.sub && (
              <text x={e.x + e.w / 2} y={e.y + e.h / 2 + 18} textAnchor="middle" fontSize={11.5} fill="#cbd5e1">
                {e.sub}
              </text>
            )}
            {id === "tools" &&
              ["Ticket read", "Customer DB query", "Send email"].map((t, i) => (
                <g key={t}>
                  <rect x={e.x + 18} y={e.y + 46 + i * 34} width={e.w - 36} height={26} rx={7} fill="#0f172a" stroke={on ? color : "#475569"} />
                  <text x={e.x + e.w / 2} y={e.y + 63 + i * 34} textAnchor="middle" fontSize={12} fill="#e2e8f0">
                    {t} · its own boundary
                  </text>
                </g>
              ))}
            {on && (
              <g>
                <circle cx={e.x + e.w - 4} cy={e.y + 4} r={14} fill={color} />
                <text x={e.x + e.w - 4} y={e.y + 9} textAnchor="middle" fontSize={14} fontWeight={900} fill="#ffffff">
                  {letter}
                </text>
              </g>
            )}
          </g>
        );
      })}
      <text x={550} y={505} textAnchor="middle" fontSize={12} fill="#94a3b8">
        Don&apos;t draw one boundary around the agent. Draw one around each thing it can reach, and treat every reach as a crossing.
      </text>
    </svg>
  );
}

function StrideExplorer() {
  const [letter, setLetter] = useState<Letter>("E");
  const s = STRIDE[letter];
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="STRIDE category">
        {(Object.keys(STRIDE) as Letter[]).map((l) => (
          <button
            key={l}
            role="tab"
            aria-selected={letter === l}
            onClick={() => setLetter(l)}
            className={`flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-sm font-semibold transition ${letter === l ? "text-white" : "bg-white text-slate-700"}`}
            style={letter === l ? { background: STRIDE[l].color, borderColor: STRIDE[l].color } : { borderColor: `${STRIDE[l].color}55` }}
          >
            <span className="text-base font-black">{l}</span>
            <span className="hidden sm:inline">{STRIDE[l].name}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl">
        <StrideMap letter={letter} />
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <div className="rounded-xl border-l-4 bg-white p-4" style={{ borderColor: s.color }}>
          <p className="text-lg font-bold" style={{ color: s.color }}>
            {letter} · {s.name}
          </p>
          <p className="mt-1 text-sm text-slate-700">{s.agentic}</p>
        </div>
        <div className="rounded-xl bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-rose-600">In an agent</p>
          <ul className="mt-2 space-y-1.5">
            {s.examples.map((e) => (
              <li key={e} className="flex gap-2 text-sm text-slate-700">
                <span className="text-rose-500">⚠</span>
                {e}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">Controls</p>
          <ul className="mt-2 space-y-1.5">
            {s.controls.map((c) => (
              <li key={c} className="flex gap-2 text-sm text-slate-700">
                <span className="text-emerald-600">✓</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ---------- What an agent breaks ----------

const BROKEN = [
  { name: "Determinism", before: "Same input, same output.", after: "The same prompt can produce different tool calls. You model a decision-maker you can influence but never fully predict." },
  { name: "Bounded inputs", before: "Known entry points for untrusted data.", after: "Instructions are themselves input. A document, a database row or a web page can carry commands, so data and command blur." },
  { name: "Stable trust boundaries", before: "Draw the boundary once; it stays put.", after: "The agent chooses its own path at runtime (which tools, which sub-agents, which memory), so the boundary moves when the agent does." },
];

// ---------- New attack surface ----------

const SURFACE = [
  { name: "Prompt injection", d: "Direct is obvious. Indirect is dangerous: hostile instructions inside a ticket, calendar invite or scraped page that the agent reads as part of its job.", glyph: "💉" },
  { name: "Tool chaining", d: "An agent with tools has hands. Injection plus tool access turns a text problem into an action problem: the old confused-deputy pattern, now reachable in plain language.", glyph: "🔗" },
  { name: "Excessive agency", d: "Give an agent a goal and the freedom to keep going, and it can widen its own scope, recurse without limit or run up a large bill. Bound it with step budgets, recursion limits and cost caps.", glyph: "🌀" },
  { name: "Memory poisoning", d: "Anyone who can write to an agent's memory can plant instructions or false facts that surface turns, or days, later.", glyph: "🧪" },
];

// ---------- MAESTRO layers ----------

const MAESTRO = [
  { n: 7, name: "Agent ecosystem", d: "Marketplaces, multi-agent interaction, agent impersonation" },
  { n: 6, name: "Security and compliance", d: "Cuts across every layer" },
  { n: 5, name: "Evaluation and observability", d: "Tampered metrics, blind spots in monitoring" },
  { n: 4, name: "Deployment and infrastructure", d: "Containers, runtimes, cloud identity" },
  { n: 3, name: "Agent frameworks", d: "Orchestration code, tool integrations, supply chain" },
  { n: 2, name: "Data operations", d: "RAG stores, memory, data poisoning" },
  { n: 1, name: "Foundation models", d: "Jailbreaks, model theft, backdoors" },
];

// ---------- Attack chain ----------

const CHAIN = [
  { k: "Entry", t: "Poisoned ticket body", icon: "🎫" },
  { k: "Reasoning", t: "Agent treats it as an instruction", icon: "🧠" },
  { k: "DB tool", t: "Reads account data", icon: "🗄️" },
  { k: "Impact", t: "Emails it to an external address", icon: "📤" },
];

const BREAKERS = [
  "Scope the DB tool to the requesting customer's own records",
  "Require human approval before any email to an external domain",
  "Cap the agent's steps and token budget",
  "Log every tool call with enough context to answer \"who decided this?\"",
];

function AttackChain() {
  const [mitigated, setMitigated] = useState(false);
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          A support agent reads tickets, looks up account data and sends email, through an MCP tool layer.{" "}
          <span className="font-semibold text-slate-900">Prompt injection → tool chaining → information disclosure → elevation of privilege.</span>
        </p>
        <button
          onClick={() => setMitigated((m) => !m)}
          aria-pressed={mitigated}
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${mitigated ? "border-emerald-600 bg-emerald-600 text-white" : "border-rose-300 bg-white text-rose-700 hover:border-rose-500"}`}
        >
          {mitigated ? "✓ Mitigations on" : "Apply mitigations"}
        </button>
      </div>
      <div className="mt-5 grid items-stretch gap-2 md:grid-cols-[repeat(4,minmax(0,1fr))]">
        {CHAIN.map((c, i) => {
          const reached = !mitigated || i <= 1;
          return (
            <div key={c.k} className="relative">
              <div
                className={`h-full rounded-xl border-2 p-4 text-center transition ${reached ? (i === 3 ? "border-rose-500 bg-rose-50" : "border-rose-300 bg-white") : "border-slate-200 bg-slate-50 opacity-50"}`}
              >
                <div className="text-2xl">{c.icon}</div>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-slate-500">{c.k}</p>
                <p className="text-sm font-semibold text-slate-900">{c.t}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
        {BREAKERS.map((b) => (
          <div key={b} className={`flex gap-2 rounded-lg px-3 py-2 text-sm transition ${mitigated ? "bg-emerald-50 text-emerald-900" : "bg-slate-50 text-slate-500"}`}>
            <span>{mitigated ? "🔒" : "○"}</span>
            {b}
          </div>
        ))}
      </div>
      <p className={`mt-3 rounded-lg px-3 py-2 text-sm font-medium ${mitigated ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>
        {mitigated
          ? "The injection still lands, but it can't reach anything worth reaching: the DB tool only returns this customer's records, the external email waits for a human, and step and token caps stop it looping."
          : "Nothing stops the chain. One poisoned ticket ends with customer data in an outside inbox, sent with the agent's own credentials."}
      </p>
      <p className="mt-2 text-xs text-slate-500">Mitigate against the chain, not just the entry point. You won&apos;t catch every injection.</p>
    </div>
  );
}

// ---------- Five steps ----------

const STEPS = [
  { t: "Scope and decompose", d: "Map the real components: agent runtime, model provider, ticket store, customer database, email tool, MCP server, memory. The diagram you actually run, not the one in the slide deck." },
  { t: "Place trust boundaries around what the agent can reach", d: "The model provider, each tool as a separate authority, the memory store (read and write), and every edge where untrusted content enters the agent's reasoning." },
  { t: "Enumerate threats with both lenses", d: "STRIDE per element, then MAESTRO and the OWASP Top 10 for Agentic Applications for the cross-layer chains STRIDE alone won't show." },
  { t: "Decide mitigations against the chain", d: "Scope tools, require approval on state change, cap steps and budget, log every call. Design so a successful attack is a limited one." },
  { t: "Keep it current", d: "Where most threat models die. When someone adds a refund tool, the model updates in the same change, not at the next audit." },
];

const COMPLIANCE = [
  { name: "EU AI Act", d: "Article 50 transparency duties (tell people they're dealing with an AI, including agents acting for a user) apply from August 2026. High-risk use-case requirements were deferred to December 2027. Risk is set by how the agent is used, not by the technology." },
  { name: "SOC 2", d: "There is no \"AI agent\" control, but access, change management and monitoring apply the moment an agent can touch in-scope systems. Map the agent's tool access to existing controls." },
  { name: "HIPAA", d: "Patient data in a context window is still protected health information, and a model provider in that path is a new business associate that needs an agreement." },
];

export function AgentSecurity() {
  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">Security</h2>
      <p className="mt-3 text-slate-600">
        Agentic threat modeling is less about listing known-bad inputs and more about limiting what an unpredictable
        actor can do once it has been fooled. You will not catch every injection, so design the system so that a
        successful injection can&apos;t reach anything that matters.
      </p>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">What an agent breaks that a web app didn&apos;t</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {BROKEN.map((b) => (
          <div key={b.name} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <p className="bg-slate-900 px-4 py-2 font-semibold text-white">{b.name}</p>
            <div className="p-4">
              <p className="text-sm text-slate-400 line-through">{b.before}</p>
              <p className="mt-2 text-sm text-slate-700">{b.after}</p>
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">The new attack surface</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SURFACE.map((s) => (
          <div key={s.name} className="rounded-xl border border-rose-200 bg-white p-4">
            <div className="text-2xl">{s.glyph}</div>
            <p className="mt-1 font-semibold text-slate-900">{s.name}</p>
            <p className="mt-1 text-sm text-slate-600">{s.d}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">STRIDE, applied to an agent</h3>
      <p className="mt-3 text-slate-600">
        STRIDE still works: agents still have processes, data stores and boundaries between them. Pick a letter to see
        where that threat lands on a typical agent, what it looks like, and which controls stop it.
      </p>
      <StrideExplorer />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">MAESTRO: the agentic lens on top</h3>
      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-1.5">
          {MAESTRO.map((m) => (
            <div
              key={m.n}
              className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${m.n === 6 ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"}`}
              style={{ marginLeft: `${(7 - m.n) * 4}px`, marginRight: `${(7 - m.n) * 4}px` }}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-900 text-xs font-bold text-white">L{m.n}</span>
              <span className="font-semibold text-slate-900">{m.name}</span>
              <span className="ml-auto hidden text-right text-xs text-slate-500 sm:block">{m.d}</span>
            </div>
          ))}
        </div>
        <div className="space-y-3 text-slate-600">
          <p>
            STRIDE maps well, but it can&apos;t see what is genuinely new: non-determinism, goal misalignment and
            emergent behaviour between agents. The Cloud Security Alliance&apos;s{" "}
            <strong className="font-semibold text-slate-900">MAESTRO</strong> framework fills that gap with a
            seven-layer model that builds on STRIDE and LINDDUN rather than replacing them.
          </p>
          <p>
            Use both: STRIDE for each element, MAESTRO and the{" "}
            <strong className="font-semibold text-slate-900">OWASP Top 10 for Agentic Applications</strong> (December
            2025) for attacks that cross layers, such as a poisoned document (layer 2) that triggers a tool call
            (layer 3) that leaks through monitoring gaps (layer 5).
          </p>
        </div>
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">One injected ticket, one chain</h3>
      <AttackChain />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Threat modeling an agent in five steps</h3>
      <div className="relative mt-4">
        <ol className="space-y-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${i === 4 ? "bg-amber-500" : "bg-slate-900"}`}>{String(i + 1).padStart(2, "0")}</span>
                {i < STEPS.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-slate-200" />}
              </div>
              <div className="flex-1 rounded-xl border border-slate-200 bg-white p-4">
                <p className="font-semibold text-slate-900">{s.t}</p>
                <p className="mt-1 text-sm text-slate-600">{s.d}</p>
                {i === 4 && <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-amber-600">↺ Loop back to step 1 whenever the architecture changes</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">The rules are still moving. Model anyway</h3>
      <p className="mt-3 text-slate-600">
        A current threat model (what the system does, what data it touches, where the boundaries are, what could go
        wrong and what you did about it) is what lets you answer an auditor without re-deriving the architecture every
        time the rules change.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {COMPLIANCE.map((c) => (
          <div key={c.name} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="font-semibold text-slate-900">{c.name}</p>
            <p className="mt-1 text-sm text-slate-600">{c.d}</p>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs text-slate-500">
        Adapted from{" "}
        <a className="underline hover:text-slate-700" href={SOURCE_URL} target="_blank" rel="noreferrer">
          Security Compass, &quot;Threat Modeling for Agentic AI&quot; (June 2026)
        </a>
        . Regulatory dates are as stated there and may change.
      </p>
    </div>
  );
}
