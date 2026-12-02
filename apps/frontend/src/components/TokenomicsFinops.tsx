// Tokenomics and FinOps: how a token bill is built, the Foundry deployment options (pay per
// token through to GPUs by the hour), Fireworks pay-per-token billing, four ways to charge
// business units that share one model through the gateway, and the Ignite 2026 FinOps additions.
import { useState } from "react";

// ---------- 1. How a token bill is built ----------

const BILL_LINES = [
  { label: "Input tokens", eg: "prompt, system message, retrieved chunks", rate: "base rate", color: "#0284c7" },
  { label: "Cached input", eg: "repeated prefix reused from the cache", rate: "discounted", color: "#0d9488" },
  { label: "Output tokens", eg: "the answer, plus any reasoning tokens", rate: "several × input", color: "#7c3aed" },
  { label: "Extras", eg: "tool calls, search, router fee, hosted compute", rate: "per call or hour", color: "#d97706" },
];

function BillFormula() {
  return (
    <div className="mt-4 flex flex-wrap items-stretch gap-2 lg:flex-nowrap">
      {BILL_LINES.map((b, i) => (
        <div key={b.label} className="flex min-w-[9rem] flex-1 items-stretch gap-2">
          {i > 0 && <span className="self-center text-xl font-bold text-slate-400">+</span>}
          <div className="min-w-0 flex-1 rounded-xl border-2 bg-white p-3" style={{ borderColor: b.color }}>
            <p className="text-sm font-semibold" style={{ color: b.color }}>{b.label}</p>
            <p className="mt-1 text-xs text-slate-500">{b.eg}</p>
            <p className="mt-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">{b.rate}</p>
          </div>
        </div>
      ))}
      <span className="self-center text-xl font-bold text-slate-400">=</span>
      <div className="flex min-w-[9rem] flex-1 flex-col justify-center rounded-xl bg-slate-900 p-3 text-white">
        <p className="text-sm font-semibold">Cost per request</p>
        <p className="mt-1 text-xs text-slate-300">multiply by requests to get cost per conversation, per user, per BU</p>
      </div>
    </div>
  );
}

const LEVERS = [
  { t: "Trim the prompt", d: "Fewer, better retrieved chunks; shorter system messages. Input is usually most of the tokens." },
  { t: "Cache the prefix", d: "Put the fixed part of the prompt first so prompt caching can discount it." },
  { t: "Cap the output", d: "Set max tokens and reasoning effort; ask for concise formats." },
  { t: "Right-size the model", d: "A small model or the model router for easy requests; frontier models only where needed." },
  { t: "Batch what can wait", d: "Overnight jobs through Batch at about half the price." },
  { t: "Commit when steady", d: "Move predictable, high-volume traffic to provisioned throughput and reservations." },
];

// ---------- 2. Deployment options in Foundry ----------

type DeployId = "batch" | "standard" | "partner" | "ptu" | "gpu";

