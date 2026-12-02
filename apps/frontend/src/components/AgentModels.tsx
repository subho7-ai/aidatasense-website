import type { ReactNode } from "react";
import { LlmEngine } from "./LlmEngine";

// Eight model types that show up in AI agents. Instead of a flat star of eight boxes, the
// diagram treats the LLM as the baseline engine and shows the other seven as changes along four
// dimensions: what the model reads, what it produces, how it thinks and how it is built.

type Dimension = "core" | "input" | "output" | "thinking" | "build";
type Maturity = "Production" | "Emerging" | "Research";

const DIM: Record<Dimension, { label: string; question: string; color: string; soft: string; ring: string }> = {
  core: { label: "Baseline", question: "The engine underneath", color: "#d97706", soft: "bg-amber-50", ring: "border-amber-300" },
  input: { label: "Input", question: "What can it read?", color: "#0284c7", soft: "bg-sky-50", ring: "border-sky-300" },
  output: { label: "Output", question: "What does it produce?", color: "#059669", soft: "bg-emerald-50", ring: "border-emerald-300" },
  thinking: { label: "Thinking", question: "How does it think?", color: "#7c3aed", soft: "bg-violet-50", ring: "border-violet-300" },
  build: { label: "Build", question: "How is it built?", color: "#e11d48", soft: "bg-rose-50", ring: "border-rose-300" },
};

const MATURITY_TONE: Record<Maturity, string> = {
  Production: "bg-emerald-100 text-emerald-800",
  Emerging: "bg-amber-100 text-amber-800",
  Research: "bg-slate-200 text-slate-700",
};

type ModelType = {
  id: string;
  acronym: string;
  name: string;
  tagline: string;
  dim: Dimension;
  maturity: Maturity;
  how: string;
  steps: string[];
  agentUse: string;
  tradeOff: string;
  examples: string;
};

