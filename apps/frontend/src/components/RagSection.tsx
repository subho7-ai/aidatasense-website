import { useState } from "react";
import { RagClassic } from "./RagClassic";
import { CagPanel, RagPerformance, RagPitfalls, RagValue } from "./RagExtras";

// RAG + vector DB + semantic search. The hero is a figure-eight: the ingestion loop on the left
// fills the vector database in the middle, and the query loop on the right reads from it.

const COL = {
  ingest: "#0284c7",
  query: "#7c3aed",
  db: "#d97706",
  ink: "#0f172a",
  sub: "#64748b",
};

// ---------- Figure-eight diagram ----------

type LoopNode = { label: string; sub: string; angle: number };

const LEFT = { cx: 345, cy: 300, rx: 235, ry: 205 };
const RIGHT = { cx: 855, cy: 300, rx: 235, ry: 205 };

const INGEST_NODES: LoopNode[] = [
  { label: "Sources", sub: "SharePoint, PDFs, wikis, DBs", angle: 180 },
  { label: "Parse and extract", sub: "text, tables, layout, images", angle: 235 },
  { label: "Chunk", sub: "split into passages", angle: 285 },
  { label: "Embed", sub: "passage → vector", angle: 318 },
  { label: "Re-sync changes", sub: "new, edited, deleted docs", angle: 90 },
];

const QUERY_NODES: LoopNode[] = [
  { label: "Question", sub: "from user or agent", angle: 0 },
  { label: "Rewrite query", sub: "clarify, expand, split", angle: 315 },
  { label: "Embed query", sub: "same model as the docs", angle: 255 },
  { label: "Trim and rerank", sub: "access check, best first", angle: 135 },
  { label: "Build prompt", sub: "question + top chunks", angle: 90 },
  { label: "Grounded answer", sub: "with citations", angle: 40 },
];

function pt(l: typeof LEFT, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: l.cx + l.rx * Math.cos(a), y: l.cy + l.ry * Math.sin(a) };
}

