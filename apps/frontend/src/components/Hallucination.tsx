// Hallucination: what it is, the main types, and four layers of defence (prevent, detect,
// contain, measure) drawn as checkpoints on the request path. A toggle swaps the generic
// techniques for the native Azure AI Foundry services; picking a type highlights the
// layers that catch it.
import { useState } from "react";

type Mode = "generic" | "foundry";
type LayerId = "prevent" | "detect" | "contain" | "measure";

const LAYER_META: Record<LayerId, { n: number; label: string; color: string; tint: string }> = {
  prevent: { n: 1, label: "PREVENT", color: "#0284c7", tint: "#f0f9ff" },
  detect: { n: 2, label: "DETECT", color: "#7c3aed", tint: "#f5f3ff" },
  contain: { n: 3, label: "CONTAIN", color: "#d97706", tint: "#fffbeb" },
  measure: { n: 4, label: "MEASURE", color: "#0d9488", tint: "#f0fdfa" },
};

type Item = { t: string; s: string };

const LAYERS: Record<Mode, Record<LayerId, Item[]>> = {
  generic: {
    prevent: [
      { t: "Ground with RAG", s: "answer from your documents" },
      { t: "Honest prompt", s: "cite, or say “I don’t know”" },
      { t: "Tools, not memory", s: "calculator, SQL, live search" },
      { t: "Structured outputs", s: "schemas stop invented fields" },
    ],
    detect: [
      { t: "Groundedness check", s: "every claim vs the sources" },
      { t: "Citation check", s: "is the quote really in the chunk?" },
      { t: "Self-consistency", s: "ask 3×; disagreement = guess" },
      { t: "Rule checks", s: "IDs and numbers vs records" },
    ],
    contain: [
      { t: "Abstain", s: "“it isn’t in the policy”" },
      { t: "Human approval", s: "for high-stakes outputs" },
      { t: "Verify actions", s: "trust tool results, not claims" },
    ],
    measure: [
      { t: "Test sets in CI", s: "" },
      { t: "Groundedness score", s: "" },
      { t: "Production tracing", s: "" },
      { t: "Alerts on drift", s: "" },
    ],
  },
  foundry: {
    prevent: [
      { t: "Azure AI Search", s: "hybrid + semantic ranker" },
      { t: "Foundry IQ and agent tools", s: "File Search, Bing, SharePoint" },
      { t: "Limit to your data", s: "strictness + safety system message" },
      { t: "Structured outputs", s: "JSON schema on Azure OpenAI" },
    ],
    detect: [
      { t: "Groundedness detection", s: "Content Safety flags ungrounded text" },
      { t: "Correction (preview)", s: "rewrites unsupported sentences" },
      { t: "AI gateway policy", s: "APIM runs the check for every app" },
    ],
    contain: [
      { t: "Tool approvals", s: "Agent Service, before a call runs" },
      { t: "Human review", s: "Logic Apps for low scores" },
      { t: "Fallback reply", s: "when groundedness fails" },
    ],
    measure: [
      { t: "Groundedness / Pro", s: "" },
      { t: "Retrieval · Relevance", s: "" },
      { t: "Tool-call accuracy", s: "" },
      { t: "Continuous evaluation", s: "" },
    ],
  },
};

type HType = {
  id: string;
  icon: string;
  name: string;
  eg: string;
  layers: LayerId[];
  generic: string;
  foundry: string;
};