const MODELS: ModelType[] = [
  {
    id: "llm",
    acronym: "LLM",
    name: "Large language model",
    tagline: "Next token",
    dim: "core",
    maturity: "Production",
    how: "A decoder-only transformer, usually with tens to hundreds of billions of parameters, trained on huge amounts of text to predict the next token. GPT (generative pre-trained transformer) is the best-known family. It writes by repeating that one step: predict a token, add it to the input, predict again. Every other type on this page starts from this engine or changes one part of it.",
    steps: ["Text in", "Tokens", "Attention layers", "Next token", "Repeat"],
    agentUse: "The default brain of an agent: reading instructions, writing replies, choosing tools and summarising results.",
    tradeOff: "Answers in a single pass, so it can sound confident on problems that need checking.",
    examples: "GPT-4o, Llama 3, Mistral Large, Claude and Gemini base models",
  },
  {
    id: "vlm",
    acronym: "VLM",
    name: "Vision-language model",
    tagline: "Images + text",
    dim: "input",
    maturity: "Production",
    how: "A vision encoder turns an image into patch embeddings, a small projector maps them into the language model's token space, and the language model reads image and text together as one sequence.",
    steps: ["Image", "Vision encoder", "Projector", "Language model", "Answer"],
    agentUse: "Agents that see: reading screenshots, scanned invoices, charts and dashboards, or checking that a UI action worked.",
    tradeOff: "Images cost many tokens, and fine detail such as small text or exact counts is still error-prone.",
    examples: "GPT-4o, Gemini, Claude, Qwen2.5-VL, LLaVA",
  },
  {
    id: "lcm",
    acronym: "LCM",
    name: "Large concept model",
    tagline: "Whole ideas",
    dim: "output",
    maturity: "Research",
    how: "Instead of predicting the next token, it predicts the next sentence as a single embedding (a 'concept') in a language-independent space, then decodes that concept into words in any supported language.",
    steps: ["Sentences", "Concept embeddings", "Predict next concept", "Decode to any language"],
    agentUse: "Long-form planning and summarising across languages, where the agent should reason about ideas rather than words.",
    tradeOff: "Early research from Meta (2024). Not yet a drop-in model you can call from an agent framework.",
    examples: "Meta FAIR Large Concept Model on the SONAR embedding space",
  },
  {
    id: "lam",
    acronym: "LAM",
    name: "Large action model",
    tagline: "Uses tools",
    dim: "output",
    maturity: "Emerging",
    how: "A language model fine-tuned on action traces so its output is an action, not prose: a function call with valid arguments, an API request, or a click and keystroke on a screen. The agent runtime executes the action and feeds the result back.",
    steps: ["Goal", "Pick tool", "Structured call", "Runtime executes", "Observe result"],
    agentUse: "The 'hands' of an agent: calling MCP tools, filling forms, operating apps through computer use.",
    tradeOff: "Actions change real systems, so it needs tight permissions, approval steps and audit logs (see Agent governance).",
    examples: "Salesforce xLAM, computer-use models such as Claude computer use and OpenAI CUA",
  },
  {
    id: "lrm",
    acronym: "LRM",
    name: "Large reasoning model",
    tagline: "Think, then check",
    dim: "thinking",
    maturity: "Production",
    how: "Trained with reinforcement learning to write a long chain of thought before answering: break the problem down, try an approach, check it and backtrack. It spends more compute at answer time to get harder problems right.",
    steps: ["Question", "Think step by step", "Self-check", "Backtrack if wrong", "Final answer"],
    agentUse: "The planner: multi-step tasks, maths, code, data analysis and deciding which tools to call in what order.",
    tradeOff: "Slower and more expensive per answer. Overkill for simple lookups and chit-chat.",
    examples: "OpenAI o3, DeepSeek-R1, Claude with extended thinking, Gemini thinking models",
  },
  {
    id: "hrm",
    acronym: "HRM",
    name: "Hierarchical reasoning model",
    tagline: "Slow + fast loop",
    dim: "thinking",
    maturity: "Research",
    how: "Two recurrent modules work at different speeds. A slow high-level module sets an abstract plan; a fast low-level module runs many quick steps under that plan, then reports back so the plan can be updated. It reasons in its hidden state rather than in written text.",
    steps: ["Slow planner sets goal", "Fast worker iterates", "Report back", "Plan updates", "Answer"],
    agentUse: "Puzzle-like search problems (scheduling, routing, constraint solving) as a specialised tool an agent can call.",
    tradeOff: "A research architecture (Sapient Intelligence, 2025) with about 27M parameters; strong on puzzles, not a general chat model.",
    examples: "Sapient HRM on Sudoku, mazes and ARC-AGI tasks",
  },
  {
    id: "moe",
    acronym: "MoE",
    name: "Mixture of experts",
    tagline: "Router + experts",
    dim: "build",
    maturity: "Production",
    how: "Each layer holds many 'expert' sub-networks. A small router sends every token to only the top few experts, so the model has a huge total size but uses only a fraction of it for each token.",
    steps: ["Token", "Router scores experts", "Top-2 experts run", "Weighted merge", "Next layer"],
    agentUse: "Large, capable models that stay fast and affordable to serve, which matters when an agent makes many calls per task.",
    tradeOff: "All experts must sit in memory, so hosting needs a lot of GPU memory even though each token is cheap.",
    examples: "Mixtral 8x7B, DeepSeek-V3 (671B total, 37B active), Qwen3-235B-A22B, Llama 4",
  },
  {
    id: "slm",
    acronym: "SLM",
    name: "Small language model",
    tagline: "Runs on phones",
    dim: "build",
    maturity: "Production",
    how: "A model of roughly 1 to 10 billion parameters, usually distilled from a larger model and quantised so it runs on a laptop, phone or edge device with low latency and no data leaving the device.",
    steps: ["Large teacher", "Distil", "Quantise", "Run on device"],
    agentUse: "Fast, cheap steps: routing requests, classifying intent, redacting personal data, or working offline.",
    tradeOff: "Less knowledge and weaker multi-step reasoning, so hand hard steps to a bigger model.",
    examples: "Phi-4-mini, Gemma 3, Llama 3.2 1B/3B, Qwen3 small models",
  },
];

const byId = (id: string) => MODELS.find((m) => m.id === id)!;

// ---------- Icons: one recognisable symbol per model type (24x24 grid, stroke style) ----------

const ICON_HINT: Record<string, string> = {
  llm: "Writes text",
  vlm: "Sees",
  lcm: "Ideas",
  lam: "Acts",
  lrm: "Reasons",
  hrm: "Layers",
  moe: "Routes",
  slm: "On device",
};