const DEPLOY: { id: DeployId; name: string; sub: string; unit: string; color: string; detail: { best: string; how: string; watch: string; chargeback: string } }[] = [
  {
    id: "batch",
    name: "Batch",
    sub: "Global or Data Zone",
    unit: "per token, ~50% off",
    color: "#0d9488",
    detail: {
      best: "Large jobs that can wait: classification, summarising archives, evaluations.",
      how: "Upload a file of requests; results come back within 24 hours. Separate quota from real-time traffic.",
      watch: "No real-time answers; jobs can take the full window.",
      chargeback: "Easy: each job belongs to one team, so tag the job or use one deployment per team.",
    },
  },
  {
    id: "standard",
    name: "Standard",
    sub: "Global · Data Zone · Regional",
    unit: "per 1M tokens",
    color: "#0284c7",
    detail: {
      best: "The default. Variable or unpredictable traffic, new apps, experiments.",
      how: "Serverless and shared: you pay only for input and output tokens. Global routes to any region; Data Zone keeps processing in a US, EU or APAC zone; Regional keeps it in one region.",
      watch: "Rate limits (tokens per minute) and latency can vary at peak; residency rules may rule out Global.",
      chargeback: "Natural fit: tokens per BU × the token price. Meter at the gateway or with Foundry cost views.",
    },
  },
  {
    id: "partner",
    name: "Partner serverless",
    sub: "Fireworks, other providers",
    unit: "per 1M tokens",
    color: "#7c3aed",
    detail: {
      best: "Open-weight models (Llama, Qwen, DeepSeek and others) without running GPUs yourself.",
      how: "Hosted by the partner, deployed and billed through Foundry and your Azure invoice. See the Fireworks panel below.",
      watch: "Region and model availability is narrower; some models move to provisioned-only over time.",
      chargeback: "Same as Standard: tokens per BU × the model’s token price.",
    },
  },
  {
    id: "ptu",
    name: "Provisioned (PTU)",
    sub: "Global · Data Zone · Regional",
    unit: "per PTU per hour",
    color: "#4f46e5",
    detail: {
      best: "Steady, high-volume production traffic that needs predictable latency.",
      how: "Reserve throughput units for a model. You pay per PTU-hour whether or not you send traffic; monthly or yearly reservations lower the rate. Overflow can spill over to a Standard deployment.",
      watch: "Idle capacity is still billed. Reservations are a discount, not a capacity guarantee.",
      chargeback: "Hardest: a fixed cost to split. Usually by share of tokens used, with spillover charged at Standard rates.",
    },
  },
  {
    id: "gpu",
    name: "Managed compute (GPU)",
    sub: "Your own dedicated VMs",
    unit: "per GPU per hour",
    color: "#be123c",
    detail: {
      best: "Open or fine-tuned models you want to host on dedicated hardware, with full control.",
      how: "Foundry deploys the model onto GPU VMs in your subscription and bills per accelerator per hour. GPU quota is separate from normal VM quota.",
      watch: "You pay while the endpoint runs, busy or idle. Sizing and scaling are your job.",
      chargeback: "Like any VM: tag the endpoint to an owner, or split the hours by share of requests.",
    },
  },
];

function DeploySpectrum() {
  const [sel, setSel] = useState<DeployId>("standard");
  const d = DEPLOY.find((x) => x.id === sel)!;
  return (
    <div className="mt-4">
      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-5 gap-2">
            {DEPLOY.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setSel(x.id)}
                className={`rounded-xl border-2 p-3 text-left transition ${sel === x.id ? "bg-white shadow-md" : "border-slate-200 bg-white/70 hover:border-slate-400"}`}
                style={sel === x.id ? { borderColor: x.color } : undefined}
              >
                <p className="text-sm font-semibold" style={{ color: x.color }}>{x.name}</p>
                <p className="text-xs text-slate-500">{x.sub}</p>
                <p className="mt-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: x.color }}>{x.unit}</p>
              </button>
            ))}
          </div>
          <svg viewBox="0 0 1000 70" className="mt-2 w-full" aria-hidden="true">
            <defs>
              <linearGradient id="tf-grad" x1="0" x2="1">
                <stop offset="0" stopColor="#0d9488" />
                <stop offset="0.5" stopColor="#7c3aed" />
                <stop offset="1" stopColor="#be123c" />
              </linearGradient>
              <marker id="tf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
              </marker>
            </defs>
            <rect x={10} y={8} width={980} height={10} rx={5} fill="url(#tf-grad)" />
            <text x={10} y={38} fontSize={12} fontWeight={700} fill="#0f766e">Shared capacity · pay for what you use</text>
            <text x={990} y={38} textAnchor="end" fontSize={12} fontWeight={700} fill="#be123c">Dedicated capacity · pay for what you reserve</text>
            <path d="M700 58 Q 500 72 300 58" fill="none" stroke="#4f46e5" strokeWidth={2} strokeDasharray="5 4" markerEnd="url(#tf-arrow)" />
            <text x={500} y={56} textAnchor="middle" fontSize={11} fontWeight={700} fill="#4f46e5">PTU overflow spills over to Standard</text>
          </svg>
        </div>
      </div>
      <div className="mt-3 grid gap-3 rounded-2xl border-2 bg-white p-4 md:grid-cols-4" style={{ borderColor: d.color }}>
        {(
          [
            ["Best for", d.detail.best],
            ["How it works and bills", d.detail.how],
            ["Watch out", d.detail.watch],
            ["Charging BUs", d.detail.chargeback],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: d.color }}>{k}</p>
            <p className="mt-1 text-sm text-slate-700">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Also: <span className="font-semibold">Developer</span> deployments for trying out fine-tuned models (temporary,
        no SLA). Availability of each type varies by model and region.
      </p>
    </div>
  );
}