const TYPES: HType[] = [
  {
    id: "unfaithful",
    icon: "📄",
    name: "Unfaithful to the source",
    eg: "The policy says 30 days; the answer says 60",
    layers: ["prevent", "detect", "measure"],
    generic: "Better retrieval, then a groundedness check of every claim against the retrieved chunks.",
    foundry: "Azure AI Search with the semantic ranker; groundedness detection at the gateway; the Groundedness evaluator in CI.",
  },
  {
    id: "fabrication",
    icon: "🧪",
    name: "Made-up facts",
    eg: "Invents a statistic, person or event",
    layers: ["prevent", "detect"],
    generic: "Ground answers in documents and give the model explicit permission to say “I don’t know”.",
    foundry: "Agent Service with Azure AI Search or Grounding with Bing; turn on “limit responses to your data”.",
  },
  {
    id: "citations",
    icon: "🔗",
    name: "Fake citations",
    eg: "A court case or URL that doesn’t exist",
    layers: ["detect"],
    generic: "Check that each cited passage really exists in the cited document before showing it.",
    foundry: "Use the citation annotations Agent Service tools return, and check them against the retrieved documents.",
  },
  {
    id: "numbers",
    icon: "🔢",
    name: "Wrong numbers or names",
    eg: "Correct summary, wrong revenue figure",
    layers: ["prevent", "detect"],
    generic: "Fetch figures with tools or SQL instead of recall, then rule-check them against the system of record.",
    foundry: "Function calling to your systems of record; the Code Interpreter tool for arithmetic.",
  },
  {
    id: "outdated",
    icon: "📅",
    name: "Outdated answers",
    eg: "Last year’s pricing stated as current",
    layers: ["prevent"],
    generic: "Use live search or a regularly refreshed index, and date-stamp sources in the prompt.",
    foundry: "Grounding with Bing for current events; scheduled Azure AI Search indexers for your own data.",
  },
  {
    id: "instructions",
    icon: "📋",
    name: "Ignoring instructions",
    eg: "Answers off-topic or in the wrong format",
    layers: ["prevent", "measure"],
    generic: "Structured outputs for format; test sets that score how well answers follow the task.",
    foundry: "Structured outputs; the Task adherence and Intent resolution evaluators.",
  },
  {
    id: "reasoning",
    icon: "🧩",
    name: "Faulty reasoning",
    eg: "Each step looks fine; the maths is wrong",
    layers: ["prevent", "detect"],
    generic: "Use a reasoning model, run the maths in code, and sample several times to spot disagreement.",
    foundry: "Reasoning-model deployments plus the Code Interpreter tool.",
  },
  {
    id: "code",
    icon: "💻",
    name: "Code",
    eg: "Installs a package that doesn’t exist (“slopsquatting”)",
    layers: ["detect", "contain"],
    generic: "Install only from allow-listed registries and check that a package exists and is trusted first.",
    foundry: "Azure Artifacts feeds with approved upstream sources; human review of generated pull requests.",
  },
  {
    id: "agent",
    icon: "🤖",
    name: "Agents and tools",
    eg: "Says “email sent” when no tool ran",
    layers: ["detect", "contain", "measure"],
    generic: "Validate tool parameters, trust tool results rather than the model’s report, and approve risky actions.",
    foundry: "Agent Service tool approvals; tracing of every tool call; the Tool-call accuracy evaluator.",
  },
  {
    id: "image",
    icon: "👁️",
    name: "Images",
    eg: "Describes a dog that isn’t in the picture",
    layers: ["detect", "contain"],
    generic: "Ask the model to point to where it sees each thing, and send critical cases to a person.",
    foundry: "Azure AI Content Understanding confidence scores, with human review below a threshold.",
  },
];

// ---------- Diagram ----------

function LayerBox({ id, x, w, items, active }: { id: LayerId; x: number; w: number; items: Item[]; active: boolean }) {
  const m = LAYER_META[id];
  return (
    <g opacity={active ? 1 : 0.28} style={{ transition: "opacity 200ms" }}>
      <rect x={x} y={30} width={w} height={270} rx={16} fill={m.tint} stroke={m.color} strokeWidth={active ? 3 : 1.5} />
      <circle cx={x + 26} cy={56} r={13} fill={m.color} />
      <text x={x + 26} y={61} textAnchor="middle" fontSize={13} fontWeight={800} fill="#ffffff">{m.n}</text>
      <text x={x + 48} y={61} fontSize={13} fontWeight={800} letterSpacing={2} fill={m.color}>{m.label}</text>
      {items.map((it, i) => (
        <g key={it.t}>
          <rect x={x + 12} y={80 + i * 53} width={w - 24} height={45} rx={10} fill="#ffffff" stroke={m.color} strokeOpacity={0.25} />
          <text x={x + 24} y={99 + i * 53} fontSize={13} fontWeight={700} fill="#0f172a">{it.t}</text>
          <text x={x + 24} y={116 + i * 53} fontSize={11} fill="#64748b">{it.s}</text>
        </g>
      ))}
    </g>
  );
}