function IconPaths({ id }: { id: string }) {
  switch (id) {
    case "llm":
      return (
        <>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          <path d="M7 8h10M7 12h6" />
        </>
      );
    case "vlm":
      return (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
          <circle cx={12} cy={12} r={3} />
        </>
      );
    case "lcm":
      return (
        <>
          <path d="M9 18h6M10 22h4" />
          <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V18h6v-1.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" />
        </>
      );
    case "lam":
      return (
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      );
    case "lrm":
      return (
        <>
          <path d="M12 5a3 3 0 0 0-5.8-1A3 3 0 0 0 4 8a3 3 0 0 0 0 6 3 3 0 0 0 2.2 4A3 3 0 0 0 12 19z" />
          <path d="M12 5a3 3 0 0 1 5.8-1A3 3 0 0 1 20 8a3 3 0 0 1 0 6 3 3 0 0 1-2.2 4A3 3 0 0 1 12 19z" />
          <path d="M12 5v14M8 9.5h1.5M14.5 13.5H16" />
        </>
      );
    case "hrm":
      return (
        <>
          <rect x={8} y={2} width={8} height={6} rx={1.5} />
          <rect x={2} y={16} width={7} height={6} rx={1.5} />
          <rect x={15} y={16} width={7} height={6} rx={1.5} />
          <path d="M12 8v4M5.5 16v-4h13v4" />
        </>
      );
    case "moe":
      return (
        <>
          <circle cx={5} cy={12} r={2.5} />
          <circle cx={19} cy={5} r={2.5} />
          <circle cx={19} cy={12} r={2.5} />
          <circle cx={19} cy={19} r={2.5} />
          <path d="M7.5 12h9M7 10.5l9.5-4.5M7 13.5l9.5 4.5" />
        </>
      );
    case "slm":
      return (
        <>
          <rect x={6} y={2} width={12} height={20} rx={2.5} />
          <path d="M11 18h2" />
        </>
      );
    default:
      return null;
  }
}

/** Icon inside an SVG diagram: a soft disc with the symbol, centred on (cx, cy). */
function DiagramIcon({ id, cx, cy, color, size = 44, dark = false }: { id: string; cx: number; cy: number; color: string; size?: number; dark?: boolean }) {
  const scale = (size * 0.56) / 24;
  return (
    <g>
      <circle cx={cx} cy={cy} r={size / 2} fill={color} opacity={dark ? 0.22 : 0.12} />
      <circle cx={cx} cy={cy} r={size / 2} fill="none" stroke={color} strokeWidth={1.5} opacity={0.5} />
      <g transform={`translate(${cx - 12 * scale} ${cy - 12 * scale}) scale(${scale})`} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <IconPaths id={id} />
      </g>
    </g>
  );
}

