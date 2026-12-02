// Agentic design principles: choosing use cases, point-to-point vs event-driven architecture,
// agents organised like a team, where logic lives (with message contracts and the prompt stack),
// and anti-patterns plus the path to production. Ideas adapted from Solace's "Principles of
// Agentic Design", redrawn and rewritten; vendor-neutral.
import { useState, type ReactNode } from "react";

export const SOLACE_URL = "https://solace.com/wp/principles-agentic-design/";

function Section({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-3 text-slate-600">{intro}</p>
      {children}
    </div>
  );
}

function Arrowhead({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
      </marker>
    </defs>
  );
}

// ---------- 1. Choosing use cases ----------

type Zone = "small" | "gold" | "risky";

const USE_CASES: { x: number; y: number; label: string; zone: Zone; left?: boolean }[] = [
  { x: 150, y: 330, label: "Meeting notes", zone: "small" },
  { x: 240, y: 270, label: "Internal FAQ bot", zone: "small" },
  { x: 450, y: 310, label: "IT ticket triage", zone: "gold" },
  { x: 600, y: 255, label: "Invoice exceptions", zone: "gold" },
  { x: 470, y: 195, label: "Sales research briefs", zone: "gold" },
  { x: 790, y: 185, label: "Contract review assist", zone: "gold", left: true },
  { x: 470, y: 102, label: "Autonomous payments", zone: "risky" },
  { x: 830, y: 62, label: "Medical diagnosis", zone: "risky", left: true },
];

const ZONE_COLOR: Record<Zone, string> = { small: "#94a3b8", gold: "#059669", risky: "#dc2626" };