function Node({ x, label, sub, icon }: { x: number; label: string; sub: string; icon: string }) {
  return (
    <g>
      <rect x={x} y={130} width={104} height={74} rx={14} fill="#ffffff" stroke="#334155" strokeWidth={2} />
      <text x={x + 52} y={157} textAnchor="middle" fontSize={20}>{icon}</text>
      <text x={x + 52} y={178} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0f172a">{label}</text>
      <text x={x + 52} y={194} textAnchor="middle" fontSize={10.5} fill="#64748b">{sub}</text>
    </g>
  );
}

function DefenceDiagram({ mode, highlight }: { mode: Mode; highlight: LayerId[] | null }) {
  const L = LAYERS[mode];
  const on = (id: LayerId) => !highlight || highlight.includes(id);
  const mm = LAYER_META.measure;
  return (
    <svg viewBox="0 0 1240 440" className="w-full min-w-[820px]" role="img" aria-label="Four layers against hallucination on the request path: prevent before the model, detect and contain after it, and measure across everything">
      <defs>
        <marker id="hl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      <rect width={1240} height={440} rx={20} fill="#f8fafc" />

      <Node x={16} label="Question" sub="from the user" icon={"🙋"} />
      <path d="M120 167 H146" stroke="#334155" strokeWidth={2.5} markerEnd="url(#hl-arrow)" />
      <LayerBox id="prevent" x={150} w={270} items={L.prevent} active={on("prevent")} />
      <path d="M420 167 H446" stroke="#334155" strokeWidth={2.5} markerEnd="url(#hl-arrow)" />
      <Node x={450} label="Model" sub="predicts text" icon={"🧠"} />
      <path d="M554 167 H580" stroke="#334155" strokeWidth={2.5} markerEnd="url(#hl-arrow)" />
      <LayerBox id="detect" x={584} w={262} items={L.detect} active={on("detect")} />
      <path d="M846 167 H872" stroke="#334155" strokeWidth={2.5} markerEnd="url(#hl-arrow)" />
      <LayerBox id="contain" x={876} w={232} items={L.contain} active={on("contain")} />
      <path d="M1108 167 H1124" stroke="#334155" strokeWidth={2.5} markerEnd="url(#hl-arrow)" />
      <Node x={1126} label="Answer" sub="or a refusal" icon={"✅"} />

      {/* measure layer spans everything and feeds back to prevent */}
      <g opacity={on("measure") ? 1 : 0.28} style={{ transition: "opacity 200ms" }}>
        <rect x={150} y={330} width={958} height={84} rx={16} fill={mm.tint} stroke={mm.color} strokeWidth={on("measure") && highlight ? 3 : 1.5} />
        <circle cx={176} cy={356} r={13} fill={mm.color} />
        <text x={176} y={361} textAnchor="middle" fontSize={13} fontWeight={800} fill="#ffffff">4</text>
        <text x={198} y={361} fontSize={13} fontWeight={800} letterSpacing={2} fill={mm.color}>MEASURE</text>
        <text x={198} y={398} fontSize={11} fill="#64748b">offline and in production</text>
        {L.measure.map((it, i) => (
          <g key={it.t}>
            <rect x={370 + i * 184} y={350} width={174} height={40} rx={20} fill="#ffffff" stroke={mm.color} strokeOpacity={0.4} />
            <text x={457 + i * 184} y={375} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0f172a">{it.t}</text>
          </g>
        ))}
        <path d="M150 372 H118 Q 100 372 100 354 V 240 Q 100 222 118 222 H146" fill="none" stroke={mm.color} strokeWidth={2.5} strokeDasharray="6 5" markerEnd="url(#hl-arrow)" />
        <text x={92} y={300} textAnchor="end" fontSize={11} fontWeight={700} fill={mm.color} transform="rotate(-90 92 300)">fix what the scores show</text>
      </g>
    </svg>
  );
}