/** Icon in HTML. */
function ModelIcon({ id, color, className = "h-12 w-12" }: { id: string; color: string; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full border ${className}`} style={{ borderColor: `${color}66`, background: `${color}1a` }} title={ICON_HINT[id]}>
      <svg viewBox="0 0 24 24" className="h-[56%] w-[56%]" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <IconPaths id={id} />
      </svg>
    </span>
  );
}

// ---------- Hero diagram: LLM core chip with four sides of variation ----------

type TileSpec = { id: string; x: number; y: number; w: number; h: number; pin: [number, number]; end: [number, number] };

const TILES: TileSpec[] = [
  { id: "vlm", x: 450, y: 50, w: 300, h: 112, pin: [600, 262], end: [600, 162] },
  { id: "lcm", x: 860, y: 196, w: 290, h: 112, pin: [740, 330], end: [860, 252] },
  { id: "lam", x: 860, y: 434, w: 290, h: 112, pin: [740, 430], end: [860, 490] },
  { id: "lrm", x: 300, y: 600, w: 280, h: 112, pin: [560, 498], end: [440, 600] },
  { id: "hrm", x: 620, y: 600, w: 280, h: 112, pin: [640, 498], end: [760, 600] },
  { id: "moe", x: 50, y: 196, w: 290, h: 112, pin: [460, 330], end: [340, 252] },
  { id: "slm", x: 50, y: 434, w: 290, h: 112, pin: [460, 430], end: [340, 490] },
];

function curve([x1, y1]: [number, number], [x2, y2]: [number, number]) {
  const horizontal = Math.abs(x2 - x1) > Math.abs(y2 - y1);
  return horizontal
    ? `M${x1} ${y1} C${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`
    : `M${x1} ${y1} C${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`;
}

function SideLabel({ x, y, dim, anchor = "middle" }: { x: number; y: number; dim: Dimension; anchor?: "start" | "middle" | "end" }) {
  const d = DIM[dim];
  return (
    <g>
      <text x={x} y={y} textAnchor={anchor} fontSize={12} fontWeight={800} letterSpacing={2} fill={d.color}>
        {d.label.toUpperCase()}
      </text>
      <text x={x} y={y + 18} textAnchor={anchor} fontSize={13} fill="#475569">
        {d.question}
      </text>
    </g>
  );
}

function ModelChipDiagram() {
  const pinsTop = [520, 560, 600, 640, 680];
  const pinsSide = [300, 340, 380, 420, 460];
  return (
    <svg viewBox="0 0 1200 740" className="w-full min-w-[760px]" role="img" aria-label="An LLM as the base engine, with seven model types that change its input, output, thinking or build">
      <defs>
        <pattern id="models-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#cbd5e1" />
        </pattern>
        <radialGradient id="models-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1200} height={740} rx={20} fill="#f8fafc" />
      <rect x={0} y={0} width={1200} height={740} rx={20} fill="url(#models-dots)" />

      {/* connectors */}
      {TILES.map((t) => {
        const color = DIM[byId(t.id).dim].color;
        return (
          <g key={`c-${t.id}`}>
            <path d={curve(t.pin, t.end)} fill="none" stroke={color} strokeWidth={2.5} strokeDasharray="6 6" opacity={0.85} />
            <circle cx={t.end[0]} cy={t.end[1]} r={4} fill={color} />
          </g>
        );
      })}

      {/* core chip */}
      <circle cx={600} cy={380} r={210} fill="url(#models-glow)" />
      {pinsTop.map((px) => (
        <g key={`p-${px}`}>
          <rect x={px - 5} y={246} width={10} height={16} rx={2} fill="#94a3b8" />
          <rect x={px - 5} y={498} width={10} height={16} rx={2} fill="#94a3b8" />
        </g>
      ))}
      {pinsSide.map((py) => (
        <g key={`s-${py}`}>
          <rect x={444} y={py - 5} width={16} height={10} rx={2} fill="#94a3b8" />
          <rect x={740} y={py - 5} width={16} height={10} rx={2} fill="#94a3b8" />
        </g>
      ))}
      <rect x={460} y={262} width={280} height={236} rx={22} fill="#1e293b" stroke="#f59e0b" strokeWidth={3} />
      <rect x={476} y={278} width={248} height={204} rx={14} fill="none" stroke="#334155" strokeDasharray="3 5" />
      <text x={600} y={306} textAnchor="middle" fontSize={11} fontWeight={800} letterSpacing={2} fill="#fbbf24">BASELINE ENGINE</text>
      <DiagramIcon id="llm" cx={700} cy={340} color="#fbbf24" size={36} dark />
      <text x={580} y={358} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fbbf24">LLM</text>
      <text x={600} y={384} textAnchor="middle" fontSize={15} fill="#e2e8f0">Predicts the next token</text>
      {/* token strip */}
      {["The", "agent", "booked", "a"].map((w, i) => (
        <g key={w}>
          <rect x={490 + i * 48} y={406} width={44} height={24} rx={6} fill="#334155" />
          <text x={512 + i * 48} y={422} textAnchor="middle" fontSize={11} fill="#cbd5e1">{w}</text>
        </g>
      ))}
      <rect x={684} y={406} width={40} height={24} rx={6} fill="#f59e0b" />
      <text x={704} y={422} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1e293b">room</text>
      <text x={600} y={460} textAnchor="middle" fontSize={11} fill="#94a3b8">one token at a time, then repeat</text>

      {/* side labels */}
      <SideLabel x={600} y={22} dim="input" />
      <SideLabel x={1150} y={360} dim="output" anchor="end" />
      <SideLabel x={50} y={360} dim="build" anchor="start" />
      <SideLabel x={600} y={570} dim="thinking" />

      {/* tiles */}
      {TILES.map((t) => {
        const m = byId(t.id);
        const color = DIM[m.dim].color;
        const research = m.maturity === "Research";
        return (
          <a key={t.id} href={`#model-${t.id}`}>
            <g className="cursor-pointer">
              <rect x={t.x} y={t.y} width={t.w} height={t.h} rx={16} fill="#ffffff" stroke={color} strokeWidth={2} strokeDasharray={research ? "7 5" : undefined} />
              <rect x={t.x} y={t.y} width={8} height={t.h} rx={4} fill={color} />
              <text x={t.x + 26} y={t.y + 44} fontSize={30} fontWeight={800} fill={color}>
                {m.acronym}
                {m.maturity !== "Production" && <tspan fill="#f59e0b" dx={2} dy={-8} fontSize={26}>*</tspan>}
              </text>
              <text x={t.x + 26} y={t.y + 70} fontSize={14} fontWeight={600} fill="#0f172a">{m.tagline}</text>
              <text x={t.x + 26} y={t.y + 92} fontSize={12} fill="#64748b">{m.name}</text>
              <DiagramIcon id={t.id} cx={t.x + t.w - 46} cy={t.y + 50} color={color} size={56} />
              <text x={t.x + t.w - 46} y={t.y + 96} textAnchor="middle" fontSize={10} fontWeight={700} letterSpacing={1} fill={color}>{ICON_HINT[t.id].toUpperCase()}</text>
            </g>
          </a>
        );
      })}

      {/* research markers: link to the timeline */}
      {TILES.filter((t) => byId(t.id).maturity !== "Production").map((t) => (
        <a key={`r-${t.id}`} href={`#research-${t.id}`}>
          <g className="cursor-pointer">
            <rect x={t.x + t.w - 118} y={t.y - 12} width={104} height={24} rx={12} fill="#f59e0b" />
            <text x={t.x + t.w - 66} y={t.y + 4} textAnchor="middle" fontSize={11} fontWeight={800} letterSpacing={1} fill="#ffffff">* TIMELINE</text>
          </g>
        </a>
      ))}

      {/* corner notes */}
      <g>
        <rect x={50} y={50} width={330} height={112} rx={14} fill="#fffbeb" stroke="#fcd34d" />
        <text x={68} y={78} fontSize={13} fontWeight={800} fill="#92400e">Types stack, they don&apos;t compete</text>
        <text x={68} y={100} fontSize={12} fill="#78350f">One frontier model can be LLM + VLM</text>
        <text x={68} y={118} fontSize={12} fill="#78350f">+ MoE + LRM at the same time. Pick</text>
        <text x={68} y={136} fontSize={12} fill="#78350f">by what the agent step needs.</text>
      </g>
      <g>
        <rect x={860} y={50} width={290} height={112} rx={14} fill="#ffffff" stroke="#e2e8f0" />
        <text x={878} y={78} fontSize={13} fontWeight={800} fill="#0f172a">How to read the tiles</text>
        <rect x={878} y={92} width={34} height={16} rx={5} fill="#fff" stroke="#64748b" strokeWidth={1.5} />
        <text x={922} y={105} fontSize={12} fill="#475569">In production</text>
        <rect x={878} y={120} width={34} height={16} rx={5} fill="#fff" stroke="#64748b" strokeWidth={1.5} strokeDasharray="5 4" />
        <text x={922} y={133} fontSize={12} fill="#475569">Research stage</text>
        <text x={895} y={160} textAnchor="middle" fontSize={22} fontWeight={800} fill="#f59e0b">*</text>
        <text x={922} y={153} fontSize={12} fill="#475569">Emerging or research: timeline</text>
      </g>
    </svg>
  );
}