function arc(l: typeof LEFT, from: number, to: number, sweep: 0 | 1) {
  const p1 = pt(l, from);
  const p2 = pt(l, to);
  const span = Math.abs(to - from);
  return `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A${l.rx} ${l.ry} 0 ${span > 180 ? 1 : 0} ${sweep} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
}

function NodeBox({ l, n, color }: { l: typeof LEFT; n: LoopNode; color: string }) {
  const p = pt(l, n.angle);
  return (
    <g transform={`translate(${p.x - 88} ${p.y - 29})`}>
      <rect width={176} height={58} rx={14} fill="#ffffff" stroke={color} strokeWidth={2} />
      <text x={88} y={25} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={COL.ink}>
        {n.label}
      </text>
      <text x={88} y={44} textAnchor="middle" fontSize={11.5} fill={COL.sub}>
        {n.sub}
      </text>
    </g>
  );
}

function FigureEight() {
  const gap = 17; // degrees trimmed at each end so arrows stop at the box edge
  const leftArcs: [number, number][] = [
    [180, 235],
    [235, 285],
    [285, 318],
    [90, 180],
  ];
  const rightArcs: [number, number][] = [
    [360, 315],
    [315, 255],
    [135, 90],
    [90, 40],
    [40, 0],
  ];
  const embedPt = pt(LEFT, 318);
  const embedQ = pt(RIGHT, 255);
  const trim = pt(RIGHT, 135);
  const resync = pt(LEFT, 90);
  return (
    <svg viewBox="0 0 1200 600" className="w-full min-w-[760px]" role="img" aria-label="Ingestion loop on the left fills a vector database in the middle; the query loop on the right searches it and answers with citations">
      <defs>
        <marker id="rag-arr-i" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={COL.ingest} />
        </marker>
        <marker id="rag-arr-q" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={COL.query} />
        </marker>
      </defs>
      <rect width={1200} height={600} rx={20} fill="#f8fafc" />

      {/* loop tracks */}
      <ellipse cx={LEFT.cx} cy={LEFT.cy} rx={LEFT.rx} ry={LEFT.ry} fill={COL.ingest} opacity={0.04} />
      <ellipse cx={RIGHT.cx} cy={RIGHT.cy} rx={RIGHT.rx} ry={RIGHT.ry} fill={COL.query} opacity={0.04} />
      {leftArcs.map(([a, b]) => (
        <path key={`l${a}`} d={arc(LEFT, a + gap, b - gap, 1)} fill="none" stroke={COL.ingest} strokeWidth={2.5} strokeDasharray="7 6" markerEnd="url(#rag-arr-i)" />
      ))}
      {rightArcs.map(([a, b]) => (
        <path key={`r${a}`} d={arc(RIGHT, a - gap, b + gap, 0)} fill="none" stroke={COL.query} strokeWidth={2.5} strokeDasharray="7 6" markerEnd="url(#rag-arr-q)" />
      ))}

      {/* into and out of the DB */}
      <path d={`M${embedPt.x + 40} ${embedPt.y + 29} Q 572 210 576 232`} fill="none" stroke={COL.ingest} strokeWidth={3} markerEnd="url(#rag-arr-i)" />
      <text x={505} y={252} textAnchor="end" fontSize={11} fontWeight={700} fill={COL.ingest}>store vector</text>
      <path d={`M${embedQ.x - 20} ${embedQ.y + 30} Q 650 200 630 236`} fill="none" stroke={COL.query} strokeWidth={3} markerEnd="url(#rag-arr-q)" />
      <text x={700} y={205} fontSize={11} fontWeight={700} fill={COL.query}>hybrid search</text>
      <path d={`M628 372 Q 640 420 ${trim.x - 60} ${trim.y - 12}`} fill="none" stroke={COL.query} strokeWidth={3} markerEnd="url(#rag-arr-q)" />
      <text x={652} y={398} fontSize={11} fontWeight={700} fill={COL.query}>top 50 matches</text>
      <path d={`M${resync.x + 92} ${resync.y - 8} Q 520 470 572 372`} fill="none" stroke={COL.ingest} strokeWidth={2} strokeDasharray="3 5" markerEnd="url(#rag-arr-i)" />

      {/* loop titles */}
      <text x={LEFT.cx - 20} y={290} textAnchor="middle" fontSize={12} fontWeight={800} letterSpacing={2} fill={COL.ingest}>1 · INGEST</text>
      <text x={LEFT.cx - 20} y={312} textAnchor="middle" fontSize={13} fill={COL.sub}>offline, on every change</text>
      <text x={RIGHT.cx + 20} y={290} textAnchor="middle" fontSize={12} fontWeight={800} letterSpacing={2} fill={COL.query}>2 · RETRIEVE AND ANSWER</text>
      <text x={RIGHT.cx + 20} y={312} textAnchor="middle" fontSize={13} fill={COL.sub}>online, on every question</text>

      {/* vector DB cylinder */}
      <g>
        <rect x={522} y={240} width={156} height={124} fill="#fffbeb" stroke={COL.db} strokeWidth={2.5} />
        <ellipse cx={600} cy={364} rx={78} ry={16} fill="#fef3c7" stroke={COL.db} strokeWidth={2.5} />
        <rect x={524} y={300} width={152} height={64} fill="#fffbeb" />
        <ellipse cx={600} cy={240} rx={78} ry={16} fill="#fde68a" stroke={COL.db} strokeWidth={2.5} />
        <text x={600} y={282} textAnchor="middle" fontSize={16} fontWeight={800} fill={COL.ink}>Vector DB</text>
        <text x={600} y={302} textAnchor="middle" fontSize={11} fill="#92400e">vector + text</text>
        <text x={600} y={317} textAnchor="middle" fontSize={11} fill="#92400e">+ metadata</text>
        <text x={600} y={332} textAnchor="middle" fontSize={11} fill="#92400e">+ access list</text>
        <rect x={562} y={342} width={76} height={20} rx={10} fill={COL.db} />
        <text x={600} y={356} textAnchor="middle" fontSize={11} fontWeight={700} fill="#ffffff">HNSW index</text>
      </g>

      {INGEST_NODES.map((n) => (
        <NodeBox key={n.label} l={LEFT} n={n} color={COL.ingest} />
      ))}
      {QUERY_NODES.map((n) => (
        <NodeBox key={n.label} l={RIGHT} n={n} color={COL.query} />
      ))}
      {/* LLM badge on the answer step */}
      <g transform={`translate(${pt(RIGHT, 40).x + 62} ${pt(RIGHT, 40).y - 40})`}>
        <rect width={46} height={22} rx={11} fill="#f59e0b" />
        <text x={23} y={15} textAnchor="middle" fontSize={11} fontWeight={800} fill="#ffffff">LLM</text>
      </g>
    </svg>
  );
}

// ---------- Embedding space ----------

const POINTS = [
  { x: 120, y: 90, t: "Recover account credentials", g: "a" },
  { x: 165, y: 130, t: "Change your sign-in password", g: "a" },
  { x: 95, y: 150, t: "Unlock a locked account", g: "a" },
  { x: 205, y: 80, t: "Set up two-factor sign-in", g: "a" },
  { x: 380, y: 95, t: "Update a payment card", g: "b" },
  { x: 410, y: 140, t: "Download an invoice", g: "b" },
  { x: 360, y: 165, t: "Refund policy", g: "b" },
  { x: 300, y: 290, t: "Track a parcel", g: "c" },
  { x: 360, y: 320, t: "Change delivery address", g: "c" },
  { x: 250, y: 330, t: "Return a damaged item", g: "c" },
];

const GROUP_COLOR: Record<string, string> = { a: "#7c3aed", b: "#0284c7", c: "#059669" };

function EmbeddingSpace() {
  const q = { x: 150, y: 112 };
  const near = [0, 1, 2];
  return (
    <svg viewBox="0 0 560 380" className="w-full" role="img" aria-label="Documents plotted by meaning; the question lands next to the account-recovery documents">
      <rect width={560} height={380} rx={16} fill="#0f172a" />
      {[...Array(9)].map((_, i) => (
        <line key={`v${i}`} x1={i * 70} y1={0} x2={i * 70} y2={380} stroke="#1e293b" />
      ))}
      {[...Array(6)].map((_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 70} x2={560} y2={i * 70} stroke="#1e293b" />
      ))}
      <ellipse cx={150} cy={115} rx={110} ry={62} fill="#7c3aed" opacity={0.14} />
      <ellipse cx={420} cy={128} rx={105} ry={58} fill="#0284c7" opacity={0.14} />
      <ellipse cx={305} cy={312} rx={95} ry={45} fill="#059669" opacity={0.14} />
      <text x={150} y={40} textAnchor="middle" fontSize={11} fontWeight={800} letterSpacing={1.5} fill="#c4b5fd">ACCOUNT ACCESS</text>
      <text x={420} y={60} textAnchor="middle" fontSize={11} fontWeight={800} letterSpacing={1.5} fill="#7dd3fc">BILLING</text>
      <text x={305} y={258} textAnchor="middle" fontSize={11} fontWeight={800} letterSpacing={1.5} fill="#6ee7b7">DELIVERY</text>
      {near.map((i) => (
        <line key={`n${i}`} x1={q.x} y1={q.y} x2={POINTS[i].x} y2={POINTS[i].y} stroke="#fbbf24" strokeWidth={2} strokeDasharray="4 3" />
      ))}
      {POINTS.map((p, i) => (
        <g key={p.t}>
          <circle cx={p.x} cy={p.y} r={near.includes(i) ? 7 : 5} fill={GROUP_COLOR[p.g]} stroke={near.includes(i) ? "#fbbf24" : "none"} strokeWidth={2.5} />
          <text x={p.x + 10} y={p.y + 4} fontSize={10.5} fill="#cbd5e1">{p.t}</text>
        </g>
      ))}
      <g>
        <path d={`M${q.x} ${q.y - 11} L${q.x + 3} ${q.y - 3} L${q.x + 11} ${q.y - 3} L${q.x + 5} ${q.y + 2} L${q.x + 7} ${q.y + 10} L${q.x} ${q.y + 5} L${q.x - 7} ${q.y + 10} L${q.x - 5} ${q.y + 2} L${q.x - 11} ${q.y - 3} L${q.x - 3} ${q.y - 3} Z`} fill="#fbbf24" />
      </g>
      <rect x={300} y={196} width={244} height={44} rx={10} fill="#1e293b" stroke="#fbbf24" />
      <text x={312} y={214} fontSize={11} fontWeight={700} fill="#fbbf24">★ &quot;I forgot my login, help&quot;</text>
      <text x={312} y={231} fontSize={10.5} fill="#cbd5e1">shares no words with its top 3 matches</text>
    </svg>
  );
}

// ---------- Keyword vs semantic vs hybrid ----------

const SEARCH_TESTS = [
  { q: "\"I forgot my login\"", target: "Recover account credentials" },
  { q: "\"Error E-4012\"", target: "Troubleshooting E-4012" },
  { q: "\"cancel subscription refund\"", target: "Refund policy" },
];

const SEARCH_MODES: { name: string; how: string; results: (boolean | "partial")[]; color: string; note: string }[] = [
  {
    name: "Keyword (BM25)",
    how: "Scores documents by shared words, weighted by how rare each word is.",
    results: [false, true, "partial"],
    color: "#64748b",
    note: "Exact codes, names, product IDs.",
  },
  {
    name: "Semantic (vector)",
    how: "Embeds the query and finds the nearest vectors by cosine similarity.",
    results: [true, false, true],
    color: "#7c3aed",
    note: "Paraphrases, synonyms, other languages.",
  },
  {
    name: "Hybrid + rerank",
    how: "Runs both, merges the lists with reciprocal rank fusion, then a reranker model re-scores the top results.",
    results: [true, true, true],
    color: "#d97706",
    note: "The production default.",
  },
];

function Mark({ r }: { r: boolean | "partial" }) {
  if (r === true) return <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">✓</span>;
  if (r === "partial") return <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-white">~</span>;
  return <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-bold text-white">✗</span>;
}

function SearchModes() {
  return (
    <div className="mt-4 grid gap-3 lg:grid-cols-3">
      {SEARCH_MODES.map((m) => (
        <div key={m.name} className={`rounded-2xl border-2 bg-white p-4 ${m.name.startsWith("Hybrid") ? "shadow-md" : ""}`} style={{ borderColor: `${m.color}${m.name.startsWith("Hybrid") ? "" : "55"}` }}>
          <p className="font-bold" style={{ color: m.color }}>{m.name}</p>
          <p className="mt-1 text-sm text-slate-600">{m.how}</p>
          <ul className="mt-3 space-y-2">
            {SEARCH_TESTS.map((t, i) => (
              <li key={t.q} className="flex items-start gap-2 text-sm">
                <Mark r={m.results[i]} />
                <span className="min-w-0">
                  <span className="block text-slate-800">{t.q}</span>
                  <span className="block text-xs text-slate-400">should find: {t.target}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Best at: <span className="normal-case tracking-normal text-slate-700">{m.note}</span></p>
        </div>
      ))}
    </div>
  );
}

// ---------- Vector index types ----------

function IndexGlyph({ kind }: { kind: string }) {
  const s = { stroke: "#d97706", strokeWidth: 1.6, fill: "none" };
  if (kind === "flat")
    return (
      <svg viewBox="0 0 80 48" className="h-12 w-20">
        {[...Array(12)].map((_, i) => (
          <circle key={i} cx={8 + (i % 6) * 13} cy={14 + Math.floor(i / 6) * 20} r={4} fill="#fde68a" stroke="#d97706" />
        ))}
        <path d="M2 4 H78" {...s} strokeDasharray="3 3" />
      </svg>
    );
  if (kind === "hnsw")
    return (
      <svg viewBox="0 0 80 48" className="h-12 w-20">
        <path d="M10 8 L70 8 M10 24 L40 24 L70 24 M10 40 L25 40 L40 40 L55 40 L70 40 M10 8 L10 40 M70 8 L70 40 M40 24 L40 40" {...s} />
        {[[10, 8], [70, 8], [10, 24], [40, 24], [70, 24], [10, 40], [25, 40], [40, 40], [55, 40], [70, 40]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={3.5} fill="#fde68a" stroke="#d97706" />
        ))}
      </svg>
    );
  if (kind === "ivf")
    return (
      <svg viewBox="0 0 80 48" className="h-12 w-20">
        {[[18, 18], [52, 14], [40, 36]].map(([x, y]) => (
          <g key={`${x}`}>
            <circle cx={x} cy={y} r={12} {...s} strokeDasharray="3 2" />
            <circle cx={x} cy={y} r={3} fill="#d97706" />
            <circle cx={x - 5} cy={y + 4} r={2} fill="#fde68a" stroke="#d97706" />
            <circle cx={x + 6} cy={y - 3} r={2} fill="#fde68a" stroke="#d97706" />
          </g>
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 80 48" className="h-12 w-20">
      <rect x={6} y={8} width={30} height={32} rx={4} {...s} />
      <path d="M12 16 H30 M12 24 H30 M12 32 H24" {...s} />
      <path d="M42 24 H50" {...s} />
      <rect x={54} y={14} width={20} height={20} rx={3} fill="#fde68a" stroke="#d97706" />
      <text x={64} y={28} textAnchor="middle" fontSize={9} fontWeight={700} fill="#92400e">8b</text>
    </svg>
  );
}

const INDEXES = [
  { kind: "flat", name: "Flat (exact)", d: "Compares the query with every vector. Perfect recall, but slow beyond about 100k vectors." },
  { kind: "hnsw", name: "HNSW", d: "A layered graph: hop through sparse top layers, then search locally. Fast, high recall, memory-hungry. The common default." },
  { kind: "ivf", name: "IVF", d: "Groups vectors into clusters and searches only the nearest clusters. Smaller and cheaper, with a little less recall." },
  { kind: "quant", name: "Quantised / DiskANN", d: "Compresses vectors (for example to 8-bit or binary) or keeps the index on SSD, for billions of vectors at low cost." },
];

// ---------- Where to run the vector DB ----------

const STORES: { group: string; color: string; items: { name: string; note: string; managed?: boolean }[] }[] = [
  {
    group: "Azure",
    color: "#0078d4",
    items: [
      { name: "Azure AI Search", note: "Hybrid search, semantic ranker, built-in chunking and embedding", managed: true },
      { name: "Cosmos DB", note: "Vector search beside your operational data" },
      { name: "PostgreSQL + pgvector", note: "Vectors in your relational database" },
      { name: "Azure SQL", note: "Native vector type and distance functions" },
    ],
  },
  {
    group: "AWS",
    color: "#ff9900",
    items: [
      { name: "Bedrock Knowledge Bases", note: "Managed ingestion, retrieval and citations", managed: true },
      { name: "OpenSearch Serverless", note: "Vector and keyword search" },
      { name: "Aurora PostgreSQL + pgvector", note: "Relational plus vectors" },
      { name: "S3 Vectors", note: "Low-cost vector storage in S3" },
    ],
  },
  {
    group: "Google Cloud",
    color: "#4285f4",
    items: [
      { name: "Vertex AI RAG Engine", note: "Managed RAG pipeline", managed: true },
      { name: "Vertex AI Vector Search", note: "ScaNN-based search at very large scale" },
      { name: "AlloyDB", note: "PostgreSQL with ScaNN vector index" },
      { name: "BigQuery", note: "Vector search over warehouse tables" },
    ],
  },
  {
    group: "Data platforms",
    color: "#e11d48",
    items: [
      { name: "Databricks Vector Search", note: "Syncs from Delta tables, governed by Unity Catalog", managed: true },
      { name: "Snowflake Cortex Search", note: "Hybrid search over Snowflake data", managed: true },
      { name: "Microsoft Fabric", note: "Eventhouse vectors and AI Search over OneLake" },
    ],
  },
  {
    group: "Standalone",
    color: "#059669",
    items: [
      { name: "Pinecone", note: "Serverless managed vector DB" },
      { name: "Weaviate, Qdrant, Milvus", note: "Open source, self-host or cloud" },
      { name: "Chroma", note: "Lightweight, good for prototypes" },
    ],
  },
];

// ---------- Chunking, embedding, patterns ----------

const CHUNKING = [
  { name: "Fixed size + overlap", d: "e.g. 500 tokens with 50 overlap. Simple and predictable; can cut a sentence or table in half." },
  { name: "Structure-aware", d: "Split on headings, paragraphs and table boundaries. Keeps sections whole. A good default." },
  { name: "Semantic", d: "Split where the meaning changes, found by comparing sentence embeddings." },
  { name: "Parent-child", d: "Search small chunks for precision, then send the larger parent section to the model for context." },
  { name: "Contextual", d: "Prepend a short, model-written summary of where the chunk sits in its document before embedding it." },
];

const EMBEDDINGS = [
  { name: "text-embedding-3-large / small", where: "Azure OpenAI, OpenAI" },
  { name: "Titan Text Embeddings V2", where: "Amazon Bedrock" },
  { name: "Cohere Embed", where: "Bedrock, Foundry, Cohere" },
  { name: "Gemini embedding", where: "Vertex AI" },
  { name: "Voyage AI", where: "Recommended by Anthropic; Claude has no embedding model" },
];

const PATTERNS = [
  { name: "Hybrid + rerank", d: "Keyword and vector search merged, then a cross-encoder reranker picks the best 5–10. The biggest quality win for the effort.", tag: "Start here" },
  { name: "Contextual retrieval", d: "Anthropic's method: add context to each chunk before embedding and BM25 indexing. Anthropic reported 49% fewer failed retrievals, 67% with reranking.", tag: "Quality" },
  { name: "Query rewriting / HyDE", d: "Rewrite vague questions, split multi-part ones, or embed a model-written hypothetical answer instead of the question.", tag: "Quality" },
  { name: "GraphRAG", d: "Extract entities and relationships into a knowledge graph, for questions that span many documents (\"what are the main themes?\").", tag: "Advanced" },
  { name: "Agentic RAG", d: "Retrieval becomes a tool (often an MCP server). The agent decides when to search, which index to use, and searches again if the first results are thin.", tag: "Agents" },
];

const EVALS = [
  { metric: "Recall@k", q: "Did the right chunk make the top k?", stage: "Retrieval" },
  { metric: "MRR / nDCG", q: "How high did it rank?", stage: "Retrieval" },
  { metric: "Context precision", q: "How much of what we sent was useful?", stage: "Retrieval" },
  { metric: "Groundedness", q: "Is every claim supported by the chunks?", stage: "Answer" },
  { metric: "Answer relevance", q: "Does it actually answer the question?", stage: "Answer" },
  { metric: "Citation accuracy", q: "Do the citations point to the right source?", stage: "Answer" },
];

// ---------- RAG vs alternatives ----------

const CHOICES = [
  { name: "RAG", when: "Knowledge changes often, must be cited, or depends on who is asking.", cost: "Search infrastructure, plus tokens per query" },
  { name: "CAG", when: "A small, stable set of documents (up to a few hundred pages) that everyone may see and that fits in the context window.", cost: "No search infrastructure; cached tokens are cheap, but cache misses pay full price" },
  { name: "Fine-tuning", when: "Teaching a style, format or narrow skill, not facts.", cost: "Training runs, and retraining when things change" },
];

export function RagSection() {
  const [tab, setTab] = useState(0);
  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">RAG + CAG</h2>
      <p className="mt-1 text-sm font-medium text-slate-500">Retrieval-augmented generation and cache-augmented generation</p>
      <p className="mt-3 text-slate-600">
        A model only knows what it was trained on. RAG gives it your knowledge at question time: find the passages that
        answer the question, put them in the prompt, and ask the model to answer from them and cite them. Three parts make
        it work: <strong className="font-semibold text-slate-900">semantic search</strong> finds passages by meaning, a{" "}
        <strong className="font-semibold text-slate-900">vector database</strong> stores and searches them quickly, and the{" "}
        <strong className="font-semibold text-slate-900">LLM</strong> writes the grounded answer.
      </p>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">The classic RAG diagram</h3>
      <p className="mt-3 text-slate-600">
        The picture most people know. Documents are indexed ahead of time; at question time the system{" "}
        <strong className="font-semibold text-slate-900">retrieves</strong> matching chunks,{" "}
        <strong className="font-semibold text-slate-900">augments</strong> the prompt with them, and the LLM{" "}
        <strong className="font-semibold text-slate-900">generates</strong> the answer.
      </p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
        <RagClassic />
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">The production view: two loops around one database</h3>
      <p className="mt-3 text-slate-600">
        In production the same pipeline becomes two loops that run at different times: ingestion keeps the index fresh
        as documents change, and every question adds query rewriting, access trimming and reranking.
      </p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
        <FigureEight />
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">How RAG adds value</h3>
      <p className="mt-3 text-slate-600">The same question, asked with and without retrieval.</p>
      <RagValue />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Semantic search: finding by meaning</h3>
      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-2xl">
          <EmbeddingSpace />
        </div>
        <div className="space-y-3 text-slate-600">
          <p>
            An <strong className="font-semibold text-slate-900">embedding model</strong> turns text into a vector: a list of
            several hundred to a few thousand numbers. Texts with similar meaning get vectors that point in similar
            directions, even when they share no words.
          </p>
          <p>
            Search embeds the question with the <em>same</em> model and returns the stored vectors closest to it, usually
            measured by <strong className="font-semibold text-slate-900">cosine similarity</strong> (the angle between two
            vectors). The picture squashes those dimensions into two so you can see the neighbourhoods.
          </p>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Change the embedding model and every stored vector must be rebuilt, because vectors from different models
            can&apos;t be compared.
          </div>
        </div>
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Keyword, semantic or hybrid?</h3>
      <p className="mt-3 text-slate-600">Three test questions, three ways to search. Neither keyword nor semantic search wins alone.</p>
      <SearchModes />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Inside the vector database</h3>
      <p className="mt-3 text-slate-600">
        Each record holds the vector, the original text, metadata (source, date, department) and an access list. Comparing
        a query with millions of vectors one by one is too slow, so vector databases build an approximate nearest-neighbour
        (ANN) index that trades a little accuracy for a lot of speed.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {INDEXES.map((ix) => (
          <div key={ix.kind} className="rounded-xl border border-amber-200 bg-white p-4">
            <IndexGlyph kind={ix.kind} />
            <p className="mt-2 font-semibold text-slate-900">{ix.name}</p>
            <p className="mt-1 text-sm text-slate-600">{ix.d}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Where to run it</h3>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Vector database options">
        {STORES.map((s, i) => (
          <button
            key={s.group}
            role="tab"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${tab === i ? "text-white" : "bg-white text-slate-700 hover:border-slate-500"}`}
            style={tab === i ? { background: s.color, borderColor: s.color } : { borderColor: "#cbd5e1" }}
          >
            {s.group}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STORES[tab].items.map((it) => (
          <div key={it.name} className="rounded-xl border-2 bg-white p-4" style={{ borderColor: `${STORES[tab].color}55` }}>
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-slate-900">{it.name}</p>
              {it.managed && <span className="whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">Managed RAG</span>}
            </div>
            <p className="mt-1 text-sm text-slate-600">{it.note}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">&quot;Managed RAG&quot; services handle chunking, embedding and retrieval for you; the others store and search vectors that you produce.</p>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Chunking and embedding choices</h3>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-sky-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-700">Chunking strategies</p>
          <div className="mt-3 space-y-2">
            {CHUNKING.map((c, i) => (
              <div key={c.name} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-600 text-xs font-bold text-white">{i + 1}</span>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">{c.name}. </span>
                  {c.d}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-violet-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-violet-700">Embedding models</p>
          <ul className="mt-3 space-y-2">
            {EMBEDDINGS.map((e) => (
              <li key={e.name} className="text-sm">
                <span className="font-semibold text-slate-900">{e.name}</span>
                <span className="block text-xs text-slate-500">{e.where}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Patterns that improve answers</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PATTERNS.map((p) => (
          <div key={p.name} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-slate-900">{p.name}</p>
              <span className="whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">{p.tag}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{p.d}</p>
          </div>
        ))}
        <div className="rounded-xl border-2 border-rose-200 bg-rose-50 p-4">
          <p className="font-semibold text-rose-900">Security: retrieve only what the user may see</p>
          <p className="mt-1 text-sm text-rose-900/80">
            Store access lists with each chunk and filter on the user&apos;s identity at query time. Treat retrieved text as
            untrusted: it can carry prompt injection (see Model governance).
          </p>
        </div>
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">CAG: cache-augmented generation</h3>
      <p className="mt-3 text-slate-600">
        Context windows now hold hundreds of thousands of tokens, and providers can cache a prompt so that re-reading it
        is fast and cheap. CAG uses this: instead of searching for the right passages on every question, load the whole
        (small) knowledge base into the prompt once, cache it, and let every question reuse it.
      </p>
      <CagPanel />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">RAG pitfalls and how to fix them</h3>
      <p className="mt-3 text-slate-600">Most RAG failures happen before the model is called. Each problem is shown with its fix, grouped by stage.</p>
      <RagPitfalls />
      <a
        href="#hallucination"
        className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-900 transition hover:border-violet-400"
      >
        <span>
          <span className="font-semibold">Still getting made-up answers? </span>
          See the types of hallucination and the four layers that stop them, including Azure AI Foundry&apos;s built-in
          groundedness detection, in Model governance.
        </span>
        <span className="shrink-0 font-semibold">Go to Hallucination →</span>
      </a>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Making ingestion and retrieval fast</h3>
      <p className="mt-3 text-slate-600">
        Don&apos;t guess what is slow. Find the bottleneck, fix it, and measure again, because fixing one stage exposes the
        next. Use the toggles to compare before and after.
      </p>
      <RagPerformance />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Measuring a RAG system</h3>
      <p className="mt-3 text-slate-600">Score retrieval and answers separately, so you know which half to fix.</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {(["Retrieval", "Answer"] as const).map((stage) => (
          <div key={stage} className={`rounded-2xl border-2 p-4 ${stage === "Retrieval" ? "border-sky-200 bg-sky-50/50" : "border-violet-200 bg-violet-50/50"}`}>
            <p className={`text-[11px] font-bold uppercase tracking-widest ${stage === "Retrieval" ? "text-sky-700" : "text-violet-700"}`}>{stage}</p>
            <ul className="mt-2 space-y-2">
              {EVALS.filter((e) => e.stage === stage).map((e) => (
                <li key={e.metric} className="flex items-baseline gap-3 rounded-lg bg-white px-3 py-2 text-sm">
                  <span className="w-36 shrink-0 font-semibold text-slate-900">{e.metric}</span>
                  <span className="text-slate-600">{e.q}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">Tools: RAGAS, Azure AI Foundry evaluations, Amazon Bedrock evaluations, Vertex AI evaluation.</p>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">RAG, CAG or fine-tuning?</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {CHOICES.map((c, i) => (
          <div key={c.name} className={`rounded-2xl border-2 bg-white p-4 ${i === 0 ? "border-amber-400" : "border-slate-200"}`}>
            <p className="text-lg font-bold text-slate-900">{c.name}</p>
            <p className="mt-1 text-sm text-slate-700">
              <span className="font-semibold">Use when: </span>
              {c.when}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              <span className="font-semibold">Cost: </span>
              {c.cost}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