function GoldilocksChart() {
  return (
    <svg viewBox="0 0 900 430" className="w-full min-w-[640px]" role="img" aria-label="Use cases plotted by business value and risk: low-value ones are too small to matter, existential-risk ones are too risky to start, and the Goldilocks zone sits between">
      <Arrowhead id="gl-arrow" />
      <rect width={900} height={430} rx={20} fill="#f8fafc" />
      {/* zones */}
      <rect x={80} y={30} width={250} height={350} fill="#e2e8f0" opacity={0.6} />
      <rect x={330} y={30} width={540} height={100} fill="#fee2e2" />
      <rect x={330} y={130} width={540} height={250} fill="#d1fae5" />
      <text x={205} y={56} textAnchor="middle" fontSize={13} fontWeight={800} fill="#475569">TOO SMALL TO MATTER</text>
      <text x={205} y={74} textAnchor="middle" fontSize={11} fill="#64748b">nobody notices if it works</text>
      <text x={600} y={56} textAnchor="middle" fontSize={13} fontWeight={800} fill="#b91c1c">TOO RISKY TO START</text>
      <text x={600} y={74} textAnchor="middle" fontSize={11} fill="#b91c1c">a failure could hurt the business</text>
      <text x={600} y={362} textAnchor="middle" fontSize={15} fontWeight={900} letterSpacing={2} fill="#047857">GOLDILOCKS ZONE</text>
      {/* axes */}
      <path d="M80 380 H870" stroke="#334155" strokeWidth={2} markerEnd="url(#gl-arrow)" />
      <path d="M80 380 V30" stroke="#334155" strokeWidth={2} markerEnd="url(#gl-arrow)" />
      <text x={475} y={410} textAnchor="middle" fontSize={12} fontWeight={700} fill="#334155">Business value if it works →</text>
      <text x={40} y={205} textAnchor="middle" fontSize={12} fontWeight={700} fill="#334155" transform="rotate(-90 40 205)">Risk if it goes wrong →</text>
      {USE_CASES.map((u) => (
        <g key={u.label}>
          <circle cx={u.x} cy={u.y} r={8} fill={ZONE_COLOR[u.zone]} stroke="#ffffff" strokeWidth={2} />
          <text x={u.left ? u.x - 14 : u.x + 14} y={u.y + 4} textAnchor={u.left ? "end" : "start"} fontSize={12} fontWeight={600} fill="#0f172a">
            {u.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

const APPROACHES = [
  {
    t: "Top-down",
    d: "Leaders pick a strategic process and redesign it around agents.",
    good: "Big impact and sponsorship.",
    risk: "Slow, and easy to aim at something too risky first.",
  },
  {
    t: "Bottom-up",
    d: "Teams automate the tasks they know are painful, often reusing agents already in SaaS tools.",
    good: "Fast wins and real demand.",
    risk: "Scattered agents, duplicated effort, no shared standards.",
  },
  {
    t: "Balanced (recommended)",
    d: "A central team sets the platform, identity and contracts; business teams bring use cases from the Goldilocks zone.",
    good: "Speed with consistency.",
    risk: "Needs a clear owner for the shared platform.",
  },
];

export function DesignUseCases() {
  return (
    <Section
      title="Choosing the first use cases"
      intro="Most agent projects that stall picked the wrong problem, not the wrong model. Start where success is visible and failure is survivable."
    >
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
        <GoldilocksChart />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {APPROACHES.map((a) => (
          <div key={a.t} className={`rounded-xl border-2 bg-white p-4 ${a.t.startsWith("Balanced") ? "border-emerald-400" : "border-slate-200"}`}>
            <p className="font-semibold text-slate-900">{a.t}</p>
            <p className="mt-1 text-sm text-slate-600">{a.d}</p>
            <p className="mt-2 text-sm text-emerald-700">
              <span className="font-semibold">+ </span>
              {a.good}
            </p>
            <p className="text-sm text-amber-700">
              <span className="font-semibold">− </span>
              {a.risk}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-6 text-sm font-semibold text-slate-900">Where the effort really goes</p>
      <div className="mt-2 flex h-14 overflow-hidden rounded-xl text-sm font-semibold text-white">
        <div className="flex w-1/5 items-center justify-center bg-violet-600 px-2 text-center">20% the AI</div>
        <div className="flex w-4/5 items-center justify-center bg-sky-600 px-2 text-center">
          80% data integration: access, quality, permissions, events, APIs, identity
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        A widely quoted rule of thumb rather than a measured figure, but the point holds: budget most of the time for
        getting the right data to the agent safely.
      </p>
    </Section>
  );
}

// ---------- 2. Architecture: point-to-point or event-driven ----------

function ringPos(i: number, n: number, cx: number, cy: number, r: number) {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function TopologyPanel({ n, kind }: { n: number; kind: "p2p" | "broker" }) {
  const cx = 200;
  const cy = 165;
  const pts = Array.from({ length: n }, (_, i) => ringPos(i, n, cx, cy, 120));
  const links = kind === "p2p" ? (n * (n - 1)) / 2 : n;
  const color = kind === "p2p" ? "#dc2626" : "#0d9488";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <div className="flex items-baseline justify-between">
        <p className="font-semibold text-slate-900">{kind === "p2p" ? "Point-to-point" : "Event-driven (broker)"}</p>
        <p className="text-sm font-bold" style={{ color }}>
          {links} connections
        </p>
      </div>
      <svg viewBox="0 0 400 330" className="mt-1 w-full" aria-hidden="true">
        {kind === "p2p"
          ? pts.flatMap((a, i) => pts.slice(i + 1).map((b, j) => <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeOpacity={0.45} strokeWidth={1.8} />))
          : pts.map((a, i) => <line key={i} x1={a.x} y1={a.y} x2={cx} y2={cy} stroke={color} strokeWidth={2.2} />)}
        {kind === "broker" && (
          <g>
            <rect x={cx - 52} y={cy - 24} width={104} height={48} rx={12} fill="#ccfbf1" stroke={color} strokeWidth={2} />
            <text x={cx} y={cy - 2} textAnchor="middle" fontSize={13} fontWeight={800} fill="#134e4a">Broker</text>
            <text x={cx} y={cy + 14} textAnchor="middle" fontSize={10} fill="#0f766e">topics · queues</text>
          </g>
        )}
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={20} fill="#ffffff" stroke="#334155" strokeWidth={2} />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0f172a">A{i + 1}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

type TreeNode = { q: string; options: { a: string; next: TreeNode | Leaf }[] };
type Leaf = { result: string; why: string; color: string };

const TREE: TreeNode = {
  q: "How many agents need to talk to each other?",
  options: [
    { a: "One agent, or a fixed few", next: { result: "Single agent with tools, or a simple orchestrator", why: "Direct calls are fine. Don't add a broker you don't need yet.", color: "#0284c7" } },
    {
      a: "Many, and the number will grow",
      next: {
        q: "Does the caller need the answer inside the same request?",
        options: [
          {
            a: "Yes, within seconds",
            next: {
              q: "Is the set of agents small and stable?",
              options: [
                { a: "Yes", next: { result: "Point-to-point through a gateway", why: "Synchronous A2A or REST calls, with the gateway handling identity, limits and routing.", color: "#7c3aed" } },
                { a: "No", next: { result: "Request/reply over a broker", why: "Callers still wait for an answer, but agents can be added, scaled or replaced without rewiring.", color: "#0d9488" } },
              ],
            },
          },
          { a: "No: long-running, fan-out, many listeners", next: { result: "Event-driven through a broker", why: "Agents publish events and react to them. Natural for slow tasks, retries, many consumers and replay.", color: "#0d9488" } },
        ],
      },
    },
  ],
};

function isLeaf(n: TreeNode | Leaf): n is Leaf {
  return "result" in n;
}

function DecisionTree() {
  const [path, setPath] = useState<number[]>([]);
  let node: TreeNode | Leaf = TREE;
  const crumbs: { q: string; a: string }[] = [];
  for (const i of path) {
    if (isLeaf(node)) break;
    crumbs.push({ q: node.q, a: node.options[i].a });
    node = node.options[i].next;
  }
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Decision tree</p>
        {path.length > 0 && (
          <button type="button" onClick={() => setPath([])} className="text-sm font-semibold text-slate-500 hover:text-slate-900">
            Start again ↺
          </button>
        )}
      </div>
      <ol className="mt-3 space-y-2">
        {crumbs.map((c, i) => (
          <li key={i} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">{i + 1}</span>
            <span className="text-slate-500">{c.q}</span>
            <span className="rounded-full bg-slate-900 px-3 py-0.5 font-semibold text-white">{c.a}</span>
          </li>
        ))}
      </ol>
      {isLeaf(node) ? (
        <div className="mt-3 rounded-xl border-2 p-4" style={{ borderColor: node.color }}>
          <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: node.color }}>Recommended</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{node.result}</p>
          <p className="mt-1 text-sm text-slate-600">{node.why}</p>
        </div>
      ) : (
        <div className="mt-3">
          <p className="font-semibold text-slate-900">{node.q}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {node.options.map((o, i) => (
              <button
                key={o.a}
                type="button"
                onClick={() => setPath([...path, i])}
                className="rounded-xl border-2 border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-900"
              >
                {o.a}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const TRADEOFFS: [string, string, string][] = [
  ["Latency for one call", "Lowest: a direct call", "A small hop through the broker"],
  ["Simplicity to start", "Simple", "One more platform to run"],
  ["Adding a new agent", "Wire it to everyone who needs it", "Subscribe it to the right topics"],
  ["One agent is down", "Callers fail or retry themselves", "Messages wait in the queue"],
  ["Many listeners for one event", "Caller must call each one", "Publish once, many receive"],
  ["Audit and replay", "Rebuild from logs", "Replay the event stream"],
  ["Tracing a request", "Easy: one call chain", "Needs correlation IDs on every message"],
];

export function DesignArchitecture() {
  const [n, setN] = useState(5);
  return (
    <Section
      title="Architecture: point-to-point or event-driven"
      intro="Most of the complexity in a multi-agent system is in how the agents talk to each other, not in the agents themselves. Pick the communication style first."
    >
      <div className="mt-4 flex items-center gap-3">
        <label htmlFor="agent-count" className="text-sm font-semibold text-slate-900">
          Number of agents: {n}
        </label>
        <input id="agent-count" type="range" min={3} max={9} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-48 accent-slate-900" />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <TopologyPanel n={n} kind="p2p" />
        <TopologyPanel n={n} kind="broker" />
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Point-to-point connections grow with the square of the number of agents (n × (n − 1) ÷ 2); a broker keeps it to
        one connection per agent.
      </p>

      <DecisionTree />

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <thead>
            <tr className="text-left">
              <th className="border-b border-slate-200 p-2 text-slate-500" />
              <th className="border-b border-slate-200 p-2 font-semibold text-violet-700">Point-to-point</th>
              <th className="border-b border-slate-200 p-2 font-semibold text-teal-700">Event-driven</th>
            </tr>
          </thead>
          <tbody>
            {TRADEOFFS.map(([q, a, b]) => (
              <tr key={q}>
                <td className="border-b border-slate-100 p-2 font-semibold text-slate-900">{q}</td>
                <td className="border-b border-slate-100 p-2 text-slate-600">{a}</td>
                <td className="border-b border-slate-100 p-2 text-slate-600">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Neither is always right. Many systems use both: synchronous calls through the gateway for interactive requests,
        and events for long-running work.
      </p>
    </Section>
  );
}

// ---------- 3. Agents as a team ----------

const MAPPING: [string, string][] = [
  ["Job description", "Agent card: skills, inputs, outputs"],
  ["Manager", "Orchestrator that plans and assigns work"],
  ["Delegated authority", "Scoped credentials, acting on behalf of a user"],
  ["Company policy", "Guardrails shared by every agent"],
  ["Email and meetings", "Asynchronous messages and events"],
  ["Performance review", "Evaluations and human-in-the-loop checks"],
  ["Staff directory", "Agent registry"],
  ["Need-to-know", "Each agent sees only the context its task needs"],
];

type Structure = "flat" | "functional" | "divisional" | "matrix";

const STRUCTURES: Record<Structure, { label: string; when: string; risk: string }> = {
  flat: { label: "Flat (swarm)", when: "A few peer agents brainstorming or debating; quick experiments.", risk: "No one owns the outcome; loops and duplicated work as it grows." },
  functional: { label: "Functional", when: "Agents grouped by skill (research, data, writing) and shared across the business.", risk: "Specialists get pulled in many directions; business context is thin." },
  divisional: { label: "Divisional", when: "Each business area (sales, support, finance) has its own complete set of agents.", risk: "Duplicated capabilities and drift between divisions." },
  matrix: { label: "Matrix", when: "Large estates: shared specialist agents, configured per business area.", risk: "Two lines of control; needs clear contracts and a registry." },
};

const C = { orch: "#4f46e5", a: "#0284c7", b: "#7c3aed", c: "#0d9488", ink: "#0f172a" };

function Box({ x, y, w = 120, h = 40, label, color, sub }: { x: number; y: number; w?: number; h?: number; label: string; color: string; sub?: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={10} fill="#ffffff" stroke={color} strokeWidth={2} />
      <text x={x} y={sub ? y - 2 : y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={C.ink}>{label}</text>
      {sub && <text x={x} y={y + 13} textAnchor="middle" fontSize={10} fill="#64748b">{sub}</text>}
    </g>
  );
}

function Line({ x1, y1, x2, y2, dash }: { x1: number; y1: number; x2: number; y2: number; dash?: boolean }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth={2} strokeDasharray={dash ? "5 4" : undefined} />;
}

function StructureDiagram({ s }: { s: Structure }) {
  const groups = [
    { name: "Research", color: C.a },
    { name: "Data", color: C.b },
    { name: "Writing", color: C.c },
  ];
  const divisions = ["Sales", "Support", "Finance"];
  return (
    <svg viewBox="0 0 900 300" className="w-full min-w-[640px]" role="img" aria-label={`${STRUCTURES[s].label} agent structure`}>
      <rect width={900} height={300} rx={20} fill="#f8fafc" />
      {s === "flat" &&
        (() => {
          const pts = Array.from({ length: 6 }, (_, i) => ringPos(i, 6, 450, 150, 110));
          return (
            <g>
              {pts.flatMap((a, i) => pts.slice(i + 1).map((b, j) => <Line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} dash />))}
              {pts.map((p, i) => (
                <Box key={i} x={p.x} y={p.y} w={96} label={`Agent ${i + 1}`} color={[C.a, C.b, C.c][i % 3]} />
              ))}
              <text x={450} y={155} textAnchor="middle" fontSize={11} fill="#64748b">no manager</text>
            </g>
          );
        })()}
      {s === "functional" && (
        <g>
          <Box x={450} y={45} w={170} label="Orchestrator" sub="plans and assigns" color={C.orch} />
          {groups.map((g, gi) => {
            const gx = 180 + gi * 270;
            return (
              <g key={g.name}>
                <Line x1={450} y1={65} x2={gx} y2={115} />
                <Box x={gx} y={135} w={170} label={`${g.name} team`} color={g.color} />
                {[0, 1].map((k) => (
                  <g key={k}>
                    <Line x1={gx} y1={155} x2={gx - 50 + k * 100} y2={205} />
                    <Box x={gx - 50 + k * 100} y={225} w={92} label={`${g.name} ${k + 1}`} color={g.color} />
                  </g>
                ))}
              </g>
            );
          })}
          <text x={450} y={285} textAnchor="middle" fontSize={11} fill="#64748b">grouped by what the agent can do; shared across the business</text>
        </g>
      )}
      {s === "divisional" && (
        <g>
          <Box x={450} y={45} w={170} label="Orchestrator" sub="routes by business area" color={C.orch} />
          {divisions.map((d, di) => {
            const dx = 180 + di * 270;
            return (
              <g key={d}>
                <Line x1={450} y1={65} x2={dx} y2={115} />
                <Box x={dx} y={135} w={170} label={`${d} division`} color="#334155" />
                {groups.map((g, k) => (
                  <g key={g.name}>
                    <Line x1={dx} y1={155} x2={dx - 80 + k * 80} y2={205} />
                    <Box x={dx - 80 + k * 80} y={225} w={74} label={g.name} color={g.color} />
                  </g>
                ))}
              </g>
            );
          })}
          <text x={450} y={285} textAnchor="middle" fontSize={11} fill="#64748b">each business area owns a full set of agents</text>
        </g>
      )}
      {s === "matrix" && (
        <g>
          {groups.map((g, gi) => (
            <Box key={g.name} x={330 + gi * 200} y={40} w={150} label={`${g.name} lead`} sub="how it's done" color={g.color} />
          ))}
          {divisions.map((d, di) => (
            <Box key={d} x={110} y={115 + di * 65} w={150} label={`${d} lead`} sub="what it's for" color="#334155" />
          ))}
          {divisions.map((d, di) =>
            groups.map((g, gi) => {
              const x = 330 + gi * 200;
              const y = 115 + di * 65;
              return (
                <g key={`${d}-${g.name}`}>
                  <Line x1={x} y1={60} x2={x} y2={y - 18} dash />
                  <Line x1={185} y1={y} x2={x - 60} y2={y} dash />
                  <Box x={x} y={y} w={120} h={36} label={`${g.name} · ${d}`} color={g.color} />
                </g>
              );
            }),
          )}
        </g>
      )}
    </svg>
  );
}

export function DesignAgentTeam() {
  const [s, setS] = useState<Structure>("functional");
  return (
    <Section
      title="Design agents like a team"
      intro="A multi-agent system behaves like an organisation. Each agent needs a role, a scope, the right access, someone it reports to and rules for working with others. Ideas that already work for people translate directly."
    >
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {MAPPING.map(([org, agent]) => (
          <div key={org} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
            <span className="w-36 shrink-0 font-semibold text-slate-900">{org}</span>
            <span className="text-indigo-400">→</span>
            <span className="text-slate-600">{agent}</span>
          </div>
        ))}
      </div>

      <p className="mt-6 text-sm font-semibold text-slate-900">Four ways to organise agents</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {(Object.keys(STRUCTURES) as Structure[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setS(k)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${s === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
          >
            {STRUCTURES[k].label}
          </button>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200">
        <StructureDiagram s={s} />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          <span className="font-semibold">Use when: </span>
          {STRUCTURES[s].when}
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <span className="font-semibold">Watch: </span>
          {STRUCTURES[s].risk}
        </div>
      </div>
    </Section>
  );
}

// ---------- 4. Where logic lives, contracts and context ----------

type LayerId = "gateway" | "orchestrator" | "agent" | "tool";

const LOGIC: { id: LayerId; name: string; color: string; one: string; yes: string[]; no: string[] }[] = [
  {
    id: "gateway",
    name: "Gateway",
    color: "#4f46e5",
    one: "The front door for people and other systems",
    yes: ["Authentication and authorisation", "Protocol translation (REST, chat, events, A2A)", "Rate limits, cost limits, response formatting"],
    no: ["Business decisions", "Task planning"],
  },
  {
    id: "orchestrator",
    name: "Orchestrator",
    color: "#7c3aed",
    one: "Plans the work and keeps track of it",
    yes: ["Breaking a goal into steps", "Choosing which agent does each step", "Tracking state, retries and human approvals"],
    no: ["Doing the specialist work itself", "Holding credentials for every system"],
  },
  {
    id: "agent",
    name: "Agent",
    color: "#0284c7",
    one: "Reasons within one domain",
    yes: ["Judgement inside its role", "Deciding which of its tools to use", "Explaining what it did"],
    no: ["Calculations, validation or rules that must always give the same answer", "Knowledge of other agents' internals"],
  },
  {
    id: "tool",
    name: "Tool",
    color: "#0d9488",
    one: "Does one thing, the same way, every time",
    yes: ["API calls, queries, calculations", "Input validation and business rules", "Least-privilege access to one system"],
    no: ["Free-text reasoning", "Deciding whether it should run"],
  },
];

const PROMPT_STACK = [
  { t: "Policy", d: "Organisation-wide rules and guardrails, the same for every agent", change: "rarely", color: "#334155" },
  { t: "Role", d: "This agent's job: its agent card, instructions and tools", change: "per release", color: "#4f46e5" },
  { t: "Context", d: "Only what this task needs: retrieved documents, state, prior steps", change: "per task", color: "#0284c7" },
  { t: "Request", d: "The message from the user or the upstream agent", change: "every call", color: "#0d9488" },
];

const CONTRACT = `{
  "type": "invoice.exception.raised",
  "schemaVersion": "2.1",
  "id": "evt-81f2",
  "correlationId": "case-4410",
  "onBehalfOf": "user:a.lee",
  "payload": {
    "invoiceId": "INV-2291",
    "reason": "amount_mismatch",
    "amount": 1840.00,
    "currency": "EUR"
  }
}`;

export function DesignLogic() {
  const [sel, setSel] = useState<LayerId>("agent");
  const layer = LOGIC.find((l) => l.id === sel)!;
  return (
    <Section
      title="Where logic lives: contracts and context"
      intro="Give agents autonomy inside clear limits, and make them collaborate through explicit contracts. The first decision is which layer each piece of logic belongs in."
    >
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          {LOGIC.map((l, i) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setSel(l.id)}
              className={`flex w-full items-center gap-3 rounded-xl border-2 bg-white px-4 py-3 text-left transition ${sel === l.id ? "shadow-md" : "border-slate-200 hover:border-slate-400"}`}
              style={{ borderColor: sel === l.id ? l.color : undefined, marginLeft: `${i * 4}%`, width: `${100 - i * 4}%` }}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white" style={{ background: l.color }}>
                {i + 1}
              </span>
              <span>
                <span className="block font-semibold text-slate-900">{l.name}</span>
                <span className="block text-xs text-slate-500">{l.one}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="rounded-2xl border-2 bg-white p-4" style={{ borderColor: layer.color }}>
          <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: layer.color }}>{layer.name}</p>
          <p className="mt-3 text-sm font-semibold text-emerald-700">Belongs here</p>
          <ul className="mt-1 space-y-1 text-sm text-slate-700">
            {layer.yes.map((y) => (
              <li key={y}>✓ {y}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm font-semibold text-rose-700">Doesn&apos;t</p>
          <ul className="mt-1 space-y-1 text-sm text-slate-700">
            {layer.no.map((y) => (
              <li key={y}>✗ {y}</li>
            ))}
          </ul>
          <p className="mt-4 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
            Rule of thumb: if it must give the same answer every time, it belongs in a tool, not in a prompt.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">A message contract between agents</p>
          <pre className="mt-2 overflow-x-auto rounded-2xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">{CONTRACT}</pre>
          <ul className="mt-2 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
            <li>• Typed: a named event, not free text</li>
            <li>• Versioned: consumers can upgrade safely</li>
            <li>• Validated at the boundary</li>
            <li>• Carries identity and a correlation ID</li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">The prompt stack: four layers, changing at different speeds</p>
          <div className="mt-2 space-y-2">
            {PROMPT_STACK.map((p) => (
              <div key={p.t} className="flex items-stretch overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex w-24 shrink-0 items-center justify-center text-sm font-bold text-white" style={{ background: p.color }}>
                  {p.t}
                </div>
                <div className="flex-1 p-3 text-sm text-slate-600">{p.d}</div>
                <div className="flex w-24 shrink-0 items-center justify-center border-l border-slate-100 text-xs font-semibold text-slate-500">{p.change}</div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Keep the top layers stable so they can be cached and reviewed, and keep the context layer small: give each
            agent a need-to-know slice, never the whole shared history.
          </p>
        </div>
      </div>
    </Section>
  );
}

// ---------- 5. Anti-patterns and the path to production ----------

const ANTI: { bad: string; badD: string; good: string; goodD: string }[] = [
  { bad: "The monolithic agent", badD: "One agent with fifty tools and a giant prompt", good: "Specialised agents", goodD: "Small roles, few tools each, an orchestrator on top" },
  { bad: "Global shared context", badD: "Every agent sees every message and document", good: "Scoped context", goodD: "Need-to-know slices passed through contracts" },
  { bad: "Point-to-point sprawl", badD: "Every agent wired directly to every other", good: "A gateway or broker", goodD: "One connection per agent, routing in one place" },
  { bad: "Schema anarchy", badD: "Free-text messages that change without notice", good: "Versioned contracts", goodD: "Typed messages, a schema registry, validation" },
  { bad: "Security as an afterthought", badD: "Shared keys added once the demo works", good: "Secure by default", goodD: "Agent identity, least privilege and on-behalf-of from day one" },
];

const PATH = [
  { t: "Pick", d: "A Goldilocks use case with a clear owner" },
  { t: "Prototype", d: "One agent and a few tools" },
  { t: "Contract", d: "Message schemas, identity, guardrails" },
  { t: "Evaluate", d: "Test sets, red teaming, cost per task" },
  { t: "Pilot", d: "Real users, human approval on actions" },
  { t: "Scale", d: "Autoscaling, more agents, a registry" },
  { t: "Operate", d: "Tracing, drift, budgets, review cycles" },
];

const CHECKLIST = [
  "Each agent has an owner, a role and an agent card",
  "Deterministic logic lives in tools, not prompts",
  "Messages between agents are typed and versioned",
  "Every call carries the agent's identity and the user it acts for",
  "Tools use least-privilege, scoped credentials",
  "Irreversible actions need human approval",
  "Steps, tokens and cost are capped per task",
  "Every tool call is traced with a correlation ID",
  "An evaluation set runs before every release",
  "The threat model is updated when a tool is added",
];

export function DesignProduction() {
  const [done, setDone] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  return (
    <Section title="Anti-patterns and the path to production" intro="The same few mistakes appear in most stalled agent projects. Each has a well-understood fix.">
      <div className="mt-4 space-y-2">
        {ANTI.map((a) => (
          <div key={a.bad} className="grid items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
              <p className="text-sm font-semibold text-rose-800">✗ {a.bad}</p>
              <p className="text-xs text-rose-700">{a.badD}</p>
            </div>
            <span className="hidden text-xl font-bold text-slate-400 sm:block">→</span>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <p className="text-sm font-semibold text-emerald-800">✓ {a.good}</p>
              <p className="text-xs text-emerald-700">{a.goodD}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm font-semibold text-slate-900">The path to production</p>
      <div className="mt-3 overflow-x-auto">
        <ol className="flex min-w-[760px] items-stretch">
          {PATH.map((p, i) => (
            <li key={p.t} className="flex flex-1 items-stretch">
              <div className="flex-1 rounded-xl border border-slate-200 bg-white p-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">{i + 1}</span>
                <p className="mt-2 text-sm font-semibold text-slate-900">{p.t}</p>
                <p className="mt-1 text-xs text-slate-600">{p.d}</p>
              </div>
              {i < PATH.length - 1 && <span className="self-center px-1 text-lg font-bold text-slate-300">›</span>}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 flex items-baseline justify-between">
        <p className="text-sm font-semibold text-slate-900">Ready-for-production checklist</p>
        <p className="text-sm font-semibold text-indigo-600">
          {done.size} / {CHECKLIST.length}
        </p>
      </div>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        {CHECKLIST.map((c, i) => (
          <label key={c} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700 hover:border-slate-400">
            <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="mt-0.5 h-4 w-4 accent-indigo-600" />
            <span className={done.has(i) ? "text-slate-400 line-through" : ""}>{c}</span>
          </label>
        ))}
      </div>

      <p className="mt-6 text-xs text-slate-500">
        Design sections adapted from{" "}
        <a href={SOLACE_URL} target="_blank" rel="noreferrer" className="font-semibold underline">
          Principles of Agentic Design (Solace)
        </a>
        , rewritten and redrawn. The event-driven recommendation there comes from a messaging vendor; the trade-offs
        above are presented neutrally.
      </p>
    </Section>
  );
}