// ---------- Team diagram: one agent, several models ----------

const TEAM = [
  { id: "slm", role: "Triage", line: "Classify intent, strip personal data", angle: -90 },
  { id: "lrm", role: "Plan", line: "Break the task into steps", angle: -18 },
  { id: "lam", role: "Act", line: "Call tools through MCP", angle: 54 },
  { id: "vlm", role: "Check", line: "Read the screen or document", angle: 126 },
  { id: "moe", role: "Respond", line: "Write the answer at scale", angle: 198 },
];

function TeamDiagram() {
  const cx = 450;
  const cy = 250;
  const r = 175;
  const pts = TEAM.map((t) => {
    const a = (t.angle * Math.PI) / 180;
    return { ...t, x: cx + r * 1.45 * Math.cos(a), y: cy + r * Math.sin(a) };
  });
  return (
    <svg viewBox="0 0 900 500" className="w-full min-w-[640px]" role="img" aria-label="An agent loop that uses a different model type at each step">
      <rect x={0} y={0} width={900} height={500} rx={20} fill="#0f172a" />
      <ellipse cx={cx} cy={cy} rx={r * 1.45} ry={r} fill="none" stroke="#fbbf24" strokeWidth={2} strokeDasharray="2 9" strokeLinecap="round" />
      {pts.map((p, i) => {
        const next = pts[(i + 1) % pts.length];
        const mx = (p.x + next.x) / 2;
        const my = (p.y + next.y) / 2;
        const ang = (Math.atan2(next.y - p.y, next.x - p.x) * 180) / Math.PI;
        return <path key={`a-${p.id}`} d="M-7 -6 L5 0 L-7 6" transform={`translate(${mx + (mx - cx) * 0.06} ${my + (my - cy) * 0.06}) rotate(${ang})`} fill="none" stroke="#fbbf24" strokeWidth={2.5} />;
      })}
      <circle cx={cx} cy={cy} r={70} fill="#fbbf24" />
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize={22} fontWeight={800} fill="#1e293b">Agent</text>
      <text x={cx} y={cy + 18} textAnchor="middle" fontSize={13} fill="#1e293b">loop</text>
      {pts.map((p) => {
        const m = byId(p.id);
        const color = DIM[m.dim].color;
        return (
          <g key={p.id} transform={`translate(${p.x - 110} ${p.y - 38})`}>
            <rect width={220} height={76} rx={14} fill="#1e293b" stroke={color} strokeWidth={2} />
            <DiagramIcon id={p.id} cx={28} cy={24} color={color} size={30} dark />
            <text x={50} y={30} fontSize={18} fontWeight={800} fill={color}>{m.acronym}</text>
            <text x={206} y={28} textAnchor="end" fontSize={11} fontWeight={800} letterSpacing={1.5} fill="#e2e8f0">{p.role.toUpperCase()}</text>
            <text x={14} y={54} fontSize={12} fill="#cbd5e1">{p.line}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ---------- Research watch: types that are not yet production-ready ----------

type Milestone = { when: string; what: string; next?: boolean };
type ResearchEntry = { status: string; timeline: Milestone[] };

const RESEARCH: Record<string, ResearchEntry> = {
  lam: {
    status: "Tool calling is mainstream. Controlling screens and apps still ships mostly as preview or beta.",
    timeline: [
      { when: "Jan 2024", what: "Rabbit shows the R1 device at CES and makes the term \"large action model\" popular." },
      { when: "Mid 2024", what: "Salesforce releases xLAM, open models fine-tuned for function calling, including the 1B \"Tiny Giant\"." },
      { when: "Oct 2024", what: "Anthropic releases computer use in public beta: Claude operates a desktop through screenshots, mouse and keyboard." },
      { when: "Jan 2025", what: "OpenAI launches Operator, built on its Computer-Using Agent (CUA) model." },
      { when: "Oct 2025", what: "Google releases the Gemini 2.5 Computer Use model for browser control." },
      { when: "Next", what: "Watch for computer use leaving preview, and for scores on OSWorld and WebArena reaching human level.", next: true },
    ],
  },
  lcm: {
    status: "Open research code from Meta. Not a hosted model you can call from an agent framework.",
    timeline: [
      { when: "Aug 2023", what: "Meta releases SONAR, a sentence embedding space covering about 200 languages plus speech. LCM is built on it." },
      { when: "Dec 2024", what: "Meta FAIR publishes the Large Concept Model paper and open-sources the training code, with models of up to 7B parameters." },
      { when: "2025–26", what: "Follow-up research on concept-level and latent-space reasoning. No major cloud model catalogue offers an LCM yet." },
      { when: "Next", what: "Watch for concept-level planning showing up inside mainstream models rather than as a separate model.", next: true },
    ],
  },
  hrm: {
    status: "A small research architecture for puzzle-like reasoning. Promising, but its results are being re-examined.",
    timeline: [
      { when: "Jun 2025", what: "Sapient Intelligence publishes HRM: 27M parameters, trained on about 1,000 examples, strong on Sudoku-Extreme, Maze-Hard and ARC-AGI-1." },
      { when: "Jul 2025", what: "Code and checkpoints are open-sourced." },
      { when: "Aug 2025", what: "The ARC Prize team reproduces the results and finds most of the gain comes from the outer refinement loop, not the two-level hierarchy." },
      { when: "Oct 2025", what: "Samsung's Tiny Recursive Model (TRM, about 7M parameters) simplifies the idea to one small network and scores higher on ARC-AGI." },
      { when: "Next", what: "Watch for recursive reasoners packaged as tools that an agent calls for scheduling, routing or constraint problems.", next: true },
    ],
  },
};

function ResearchWatch() {
  const ids = Object.keys(RESEARCH);
  return (
    <div id="research-watch" className="mt-10 scroll-mt-24 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 pt-1.5 text-2xl font-extrabold leading-none text-white">*</span>
        <h3 className="text-lg font-semibold text-slate-900">Research watch</h3>
        <span className="text-sm text-slate-600">Types marked * are emerging or still in research.</span>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {ids.map((id) => {
          const m = byId(id);
          const d = DIM[m.dim];
          const r = RESEARCH[id];
          return (
            <section key={id} id={`research-${id}`} className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <ModelIcon id={id} color={d.color} className="h-10 w-10" />
                <div className="min-w-0">
                  <a href={`#model-${id}`} className="text-xl font-extrabold hover:underline" style={{ color: d.color }}>
                    {m.acronym}
                    <span className="text-amber-500">*</span>
                  </a>
                  <p className="text-xs text-slate-500">{m.name}</p>
                </div>
                <span className={`ml-auto whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${MATURITY_TONE[m.maturity]}`}>{m.maturity}</span>
              </div>
              <p className="mt-3 text-sm text-slate-700">{r.status}</p>
              <ol className="relative mt-4 space-y-4 border-l-2 pl-5" style={{ borderColor: `${d.color}55` }}>
                {r.timeline.map((t) => (
                  <li key={t.when + t.what} className="relative">
                    <span
                      className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2"
                      style={t.next ? { borderColor: d.color, background: "#fff", borderStyle: "dashed" } : { borderColor: d.color, background: d.color }}
                    />
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: t.next ? "#64748b" : d.color }}>{t.when}</p>
                    <p className={`text-sm ${t.next ? "italic text-slate-500" : "text-slate-700"}`}>{t.what}</p>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-slate-500">
        Timeline checked to mid-2026. Research moves quickly, so confirm against the original papers before relying on
        it.
      </p>
    </div>
  );
}

// ---------- Detail cards ----------

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">{title}</p>
      <div className="mt-1 text-sm text-slate-700">{children}</div>
    </div>
  );
}

function ModelCard({ m }: { m: ModelType }) {
  const d = DIM[m.dim];
  return (
    <article id={`model-${m.id}`} className={`scroll-mt-24 overflow-hidden rounded-2xl border-2 bg-white ${d.ring}`}>
      <header className={`flex items-start justify-between gap-3 px-5 py-4 ${d.soft}`}>
        <div className="flex items-center gap-4">
          <ModelIcon id={m.id} color={d.color} className="h-14 w-14" />
        <div>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold" style={{ color: d.color }}>
              {m.acronym}
              {RESEARCH[m.id] && (
                <a href={`#research-${m.id}`} className="ml-0.5 align-super text-2xl text-amber-500 hover:text-amber-600" title="See the research timeline">
                  *
                </a>
              )}
            </span>
            <span className="text-sm font-semibold text-slate-800">{m.tagline}</span>
          </div>
          <p className="mt-0.5 text-sm text-slate-600">{m.name}</p>
        </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white" style={{ background: d.color }}>
            {d.label}
          </span>
          {RESEARCH[m.id] ? (
            <a href={`#research-${m.id}`} className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold hover:underline ${MATURITY_TONE[m.maturity]}`}>
              {m.maturity} * timeline ↓
            </a>
          ) : (
            <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${MATURITY_TONE[m.maturity]}`}>{m.maturity}</span>
          )}
        </div>
      </header>
      <div className="space-y-4 px-5 py-4">
        <p className="text-sm text-slate-700">{m.how}</p>
        <ol className="flex flex-wrap items-center gap-1.5">
          {m.steps.map((step, i) => (
            <li key={step} className="flex items-center gap-1.5">
              <span className="rounded-lg border px-2 py-1 text-xs font-medium text-slate-800" style={{ borderColor: d.color }}>
                {step}
              </span>
              {i < m.steps.length - 1 && <span className="text-xs font-bold" style={{ color: d.color }}>→</span>}
            </li>
          ))}
        </ol>
        <div className="grid gap-3 sm:grid-cols-2">
          <Section title="In an agent">{m.agentUse}</Section>
          <Section title="Trade-off">{m.tradeOff}</Section>
        </div>
        <Section title="Examples">{m.examples}</Section>
      </div>
    </article>
  );
}

// Detail order: LLM, SLM (same engine, smaller), the production variants, then emerging and research types.
type Group = { key: string; color: string; label: string; question: string; ids: string[] };
const GROUPS: Group[] = [
  { key: "llm", color: DIM.core.color, label: "1 · LLM", question: "The engine underneath", ids: ["llm"] },
  { key: "slm", color: DIM.build.color, label: "2 · SLM", question: "The same engine, made small", ids: ["slm"] },
  { key: "production", color: "#059669", label: "3 · In production", question: "Each changes one part of the engine", ids: ["vlm", "lrm", "moe"] },
  { key: "research", color: "#d97706", label: "4 · * Emerging and research", question: "See the Research watch timelines below", ids: ["lam", "lcm", "hrm"] },
];

const LLM_VS_SLM = [
  { aspect: "Size", llm: "Tens of billions to trillions of parameters", slm: "Roughly 1 to 10 billion parameters" },
  { aspect: "Made by", llm: "Training from scratch on trillions of tokens", slm: "Distilling a larger model, then quantising" },
  { aspect: "Runs on", llm: "GPU clusters, called through an API", slm: "A laptop, phone, edge device or one small GPU" },
  { aspect: "Speed and cost", llm: "Slower, paid per token", slm: "Fast, near-zero cost per call once deployed" },
  { aspect: "Strength", llm: "Broad knowledge, multi-step reasoning", slm: "One narrow job done well, cheap to fine-tune" },
  { aspect: "Privacy", llm: "Data goes to the provider unless self-hosted", slm: "Can run fully offline on the device" },
];

function LlmVsSlm() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="grid grid-cols-[7rem_1fr_1fr] bg-slate-50 text-[11px] font-bold uppercase tracking-widest">
        <span className="px-3 py-2 text-slate-500">LLM vs SLM</span>
        <span className="px-3 py-2" style={{ color: DIM.core.color }}>LLM</span>
        <span className="px-3 py-2" style={{ color: DIM.build.color }}>SLM</span>
      </div>
      {LLM_VS_SLM.map((r) => (
        <div key={r.aspect} className="grid grid-cols-[7rem_1fr_1fr] border-t border-slate-100 text-sm">
          <span className="px-3 py-2 font-semibold text-slate-800">{r.aspect}</span>
          <span className="px-3 py-2 text-slate-700">{r.llm}</span>
          <span className="px-3 py-2 text-slate-700">{r.slm}</span>
        </div>
      ))}
      <p className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500">
        Same transformer, same next-token prediction. In an agent the SLM takes the fast, frequent steps and hands hard
        ones to the LLM.
      </p>
    </div>
  );
}

export function AgentModels() {
  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">Models</h2>
      <p className="mt-3 text-slate-600">
        Eight model types show up in AI agents. They are easier to understand as variations on one engine than as eight
        separate things. The large language model (LLM), a next-token transformer, is the baseline. Each of the other seven changes one thing:
        what the model can <strong className="font-semibold text-slate-900">read</strong>, what it{" "}
        <strong className="font-semibold text-slate-900">produces</strong>, how it{" "}
        <strong className="font-semibold text-slate-900">thinks</strong>, or how it is{" "}
        <strong className="font-semibold text-slate-900">built</strong>.
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
        <ModelChipDiagram />
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Each type in detail</h3>
      {GROUPS.map((g) => {
        const models = g.ids.map(byId);
        return (
          <div key={g.key} className="mt-6">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ background: g.color }} />
              <span className="text-sm font-bold uppercase tracking-widest" style={{ color: g.color }}>{g.label}</span>
              <span className="text-sm text-slate-500">{g.question}</span>
            </div>
            <div className={`mt-3 grid gap-4 ${models.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {models.map((m, i) => (
                <div key={m.id} className={models.length % 2 === 1 && models.length > 1 && i === models.length - 1 ? "lg:col-span-2" : ""}>
                  <ModelCard m={m} />
                </div>
              ))}
            </div>
            {g.key === "llm" && (
              <div className="mt-4">
                <LlmEngine />
              </div>
            )}
            {g.key === "slm" && (
              <div className="mt-4">
                <LlmVsSlm />
              </div>
            )}
          </div>
        );
      })}

      <ResearchWatch />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">One agent, a team of models</h3>
      <p className="mt-3 text-slate-600">
        A production agent rarely uses one model for everything. A cheap small model handles triage, a reasoning model
        plans, an action-tuned model calls tools, a vision model checks the result, and a large MoE model writes the
        reply. In Azure, the AI gateway described in Agent runtime &amp; tooling routes each step to the right model.
      </p>
      <div className="mt-4 overflow-x-auto rounded-2xl">
        <TeamDiagram />
      </div>
    </div>
  );
}