// ---------- 3. Fireworks ----------

function FireworksFlow() {
  const steps = [
    { t: "Pick a Fireworks model", s: "in the Foundry model catalog", c: "#7c3aed" },
    { t: "Deploy, pay per token", s: "serverless, Data Zone Standard", c: "#7c3aed" },
    { t: "Fireworks runs inference", s: "on its GPUs, US data zone", c: "#7c3aed" },
    { t: "Tokens metered", s: "input and output, per 1M", c: "#0284c7" },
    { t: "Azure invoice", s: "one bill, MACC-eligible", c: "#0f172a" },
  ];
  return (
    <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50/40 p-4">
      <div className="overflow-x-auto">
        <svg viewBox="0 0 1000 120" className="w-full min-w-[720px]" role="img" aria-label="Fireworks on Foundry: pick a model, deploy pay per token, Fireworks runs inference, tokens are metered and billed on the Azure invoice">
          <defs>
            <marker id="fw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
            </marker>
          </defs>
          {steps.map((s, i) => (
            <g key={s.t}>
              <rect x={10 + i * 198} y={20} width={176} height={76} rx={14} fill="#ffffff" stroke={s.c} strokeWidth={2} />
              <circle cx={30 + i * 198} cy={40} r={11} fill={s.c} />
              <text x={30 + i * 198} y={44} textAnchor="middle" fontSize={11} fontWeight={800} fill="#ffffff">{i + 1}</text>
              <text x={98 + i * 198} y={64} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0f172a">{s.t}</text>
              <text x={98 + i * 198} y={83} textAnchor="middle" fontSize={11} fill="#64748b">{s.s}</text>
              {i < steps.length - 1 && <path d={`M${186 + i * 198} 58 H${206 + i * 198}`} stroke="#334155" strokeWidth={2.5} markerEnd="url(#fw-arrow)" />}
            </g>
          ))}
        </svg>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <div className="rounded-xl bg-white p-3 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">How pay per token is billed</p>
          <p className="mt-1">
            Each model has a price per million input tokens and per million output tokens. A request costs (input ÷
            1M × input price) + (output ÷ 1M × output price). No GPUs to rent and nothing billed while idle.
          </p>
        </div>
        <div className="rounded-xl bg-white p-3 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">Worked example (illustrative prices)</p>
          <p className="mt-1">
            20M input tokens at $0.90/1M = $18.00
            <br />5M output tokens at $0.90/1M = $4.50
            <br />
            <span className="font-semibold">Month: $22.50</span>, on the Azure bill under the Foundry resource.
          </p>
        </div>
        <div className="rounded-xl bg-white p-3 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">When to switch to PTU</p>
          <p className="mt-1">
            Steady volume or strict latency: provisioned throughput gives reserved capacity at a fixed hourly price. Some
            models have moved from pay-per-token to provisioned-only, so check the model card.
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------- 4. Charging business units ----------

type MethodId = "meter" | "ptu" | "split" | "native";

const BUS = [
  { name: "Retail", tokens: 60, color: "#0284c7" },
  { name: "Finance", tokens: 30, color: "#7c3aed" },
  { name: "HR", tokens: 10, color: "#0d9488" },
];

const METHODS: Record<
  MethodId,
  { label: string; short: string; formula: string; charges: number[]; extra?: { label: string; amount: number }; policies: string[]; pros: string; cons: string }
> = {
  meter: {
    label: "Shared pay-per-token, metered at the gateway",
    short: "Shared pay-per-token",
    formula: "BU charge = BU tokens × price per token",
    charges: [150, 75, 25],
    policies: ["APIM product + key per BU", "llm-emit-token-metric (dimension: BU)", "llm-token-limit per BU", "Application Insights → report"],
    pros: "One deployment and one quota pool for everyone; charges follow real use.",
    cons: "A calculated split, not invoice lines. Streaming token counts are estimates, so reconcile to the invoice monthly.",
  },
  ptu: {
    label: "Shared provisioned throughput (PTU)",
    short: "Shared PTU",
    formula: "BU charge = PTU bill × BU share of tokens + its spillover at Standard rates",
    charges: [360, 180, 60],
    extra: { label: "Spillover to Standard (Retail peak)", amount: 20 },
    policies: ["Same metering as pay-per-token", "Priority or token limits per BU", "Spillover deployment tagged to BU"],
    pros: "Predictable latency and a lower unit price at high, steady volume.",
    cons: "Fixed $600 whether used or not. Decide up front who pays for idle capacity: split by share, or a central IT budget.",
  },
  split: {
    label: "Separate deployment or project per BU",
    short: "Deployment per BU",
    formula: "BU charge = invoice lines for its own deployment (by tag)",
    charges: [150, 75, 25],
    policies: ["Deployment or Foundry project per BU", "Cost Center tag on each", "Gateway routes BU → its deployment"],
    pros: "Exact, invoice-backed numbers in Cost Management. Simple to audit.",
    cons: "Quota is fragmented: one BU can be throttled while another’s quota sits idle. More deployments to manage.",
  },
  native: {
    label: "Foundry native attribution (Ignite 2026, preview)",
    short: "Foundry native (preview)",
    formula: "BU charge = cost views by project, agent or caller tag",
    charges: [150, 75, 25],
    policies: ["Cost views by project, agent, model", "Caller attribution tag = cost center", "Cost controls: budget per project"],
    pros: "Uses Cost Management prices (including negotiated discounts) without building your own pipeline.",
    cons: "Preview, and caller attribution is private preview for Azure OpenAI only. Keep gateway metering for other models.",
  },
};

function ChargebackDiagram({ method }: { method: MethodId }) {
  const m = METHODS[method];
  const total = m.charges.reduce((a, b) => a + b, 0) + (m.extra?.amount ?? 0);
  const max = 400;
  const isSplit = method === "split";
  return (
    <svg viewBox="0 0 1100 400" className="w-full min-w-[780px]" role="img" aria-label="Three business units call one model through the gateway; the gateway meters tokens per unit and the bill is split between them">
      <defs>
        <marker id="cb-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      <rect width={1100} height={400} rx={20} fill="#f8fafc" />

      {/* business units */}
      {BUS.map((b, i) => (
        <g key={b.name}>
          <rect x={20} y={30 + i * 70} width={150} height={54} rx={12} fill="#ffffff" stroke={b.color} strokeWidth={2} />
          <text x={36} y={53 + i * 70} fontSize={13} fontWeight={700} fill="#0f172a">{b.name}</text>
          <text x={36} y={71 + i * 70} fontSize={11} fill="#64748b">{b.tokens}M tokens / month</text>
          <path d={`M170 ${57 + i * 70} H226`} stroke={b.color} strokeWidth={2.5} markerEnd="url(#cb-arrow)" />
        </g>
      ))}

      {/* gateway */}
      <rect x={230} y={24} width={250} height={206} rx={16} fill="#eef2ff" stroke="#4f46e5" strokeWidth={2} />
      <text x={248} y={48} fontSize={12} fontWeight={800} letterSpacing={1.5} fill="#4f46e5">AI GATEWAY · APIM</text>
      {m.policies.map((p, i) => (
        <g key={p}>
          <rect x={244} y={60 + i * 40} width={222} height={32} rx={8} fill="#ffffff" stroke="#c7d2fe" />
          <text x={256} y={81 + i * 40} fontSize={11} fill="#1e1b4b">{p}</text>
        </g>
      ))}

      {/* model deployments */}
      {isSplit ? (
        BUS.map((b, i) => (
          <g key={b.name}>
            <path d={`M480 ${57 + i * 70} H556`} stroke={b.color} strokeWidth={2.5} markerEnd="url(#cb-arrow)" />
            <rect x={560} y={34 + i * 70} width={190} height={46} rx={12} fill="#ffffff" stroke={b.color} strokeWidth={2} />
            <text x={576} y={55 + i * 70} fontSize={12} fontWeight={700} fill="#0f172a">Deployment · {b.name}</text>
            <text x={576} y={71 + i * 70} fontSize={10.5} fill="#64748b">tag: CostCenter={b.name}</text>
          </g>
        ))
      ) : (
        <g>
          <path d="M480 127 H556" stroke="#334155" strokeWidth={2.5} markerEnd="url(#cb-arrow)" />
          <rect x={560} y={74} width={190} height={106} rx={14} fill="#ffffff" stroke="#334155" strokeWidth={2} />
          <text x={655} y={104} textAnchor="middle" fontSize={20}>🧠</text>
          <text x={655} y={130} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0f172a">One Foundry model</text>
          <text x={655} y={150} textAnchor="middle" fontSize={11} fill="#64748b">
            {method === "ptu" ? "Provisioned · $600 / month" : "Standard · $2.50 per 1M tokens"}
          </text>
          {method === "ptu" && (
            <g>
              <path d="M750 160 Q 790 200 790 214" fill="none" stroke="#d97706" strokeWidth={2} strokeDasharray="5 4" markerEnd="url(#cb-arrow)" />
              <rect x={760} y={216} width={140} height={30} rx={8} fill="#fffbeb" stroke="#d97706" />
              <text x={830} y={235} textAnchor="middle" fontSize={11} fontWeight={700} fill="#92400e">Standard spillover</text>
            </g>
          )}
        </g>
      )}

      {/* telemetry to report */}
      <rect x={800} y={40} width={280} height={150} rx={16} fill="#ffffff" stroke="#e2e8f0" />
      <text x={818} y={64} fontSize={12} fontWeight={800} letterSpacing={1.5} fill="#334155">HOW THE CHARGE IS WORKED OUT</text>
      <foreignObject x={814} y={74} width={256} height={110}>
        <p style={{ fontSize: 16, lineHeight: 1.4, color: "#0f172a", fontWeight: 600, margin: 0 }}>{m.formula}</p>
      </foreignObject>

      {/* bill bars */}
      <text x={20} y={292} fontSize={12} fontWeight={800} letterSpacing={1.5} fill="#334155">MONTHLY CHARGE PER BU (ILLUSTRATIVE)</text>
      {BUS.map((b, i) => {
        const w = (m.charges[i] / max) * 700;
        return (
          <g key={b.name}>
            <text x={20} y={322 + i * 24} fontSize={12} fontWeight={700} fill="#0f172a">{b.name}</text>
            <rect x={100} y={310 + i * 24} width={w} height={16} rx={4} fill={b.color} />
            <text x={108 + w} y={322 + i * 24} fontSize={12} fontWeight={700} fill="#0f172a">${m.charges[i]}</text>
          </g>
        );
      })}
      {m.extra && (
        <text x={900} y={346} textAnchor="end" fontSize={11} fontWeight={700} fill="#92400e">+ ${m.extra.amount} {m.extra.label}</text>
      )}
      <text x={1080} y={322} textAnchor="end" fontSize={13} fontWeight={800} fill="#0f172a">Total ${total}</text>
    </svg>
  );
}

const COMPARE_ROWS: { q: string; v: Record<MethodId, string> }[] = [
  { q: "Accuracy", v: { meter: "High (streaming estimated)", ptu: "Allocation of a fixed cost", split: "Exact", native: "High" } },
  { q: "Matches the invoice", v: { meter: "Reconcile monthly", ptu: "Yes, by design", split: "Line by line", native: "Yes, Cost Management prices" } },
  { q: "Pooled quota", v: { meter: "Yes", ptu: "Yes", split: "No", native: "Yes" } },
  { q: "Caps per BU", v: { meter: "llm-token-limit", ptu: "Token limits, priority", split: "Per-deployment quota", native: "Cost controls (preview)" } },
  { q: "Build effort", v: { meter: "Medium", ptu: "Medium-high", split: "Low", native: "Low, but preview" } },
];

function Chargeback() {
  const [method, setMethod] = useState<MethodId>("meter");
  const m = METHODS[method];
  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(METHODS) as MethodId[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setMethod(k)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${method === k ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
          >
            {METHODS[k].label}
          </button>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
        <ChargebackDiagram method={method} />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          <span className="font-semibold">Good: </span>
          {m.pros}
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <span className="font-semibold">Watch: </span>
          {m.cons}
        </div>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className="border-b border-slate-200 p-2 text-left font-semibold text-slate-500" />
              {(Object.keys(METHODS) as MethodId[]).map((k) => (
                <th key={k} className={`border-b p-2 text-left font-semibold ${k === method ? "border-slate-900 text-slate-900" : "border-slate-200 text-slate-500"}`}>
                  {METHODS[k].short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map((r) => (
              <tr key={r.q}>
                <td className="border-b border-slate-100 p-2 font-semibold text-slate-900">{r.q}</td>
                {(Object.keys(METHODS) as MethodId[]).map((k) => (
                  <td key={k} className={`border-b border-slate-100 p-2 ${k === method ? "bg-slate-50 text-slate-900" : "text-slate-600"}`}>
                    {r.v[k]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        <span className="font-semibold text-slate-900">Common pattern:</span> one shared deployment behind the gateway,
        a Cost Center tag on every resource, gateway metering for the split, and a monthly reconciliation of the metered
        tokens to the invoice (unit cost = billed cost ÷ tokens consumed). Add PTU once a BU’s traffic is steady.
      </p>
    </div>
  );
}

// ---------- 5. Ignite 2026 ----------

type Status = "GA" | "Public preview" | "Private preview" | "Preview";

const IGNITE: { t: string; status: Status; d: string }[] = [
  {
    t: "Cost views",
    status: "Public preview",
    d: "Break subscription spend down by Foundry project, agent and model, using Cost Management data and your negotiated prices. Data typically arrives within a day.",
  },
  {
    t: "Cost controls (budgets)",
    status: "Public preview",
    d: "Dollar or token budgets on a resource, project, deployment or agent, resetting daily, weekly or monthly. Alert at a threshold, block at 100% (HTTP 429). Not an invoice cap, and provisioned throughput is excluded.",
  },
  {
    t: "Caller attribution",
    status: "Private preview",
    d: "Tag each request with an application, cost center or team and see model cost by that tag. Starts with Azure OpenAI in Foundry Models: the native answer to BU chargeback.",
  },
  {
    t: "Spend allowances in AI Gateway",
    status: "Preview",
    d: "Estimated dollar allowances per API key or Entra identity, priced from a Microsoft pricing catalog. Useful for caps; estimates, not billing records.",
  },
  {
    t: "Model router: Auto and cost mode",
    status: "Preview",
    d: "Route each request to a model on quality, cost or a balance of both, without a dedicated router deployment. A router fee is added to model usage.",
  },
  {
    t: "Managed compute billing",
    status: "GA",
    d: "Models on dedicated GPUs billed per accelerator per hour, with GPU quota counted separately from VM quota.",
  },
  {
    t: "AI for FinOps in Azure Copilot and GitHub Copilot",
    status: "Preview",
    d: "Cost answers where decisions are made: cost skills in Azure Copilot (Optimization agent in preview), an Azure Cost plugin for GitHub Copilot, and FinOps tools in the ARM MCP server.",
  },
];

const STATUS_STYLE: Record<Status, string> = {
  GA: "bg-emerald-100 text-emerald-800",
  "Public preview": "bg-sky-100 text-sky-800",
  "Private preview": "bg-violet-100 text-violet-800",
  Preview: "bg-amber-100 text-amber-800",
};

function IgniteGrid() {
  return (
    <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {IGNITE.map((i, idx) => (
        <div key={i.t} className={`rounded-xl border border-slate-200 bg-white p-4 ${idx === IGNITE.length - 1 ? "lg:col-span-3" : ""}`}>
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-slate-900">{i.t}</p>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLE[i.status]}`}>{i.status}</span>
          </div>
          <p className="mt-2 text-sm text-slate-600">{i.d}</p>
        </div>
      ))}
    </div>
  );
}

// ---------- Section ----------

export function TokenomicsFinops() {
  return (
    <div id="finops" className="scroll-mt-[180px]">
      <h3 className="mt-10 text-lg font-semibold text-slate-900">Tokenomics and FinOps</h3>
      <p className="mt-3 text-slate-600">
        Every model call is a small bill. The gateway is where those bills get a name attached: which business unit,
        which app, which agent. This is how one shared Foundry model gets paid for fairly.
      </p>

      <p className="mt-6 text-sm font-semibold text-slate-900">How a token bill is built</p>
      <BillFormula />
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {LEVERS.map((l) => (
          <div key={l.t} className="rounded-lg bg-slate-50 p-3 text-sm">
            <span className="font-semibold text-slate-900">{l.t}: </span>
            <span className="text-slate-600">{l.d}</span>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm font-semibold text-slate-900">Ways to deploy a model in Foundry: pick one to see how it bills</p>
      <DeploySpectrum />

      <p className="mt-8 text-sm font-semibold text-slate-900">Fireworks on Foundry: pay per token</p>
      <p className="mt-1 text-sm text-slate-600">
        Fireworks AI hosts fast open-weight models. In Foundry they appear in the model catalog and deploy as serverless,
        pay-per-token endpoints, billed through Azure rather than a separate Fireworks account.
      </p>
      <FireworksFlow />

      <p className="mt-8 text-sm font-semibold text-slate-900">Charging business units for one shared model</p>
      <p className="mt-1 text-sm text-slate-600">
        Retail, Finance and HR all call the same model through the gateway. Pick a method to see how the bill is split.
      </p>
      <Chargeback />

      <p className="mt-8 text-sm font-semibold text-slate-900">New for FinOps in Foundry at Ignite 2026 (November)</p>
      <IgniteGrid />

      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <span className="font-semibold">Check before you build: </span>
        prices shown are illustrative. Most Ignite 2026 FinOps features are in preview and their scope may change.
        Confirm current status, regions and prices in the{" "}
        <a className="font-semibold underline" href="https://devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-ignite-2026/" target="_blank" rel="noreferrer">
          Foundry Ignite 2026 post
        </a>
        , the{" "}
        <a className="font-semibold underline" href="https://learn.microsoft.com/azure/foundry/foundry-models/concepts/deployment-types" target="_blank" rel="noreferrer">
          deployment types docs
        </a>{" "}
        and the{" "}
        <a className="font-semibold underline" href="https://learn.microsoft.com/azure/api-management/llm-emit-token-metric-policy" target="_blank" rel="noreferrer">
          llm-emit-token-metric policy
        </a>
        .
      </div>
    </div>
  );
}
