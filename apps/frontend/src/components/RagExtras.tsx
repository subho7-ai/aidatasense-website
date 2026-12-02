import { useState } from "react";

// Extra RAG panels: the value RAG adds, CAG, pitfalls and fixes, and performance
// (find the bottleneck, then parallelise and cache).

// ---------- How RAG adds value ----------

const WITHOUT = ["Out of date: stops at the training cut-off", "Made up: fills gaps with plausible guesses", "No source to check", "Same answer for every user"];
const WITH = ["Current: reads today's documents", "Grounded: answers from retrieved text", "Cited: links to the policy and section", "Permission-aware: only what this user may see"];

export function RagValue() {
  return (
    <div className="mt-4">
      <div className="rounded-t-2xl bg-slate-900 px-5 py-3 text-center text-sm text-slate-200">
        Question: <span className="font-semibold text-white">&quot;How much paid parental leave do I get?&quot;</span>
      </div>
      <div className="grid overflow-hidden rounded-b-2xl border border-t-0 border-slate-200 md:grid-cols-2">
        <div className="bg-rose-50/60 p-5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-rose-600">Model alone</p>
          <div className="mt-3 rounded-xl border border-rose-200 bg-white p-3 text-sm italic text-slate-700">
            &quot;Most companies offer around 12 weeks of parental leave, though it varies…&quot;
          </div>
          <ul className="mt-3 space-y-1.5">
            {WITHOUT.map((w) => (
              <li key={w} className="flex gap-2 text-sm text-slate-700">
                <span className="font-bold text-rose-500">✗</span>
                {w}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-slate-200 bg-emerald-50/60 p-5 md:border-l md:border-t-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">Model + RAG</p>
          <div className="mt-3 rounded-xl border border-emerald-200 bg-white p-3 text-sm text-slate-700">
            &quot;You get <strong>26 weeks</strong> at full pay, plus 4 weeks of phased return.&quot;
            <span className="mt-1 block text-xs text-emerald-700">Source: HR Policy 4.2, Parental leave (updated March 2026)</span>
          </div>
          <ul className="mt-3 space-y-1.5">
            {WITH.map((w) => (
              <li key={w} className="flex gap-2 text-sm text-slate-700">
                <span className="font-bold text-emerald-600">✓</span>
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {[
          { k: "No retraining", v: "Update a document and the next answer uses it." },
          { k: "Auditable", v: "Every answer points to the passage it came from." },
          { k: "Cheaper", v: "Send a few relevant pages, not the whole library." },
        ].map((x) => (
          <div key={x.k} className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="font-semibold text-slate-900">{x.k}</p>
            <p className="text-sm text-slate-600">{x.v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- CAG ----------

function Step({ text, sub, color, dim = false }: { text: string; sub?: string; color: string; dim?: boolean }) {
  return (
    <div className={`rounded-xl border-2 bg-white px-3 py-2 text-center ${dim ? "opacity-60" : ""}`} style={{ borderColor: color }}>
      <p className="text-sm font-semibold text-slate-900">{text}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

function Down({ color, label }: { color: string; label?: string }) {
  return (
    <div className="flex flex-col items-center py-1">
      <span className="h-4 w-0.5" style={{ background: color }} />
      <span className="text-xs leading-none" style={{ color }}>▼</span>
      {label && <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ color }}>{label}</span>}
    </div>
  );
}

const CACHE_SUPPORT = [
  { p: "Anthropic (API, Bedrock, Vertex, Foundry)", d: "Explicit cache breakpoints. 5-minute cache by default, 1-hour option. Cached reads cost about a tenth of normal input." },
  { p: "OpenAI / Azure OpenAI", d: "Automatic for long prompts (1,024+ tokens), with a discount on cached tokens." },
  { p: "Gemini / Vertex AI", d: "Implicit caching, plus explicit context caches with a time-to-live you set." },
  { p: "Amazon Bedrock", d: "Prompt caching for supported models, including Claude and Nova." },
];

export function CagPanel() {
  const rag = "#7c3aed";
  const cag = "#0d9488";
  return (
    <div className="mt-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,1fr)]">
        {/* RAG column */}
        <div className="rounded-2xl border-2 p-4" style={{ borderColor: `${rag}55`, background: `${rag}08` }}>
          <p className="text-center text-[11px] font-bold uppercase tracking-widest" style={{ color: rag }}>RAG · fetch per question</p>
          <div className="mt-3">
            <Step text="Question" color={rag} />
            <Down color={rag} label="search" />
            <Step text="Vector DB" sub="millions of chunks" color={rag} />
            <Down color={rag} label="top 8 chunks" />
            <Step text="LLM" sub="question + 8 chunks (~6k tokens)" color={rag} />
            <Down color={rag} />
            <Step text="Answer" color={rag} />
          </div>
        </div>

        {/* middle: comparison */}
        <div className="flex flex-col justify-center gap-2">
          {[
            ["Knowledge size", "Unlimited", "Fits the context window"],
            ["Per-question work", "Search + rerank", "None, already loaded"],
            ["Latency", "Search adds time", "Fast first token on a cache hit"],
            ["Freshness", "Re-index a document", "Rebuild the whole cache"],
            ["Per-user access", "Filter per user", "Everyone sees all of it"],
            ["Failure mode", "Missed retrieval", "Lost in a long context"],
          ].map(([k, r, c]) => (
            <div key={k} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
              <p className="text-center font-bold uppercase tracking-wider text-slate-400">{k}</p>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <span className="text-right font-medium" style={{ color: rag }}>{r}</span>
                <span className="font-medium" style={{ color: cag }}>{c}</span>
              </div>
            </div>
          ))}
        </div>

        {/* CAG column */}
        <div className="rounded-2xl border-2 p-4" style={{ borderColor: `${cag}55`, background: `${cag}08` }}>
          <p className="text-center text-[11px] font-bold uppercase tracking-widest" style={{ color: cag }}>CAG · load once, reuse</p>
          <div className="mt-3">
            <div className="rounded-xl border-2 border-dashed px-3 py-2 text-center" style={{ borderColor: cag }}>
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: cag }}>Once</p>
              <p className="text-sm font-semibold text-slate-900">Whole knowledge base</p>
              <p className="text-xs text-slate-500">e.g. a 150k-token product manual</p>
            </div>
            <Down color={cag} label="pre-load + cache" />
            <Step text="Cached context (KV cache)" sub="held by the model provider" color={cag} />
            <Down color={cag} label="every question reuses it" />
            <Step text="LLM" sub="cached context + question" color={cag} />
            <Down color={cag} />
            <Step text="Answer" color={cag} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Choose</p>
          <ul className="mt-2 space-y-2 text-sm text-slate-700">
            <li><span className="font-semibold" style={{ color: cag }}>CAG</span> when the knowledge is small (fits comfortably in context), changes rarely, and everyone may see all of it: a product manual, a policy handbook, a codebase guide.</li>
            <li><span className="font-semibold" style={{ color: rag }}>RAG</span> when it is large, changes often, or access differs by user.</li>
            <li><span className="font-semibold text-amber-600">Both</span> in most enterprises: cache the stable core (system prompt, top policies, tool definitions) and retrieve the long tail.</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">CAG runs on prompt caching</p>
          <ul className="mt-2 space-y-2">
            {CACHE_SUPPORT.map((c) => (
              <li key={c.p} className="text-sm">
                <span className="font-semibold text-slate-900">{c.p}. </span>
                <span className="text-slate-600">{c.d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        The term comes from Chan et al., &quot;Don&apos;t Do RAG: When Cache-Augmented Generation is All You Need for
        Knowledge Tasks&quot; (2024).
      </p>
    </div>
  );
}

// ---------- Pitfalls ----------

type Stage = "Ingest" | "Retrieve" | "Generate" | "Operate";
const STAGE_COLOR: Record<Stage, string> = { Ingest: "#0284c7", Retrieve: "#7c3aed", Generate: "#d97706", Operate: "#475569" };

const PITFALLS: { stage: Stage; pit: string; fix: string }[] = [
  { stage: "Ingest", pit: "Tables and scanned PDFs come out as garbage text", fix: "Layout-aware parsing (Document Intelligence, Textract, Document AI); keep tables as Markdown" },
  { stage: "Ingest", pit: "Chunks too big (diluted) or too small (no context)", fix: "Structure-aware chunks plus parent-child; choose the size with an eval, not a guess" },
  { stage: "Ingest", pit: "The index goes stale", fix: "Incremental sync from change feeds; content hashes skip unchanged docs; show the document date" },
  { stage: "Retrieve", pit: "The right passage uses different words", fix: "Hybrid search, query rewriting, contextual retrieval" },
  { stage: "Retrieve", pit: "Users see documents they shouldn't", fix: "Filter on access lists with the user's identity at query time; never rely on the prompt" },
  { stage: "Generate", pit: "Too many chunks: the key fact gets lost in the middle", fix: "Rerank, send 5–10 chunks, best first" },
  { stage: "Generate", pit: "A document carries hidden instructions", fix: "Treat retrieved text as data, scan for injection, least-privilege tools" },
  { stage: "Operate", pit: "Slow and expensive at scale", fix: "Find the bottleneck, then parallelise and cache (below)" },
  { stage: "Operate", pit: "No one knows whether it is getting better or worse", fix: "A golden question set; score retrieval and answers separately on every change" },
];

export function RagPitfalls() {
  const stages: Stage[] = ["Ingest", "Retrieve", "Generate", "Operate"];
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stages.map((s) => (
        <div key={s} className="rounded-2xl border-2 bg-white" style={{ borderColor: `${STAGE_COLOR[s]}44` }}>
          <div className="rounded-t-[14px] px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-white" style={{ background: STAGE_COLOR[s] }}>
            {s}
          </div>
          <div className="space-y-3 p-3">
            {PITFALLS.filter((p) => p.stage === s).map((p) => (
              <div key={p.pit} className="overflow-hidden rounded-xl border border-slate-200">
                <p className="flex gap-2 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-900">
                  <span className="text-rose-500">⚠</span>
                  {p.pit}
                </p>
                <p className="flex gap-2 bg-emerald-50/70 px-3 py-2 text-sm text-emerald-900">
                  <span className="text-emerald-600">✓</span>
                  {p.fix}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Performance: query latency waterfall ----------

type Bar = { name: string; start: number; end: number; kind: "llm" | "search" | "cache" | "other"; fix?: string };
type Scenario = { id: string; label: string; bars: Bar[]; ttft: number; total: number; note: string };

const KIND_COLOR: Record<Bar["kind"], string> = { llm: "#d97706", search: "#7c3aed", cache: "#059669", other: "#0284c7" };

const SCENARIOS: Scenario[] = [
  {
    id: "before",
    label: "Before",
    ttft: 2440,
    total: 6440,
    note: "Everything runs in sequence, the prompt is large, and nothing is cached. The longest bars are the LLM steps, so start there.",
    bars: [
      { name: "Rewrite query (large LLM)", start: 0, end: 600, kind: "llm" },
      { name: "Embed query", start: 600, end: 700, kind: "other" },
      { name: "Vector search", start: 700, end: 780, kind: "search" },
      { name: "Keyword search", start: 780, end: 840, kind: "search" },
      { name: "Rerank 100 candidates", start: 840, end: 1240, kind: "search" },
      { name: "First token (20 chunks, 30k tokens)", start: 1240, end: 2440, kind: "llm" },
      { name: "Generate answer", start: 2440, end: 6440, kind: "llm" },
    ],
  },
  {
    id: "after",
    label: "After",
    ttft: 900,
    total: 4900,
    note: "Same answer quality. The user sees the first words in under a second because the answer streams.",
    bars: [
      { name: "Semantic cache lookup (miss)", start: 0, end: 30, kind: "cache", fix: "check cache first" },
      { name: "Rewrite query (SLM)", start: 30, end: 180, kind: "llm", fix: "small model, or skip" },
      { name: "Embed query", start: 180, end: 230, kind: "other", fix: "embedding cache" },
      { name: "Vector search", start: 230, end: 300, kind: "search", fix: "in parallel" },
      { name: "Keyword search", start: 230, end: 290, kind: "search", fix: "in parallel" },
      { name: "Rerank 30 candidates", start: 300, end: 420, kind: "search", fix: "fewer, smaller reranker" },
      { name: "First token (8 chunks, cached prefix)", start: 420, end: 900, kind: "llm", fix: "prompt cache + fewer chunks" },
      { name: "Generate answer (streamed)", start: 900, end: 4900, kind: "llm", fix: "stream to the user" },
    ],
  },
  {
    id: "hit",
    label: "Cache hit",
    ttft: 60,
    total: 60,
    note: "A similar question was answered recently for someone with the same access, so the stored answer is returned.",
    bars: [
      { name: "Semantic cache lookup (hit)", start: 0, end: 45, kind: "cache", fix: "similar question, same access" },
      { name: "Return stored answer", start: 45, end: 60, kind: "cache" },
    ],
  },
];

const MAX_MS = 6500;

function Waterfall() {
  const [id, setId] = useState("before");
  const sc = SCENARIOS.find((s) => s.id === id)!;
  const ticks = [0, 1000, 2000, 3000, 4000, 5000, 6000];
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="Scenario">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={id === s.id}
              onClick={() => setId(s.id)}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${id === s.id ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex gap-4 text-sm">
          <span>
            First words: <strong className="text-slate-900">{(sc.ttft / 1000).toFixed(sc.ttft < 100 ? 2 : 1)} s</strong>
          </span>
          <span>
            Complete: <strong className="text-slate-900">{(sc.total / 1000).toFixed(sc.total < 100 ? 2 : 1)} s</strong>
          </span>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[15rem_1fr] text-[10px] text-slate-400">
            <span />
            <div className="relative h-4">
              {ticks.map((t) => (
                <span key={t} className="absolute -translate-x-1/2" style={{ left: `${(t / MAX_MS) * 100}%` }}>
                  {t / 1000}s
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            {sc.bars.map((b) => (
              <div key={b.name} className="grid grid-cols-[15rem_1fr] items-center gap-0">
                <span className="truncate pr-3 text-sm text-slate-700">{b.name}</span>
                <div className="relative h-7 rounded bg-slate-50">
                  {ticks.map((t) => (
                    <span key={t} className="absolute top-0 h-full w-px bg-slate-200" style={{ left: `${(t / MAX_MS) * 100}%` }} />
                  ))}
                  <div
                    className="absolute top-1 h-5 rounded transition-all duration-500"
                    style={{
                      left: `${(b.start / MAX_MS) * 100}%`,
                      width: `${Math.max(((b.end - b.start) / MAX_MS) * 100, 0.6)}%`,
                      background: KIND_COLOR[b.kind],
                    }}
                  />
                  {b.fix && (
                    <span
                      className="absolute top-1.5 whitespace-nowrap rounded bg-white/90 px-1.5 text-[11px] font-semibold text-emerald-700"
                      style={{ left: `calc(${(Math.min(b.end, 4000) / MAX_MS) * 100}% + 6px)` }}
                    >
                      ✓ {b.fix}
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div className="grid grid-cols-[15rem_1fr]">
              <span />
              <div className="relative h-5">
                <span className="absolute top-0 h-5 border-l-2 border-dashed border-rose-500" style={{ left: `${(sc.ttft / MAX_MS) * 100}%` }} />
                <span className="absolute top-0.5 ml-1 whitespace-nowrap text-[11px] font-bold text-rose-600" style={{ left: `${(sc.ttft / MAX_MS) * 100}%` }}>
                  user sees first words
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
        {(Object.keys(KIND_COLOR) as Bar["kind"][]).map((k) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded" style={{ background: KIND_COLOR[k] }} />
            {{ llm: "Model call", search: "Search", cache: "Cache", other: "Embedding" }[k]}
          </span>
        ))}
      </div>
      <p className="mt-2 text-sm text-slate-600">{sc.note}</p>
      <p className="mt-1 text-xs text-slate-400">Illustrative timings for one question; measure your own with tracing.</p>
    </div>
  );
}

// ---------- Performance: ingestion funnel ----------

type IngestStage = { name: string; before: number; after: number; fix: string };

const INGEST: IngestStage[] = [
  { name: "Parse / OCR", before: 40, after: 400, fix: "10 parallel workers from a queue; skip unchanged files by hash; layout model on GPU" },
  { name: "Chunk", before: 2000, after: 2000, fix: "Already fast: CPU only" },
  { name: "Embed", before: 25, after: 600, fix: "Batch many chunks per request; parallel calls up to the rate limit; cache vectors by chunk hash; Batch API for backfills" },
  { name: "Index write", before: 300, after: 3000, fix: "Bulk upserts instead of one record at a time" },
];

function IngestFunnel() {
  const [after, setAfter] = useState(false);
  const vals = INGEST.map((s) => (after ? s.after : s.before));
  const min = Math.min(...vals);
  const width = (v: number) => 12 + (Math.log10(v) / Math.log10(3000)) * 88; // log scale, 12–100%
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="Ingestion scenario">
          {[false, true].map((a) => (
            <button
              key={String(a)}
              role="tab"
              aria-selected={after === a}
              onClick={() => setAfter(a)}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${after === a ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"}`}
            >
              {a ? "After" : "Before"}
            </button>
          ))}
        </div>
        <span className="text-sm">
          Pipeline speed = narrowest stage: <strong className="text-slate-900">{min} docs/min</strong>
          <span className="text-slate-500"> · 100k docs in {Math.round(100000 / min / 60)} h</span>
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {INGEST.map((s, i) => {
          const v = vals[i];
          const isNeck = v === min;
          return (
            <div key={s.name} className="flex flex-col items-center">
              <div
                className={`flex h-11 items-center justify-between rounded-lg px-3 text-sm font-semibold text-white transition-all duration-500 ${isNeck ? "ring-4 ring-rose-300" : ""}`}
                style={{ width: `${width(v)}%`, background: isNeck ? "#e11d48" : "#0284c7" }}
              >
                <span className="truncate">{s.name}</span>
                <span className="whitespace-nowrap pl-2">{v} /min</span>
              </div>
              {isNeck && <span className="mt-0.5 text-[11px] font-bold uppercase tracking-widest text-rose-600">bottleneck</span>}
              {after && s.before !== s.after && <span className="mt-0.5 text-center text-xs text-emerald-700">✓ {s.fix}</span>}
              {i < INGEST.length - 1 && <span className="text-slate-300">▼</span>}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-slate-600">
        {after
          ? "Fixing embedding moves the bottleneck to parsing, which is fixed in turn. The pipeline is now limited by parsing at 400 docs/min."
          : "Embedding one chunk per request against a rate-limited API is the narrowest pipe, so the whole pipeline runs at 25 docs/min no matter how fast the other stages are."}
      </p>
      <p className="mt-1 text-xs text-slate-400">Bar width uses a log scale. Illustrative numbers.</p>
    </div>
  );
}

// ---------- Cache layers ----------

const CACHES = [
  { layer: "Semantic answer cache", where: "Gateway or app, before anything else", saves: "The whole pipeline for repeat questions", tools: "APIM semantic caching policy, Redis with vector search", warn: "Key it by tenant and access level; clear entries when source docs change" },
  { layer: "Retrieval cache", where: "After search", saves: "Search and rerank for the same rewritten query", tools: "Redis, in-memory LRU", warn: "Short time-to-live; invalidate on re-index" },
  { layer: "Embedding cache", where: "Embed step (query and ingest)", saves: "Embedding calls for text seen before", tools: "Key by content hash + model version", warn: "Flush when the embedding model changes" },
  { layer: "Prompt / KV cache", where: "Model provider", saves: "Re-reading the system prompt, tools and stable context (this is CAG)", tools: "Anthropic cache_control, OpenAI automatic caching, Gemini context caching", warn: "Put stable content first; anything that changes goes after the cache point" },
  { layer: "Parse cache", where: "Ingestion", saves: "Re-parsing files that haven't changed", tools: "Store parsed output keyed by file hash", warn: "Re-parse when the parser version changes" },
];

function CacheStack() {
  return (
    <div className="space-y-2">
      {CACHES.map((c, i) => (
        <div key={c.layer} className="grid gap-2 rounded-xl border border-emerald-200 bg-white p-3 md:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">{i + 1}</span>
          <div>
            <p className="font-semibold text-slate-900">{c.layer}</p>
            <p className="text-xs text-slate-500">{c.where}</p>
          </div>
          <div className="text-sm text-slate-700">
            <span className="font-semibold text-emerald-700">Saves: </span>
            {c.saves}
            <span className="block text-xs text-slate-500">{c.tools}</span>
          </div>
          <p className="rounded-lg bg-amber-50 px-2 py-1 text-xs text-amber-900">⚠ {c.warn}</p>
        </div>
      ))}
    </div>
  );
}

const METHOD = [
  { t: "Trace every stage", d: "One OpenTelemetry span per step: rewrite, embed, search, rerank, model call." },
  { t: "Read p95, not the average", d: "Users feel the slow tail. A stage that is fine on average can still be the problem." },
  { t: "Fix the longest stage on the critical path", d: "Speeding up a stage that runs in parallel with a slower one changes nothing." },
  { t: "Re-measure", d: "The bottleneck moves. Repeat until the target is met." },
];

export function RagPerformance() {
  return (
    <div className="mt-4 space-y-6">
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {METHOD.map((m, i) => (
          <li key={m.t} className="relative rounded-xl border border-slate-200 bg-white p-4">
            <span className="absolute -top-3 left-4 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">{i + 1}</span>
            <p className="mt-1 font-semibold text-slate-900">{m.t}</p>
            <p className="mt-1 text-sm text-slate-600">{m.d}</p>
          </li>
        ))}
      </ol>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-violet-700">Retrieval: where one question spends its time</p>
        <div className="mt-2">
          <Waterfall />
        </div>
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-sky-700">Ingestion: the narrowest pipe sets the speed</p>
        <div className="mt-2">
          <IngestFunnel />
        </div>
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">Five caches, from the user inwards</p>
        <div className="mt-2">
          <CacheStack />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          { t: "Parallelise", items: ["Vector and keyword search at the same time", "Fan out ingestion through a queue to many workers", "Search several indexes at once and merge", "Parallel embedding calls within the rate limit"] },
          { t: "Do less", items: ["Fewer, better chunks after reranking", "Skip query rewriting for short, clear questions", "Only re-process changed documents", "Smaller models for routing and rewriting"] },
          { t: "Tune the infrastructure", items: ["Put compute, vector DB and model in the same region", "Quantise vectors to cut memory and speed up search", "Provisioned throughput for steady high volume", "Stream answers so users see words immediately"] },
        ].map((g) => (
          <div key={g.t} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="font-semibold text-slate-900">{g.t}</p>
            <ul className="mt-2 space-y-1">
              {g.items.map((it) => (
                <li key={it} className="flex gap-2 text-sm text-slate-600">
                  <span className="text-slate-400">•</span>
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