// ---------- Section ----------

export function Hallucination() {
  const [mode, setMode] = useState<Mode>("generic");
  const [sel, setSel] = useState<string | null>(null);
  const picked = TYPES.find((t) => t.id === sel) ?? null;

  return (
    <div>
      <p className="mt-3 text-slate-600">
        A hallucination is a confident answer that is false, made up, or not supported by the sources the model was
        given. An LLM predicts the most likely next words; it doesn&apos;t look facts up. When it lacks the knowledge,
        the right context, or permission to say &quot;I don&apos;t know&quot;, it fills the gap with something
        plausible. No single fix removes it, so defend in four layers.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {(
          [
            ["generic", "Generic techniques"],
            ["foundry", "Azure AI Foundry, built in"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setMode(k)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              mode === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {label}
          </button>
        ))}
        {picked && (
          <button type="button" onClick={() => setSel(null)} className="ml-auto text-sm font-semibold text-slate-500 hover:text-slate-900">
            Show all layers ✕
          </button>
        )}
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
        <DefenceDiagram mode={mode} highlight={picked?.layers ?? null} />
      </div>

      <p className="mt-6 text-sm font-semibold text-slate-900">Types of hallucination: pick one to see which layers catch it</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TYPES.map((t) => {
          const active = t.id === sel;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSel(active ? null : t.id)}
              className={`rounded-xl border-2 p-3 text-left transition ${
                active ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white hover:border-slate-400"
              }`}
            >
              <span className="text-xl">{t.icon}</span>
              <p className={`mt-1 text-sm font-semibold ${active ? "text-white" : "text-slate-900"}`}>{t.name}</p>
              <p className={`mt-1 text-xs ${active ? "text-slate-300" : "text-slate-500"}`}>{t.eg}</p>
            </button>
          );
        })}
      </div>

      {picked && (
        <div className="mt-4 grid gap-3 md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] md:items-start">
          <div className="flex flex-wrap gap-1.5 md:flex-col">
            {picked.layers.map((l) => (
              <span key={l} className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: LAYER_META[l].color }}>
                {LAYER_META[l].n} · {LAYER_META[l].label}
              </span>
            ))}
          </div>
          <div className={`rounded-xl border p-4 text-sm ${mode === "generic" ? "border-slate-900 bg-white" : "border-slate-200 bg-slate-50"}`}>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Generic fix</p>
            <p className="mt-1 text-slate-700">{picked.generic}</p>
          </div>
          <div className={`rounded-xl border p-4 text-sm ${mode === "foundry" ? "border-sky-600 bg-white" : "border-slate-200 bg-slate-50"}`}>
            <p className="text-[11px] font-bold uppercase tracking-widest text-sky-700">In Azure AI Foundry</p>
            <p className="mt-1 text-slate-700">{picked.foundry}</p>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-sky-700">A typical Foundry setup</p>
        <ol className="mt-3 grid gap-2 md:grid-cols-5">
          {[
            "Retrieve with Azure AI Search: hybrid query plus semantic ranker",
            "Grounded system message that requires citations",
            "“Limit responses to your data” so empty retrieval means a refusal",
            "Groundedness detection on the response, at the APIM gateway",
            "Groundedness and Retrieval evaluators in CI, plus continuous evaluation in production",
          ].map((s, i) => (
            <li key={s} className="flex gap-2 rounded-xl bg-white p-3 text-sm text-slate-700">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-700 text-xs font-bold text-white">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-slate-500">
          Groundedness correction and Foundry IQ are in preview and change quickly; confirm current status and region
          availability before relying on them.
        </p>
      </div>
    </div>
  );
}
