import anthropicLogo from "../assets/ai-anthropic.svg";
import bedrockLogo from "../assets/ai-aws-bedrock.svg";
import foundryLogo from "../assets/ai-azure-foundry.svg";
import vertexLogo from "../assets/ai-google-vertex-ai.svg";
import { Link } from "react-router-dom";
import { ApimTokenGovernanceDeepDive } from "./ApimTokenGovernanceDeepDive";

// AI gateways: model, MCP and agent gateways, the vendors that implement them (Kong, CData,
// Azure, data platforms), and the Microsoft control plane around them (API Center, Agent 365
// in the Microsoft 365 admin center, Entra Agent ID). Replaces the old standalone Gateway page.

const G = {
  model: "#7c3aed",
  mcp: "#0d9488",
  agent: "#e11d48",
  core: "#d97706",
  plane: "#2563eb",
  ink: "#0f172a",
  sub: "#64748b",
};

// ---------- Hero: three gateways around the agent, control plane underneath ----------

function GatewayCard({ x, y, color, title, line1, line2 }: { x: number; y: number; color: string; title: string; line1: string; line2: string }) {
  return (
    <g>
      <rect x={x} y={y} width={260} height={96} rx={16} fill="#ffffff" stroke={color} strokeWidth={2.5} />
      <rect x={x} y={y} width={260} height={30} rx={16} fill={color} />
      <rect x={x} y={y + 16} width={260} height={14} fill={color} />
      <text x={x + 130} y={y + 21} textAnchor="middle" fontSize={13} fontWeight={800} letterSpacing={2} fill="#ffffff">
        {title}
      </text>
      <text x={x + 130} y={y + 56} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={G.ink}>
        {line1}
      </text>
      <text x={x + 130} y={y + 77} textAnchor="middle" fontSize={11.5} fill={G.sub}>
        {line2}
      </text>
    </g>
  );
}

function SideBox({ x, y, color, title, lines }: { x: number; y: number; color: string; title: string; lines: string[] }) {
  return (
    <g>
      <rect x={x} y={y} width={168} height={112} rx={12} fill="#ffffff" stroke={color} strokeWidth={1.5} strokeDasharray="6 4" />
      <text x={x + 14} y={y + 22} fontSize={11} fontWeight={800} letterSpacing={1.5} fill={color}>
        {title}
      </text>
      {lines.map((l, i) => (
        <text key={l} x={x + 14} y={y + 46 + i * 19} fontSize={12} fill={G.ink}>
          {l}
        </text>
      ))}
    </g>
  );
}

function PlaneBox({ x, title, sub, bullets }: { x: number; title: string; sub: string; bullets: string[] }) {
  return (
    <g>
      <rect x={x} y={590} width={356} height={136} rx={14} fill="#ffffff" stroke={G.plane} strokeWidth={1.8} />
      <text x={x + 16} y={616} fontSize={14} fontWeight={800} fill={G.ink}>
        {title}
      </text>
      <text x={x + 16} y={634} fontSize={11} fontWeight={700} letterSpacing={1} fill={G.plane}>
        {sub.toUpperCase()}
      </text>
      {bullets.map((b, i) => (
        <g key={b}>
          <circle cx={x + 21} cy={656 + i * 21} r={3} fill={G.plane} />
          <text x={x + 32} y={660 + i * 21} fontSize={12} fill="#334155">
            {b}
          </text>
        </g>
      ))}
    </g>
  );
}

const PROVIDERS = [
  { name: "Anthropic", logo: anthropicLogo },
  { name: "Microsoft Foundry", logo: foundryLogo },
  { name: "Amazon Bedrock", logo: bedrockLogo },
  { name: "Google Vertex AI", logo: vertexLogo },
];

function GatewayMap() {
  return (
    <svg viewBox="0 0 1200 760" className="w-full min-w-[780px]" role="img" aria-label="An agent at the centre reaches models through a model gateway, tools through an MCP gateway and other agents through an agent gateway; a control plane of API Center, Agent 365 and Entra Agent ID sits underneath">
      <defs>
        {(["model", "mcp", "agent"] as const).map((k) => (
          <marker key={k} id={`gw-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={G[k]} />
          </marker>
        ))}
      </defs>
      <rect width={1200} height={760} rx={20} fill="#f8fafc" />

      {/* providers */}
      <text x={600} y={22} textAnchor="middle" fontSize={11} fontWeight={800} letterSpacing={2} fill={G.model}>MODEL PROVIDERS</text>
      {PROVIDERS.map((p, i) => {
        const x = 228 + i * 190;
        return (
          <g key={p.name}>
            <rect x={x} y={34} width={174} height={42} rx={21} fill="#ffffff" stroke="#ddd6fe" strokeWidth={1.5} />
            <image href={p.logo} x={x + 12} y={45} width={20} height={20} />
            <text x={x + 40} y={60} fontSize={12.5} fontWeight={600} fill={G.ink}>{p.name}</text>
          </g>
        );
      })}

      {/* edges */}
      <path d="M600 128 V80" stroke={G.model} strokeWidth={2.5} markerEnd="url(#gw-model)" />
      <path d="M600 268 V226" stroke={G.model} strokeWidth={3} markerEnd="url(#gw-model)" />
      <text x={612} y={252} fontSize={11} fontWeight={700} fill={G.model}>LLM API calls</text>

      <path d="M552 368 Q 500 400 474 420" fill="none" stroke={G.agent} strokeWidth={3} markerEnd="url(#gw-agent)" markerStart="url(#gw-agent)" />
      <text x={470} y={384} textAnchor="end" fontSize={11} fontWeight={700} fill={G.agent}>A2A tasks</text>
      <path d="M210 456 H182" stroke={G.agent} strokeWidth={2.5} markerEnd="url(#gw-agent)" markerStart="url(#gw-agent)" />

      <path d="M648 368 Q 700 400 726 420" fill="none" stroke={G.mcp} strokeWidth={3} markerEnd="url(#gw-mcp)" />
      <text x={730} y={384} fontSize={11} fontWeight={700} fill={G.mcp}>MCP tool calls</text>
      <path d="M990 456 H1018" stroke={G.mcp} strokeWidth={2.5} markerEnd="url(#gw-mcp)" />

      {/* gateways */}
      <GatewayCard x={470} y={128} color={G.model} title="MODEL GATEWAY" line1="Tokens · cost · safety · routing" line2="which model, how much, is it allowed" />
      <GatewayCard x={210} y={408} color={G.agent} title="AGENT GATEWAY" line1="Agent identity · trust · tasks" line2="which agent may delegate to which" />
      <GatewayCard x={730} y={408} color={G.mcp} title="MCP GATEWAY" line1="Tools · data permissions · masking" line2="which tools, which rows, for whom" />

      {/* agent hub */}
      <circle cx={600} cy={330} r={64} fill="#fef3c7" stroke={G.core} strokeWidth={3} />
      <text x={600} y={324} textAnchor="middle" fontSize={17} fontWeight={800} fill={G.ink}>Your agents</text>
      <text x={600} y={344} textAnchor="middle" fontSize={11} fill="#92400e">Foundry · AKS · Copilot</text>
      <text x={600} y={359} textAnchor="middle" fontSize={11} fill="#92400e">Studio · web apps</text>

      {/* destinations */}
      <SideBox x={14} y={400} color={G.agent} title="OTHER AGENTS" lines={["Partner agents", "Salesforce Agentforce", "Copilot Studio agents", "Foundry agents"]} />
      <SideBox x={1018} y={400} color={G.mcp} title="MCP SERVERS" lines={["SQL · Cosmos DB", "SharePoint · Graph", "Salesforce · SAP", "Slack · GitHub"]} />

      {/* control plane */}
      <rect x={14} y={552} width={1172} height={196} rx={18} fill="#eff6ff" stroke={G.plane} strokeWidth={1.5} strokeDasharray="8 6" />
      <text x={34} y={576} fontSize={11} fontWeight={800} letterSpacing={2} fill={G.plane}>CONTROL PLANE · REGISTERS, IDENTIFIES AND GOVERNS EVERYTHING ABOVE (MICROSOFT EXAMPLE)</text>
      <path d="M340 504 V552" stroke={G.plane} strokeWidth={2} strokeDasharray="4 4" />
      <path d="M860 504 V552" stroke={G.plane} strokeWidth={2} strokeDasharray="4 4" />
      <path d="M600 394 V552" stroke={G.plane} strokeWidth={2} strokeDasharray="4 4" />
      <PlaneBox x={34} title="Azure API Center" sub="Registry and catalog" bullets={["MCP servers, A2A agents and APIs", "Private MCP registry for VS Code, Copilot", "Syncs from API Management"]} />
      <PlaneBox x={422} title="Agent 365 · M365 Admin Center" sub="Agent inventory and lifecycle" bullets={["Every agent, Microsoft or not", "Owners, access, block or retire", "AI Reader / AI Administrator roles"]} />
      <PlaneBox x={810} title="Microsoft Entra Agent ID" sub="Identity" bullets={["An identity per agent, from a blueprint", "Conditional Access, access reviews", "The token every gateway checks"]} />
    </svg>
  );
}

// ---------- Vendor matrix ----------

type Level = "Core" | "Yes" | "Partial";
const LEVEL_TONE: Record<Level, string> = {
  Core: "bg-emerald-600 text-white",
  Yes: "bg-emerald-100 text-emerald-800",
  Partial: "bg-amber-100 text-amber-800",
};

type Cell = { level?: Level; text: string };

const VENDORS = [
  { id: "kong", name: "Kong AI Gateway", sub: "Kong Gateway + Konnect", color: "#003459" },
  { id: "cdata", name: "CData MCP Gateway", sub: "CData Connect AI", color: "#2c6ecb" },
  { id: "azure", name: "Azure AI gateway", sub: "API Management + API Center", color: "#0078d4" },
  { id: "platform", name: "Data platforms", sub: "Databricks, Snowflake", color: "#e11d48" },
] as const;

type VendorId = (typeof VENDORS)[number]["id"];

const ROWS: { label: string; color: string; cells: Record<VendorId, Cell> }[] = [
  {
    label: "Model gateway",
    color: G.model,
    cells: {
      kong: { level: "Core", text: "Proxy to many LLM providers, token rate limits, semantic cache, prompt guard, cost tracking by modality" },
      cdata: { level: "Partial", text: "Token budgets and model routing with failover are newer additions; MCP is the focus" },
      azure: { level: "Core", text: "Token limits and metrics, semantic cache, content safety, load-balanced pools of Foundry and other models" },
      platform: { level: "Core", text: "Governed model endpoints inside the platform (Databricks AI Gateway, Snowflake Cortex AI Gateway)" },
    },
  },
  {
    label: "MCP gateway",
    color: G.mcp,
    cells: {
      kong: { level: "Core", text: "MCP traffic gateway, existing APIs turned into MCP tools, MCP OAuth, MCP usage metrics" },
      cdata: { level: "Core", text: "Hundreds of built-in connectors as MCP tools, plus custom and third-party servers; field-level permissions, masking, fail closed" },
      azure: { level: "Yes", text: "Expose any managed REST API as an MCP server or front an existing one. Tools only for now (no resources or prompts)" },
      platform: { level: "Yes", text: "Managed MCP servers over the platform's own governed data" },
    },
  },
  {
    label: "Agent gateway (A2A)",
    color: G.agent,
    cells: {
      kong: { level: "Core", text: "Agent Gateway governs agent-to-agent traffic (April 2026), with A2A metrics" },
      cdata: { level: "Partial", text: "Registers agents and scopes which tools each may use; does not route agent-to-agent traffic" },
      azure: { level: "Yes", text: "A2A agent APIs in API Management, synced automatically to API Center" },
      platform: { level: "Partial", text: "Agents governed inside the platform, not across vendors" },
    },
  },
  {
    label: "Registry and catalog",
    color: G.plane,
    cells: {
      kong: { level: "Yes", text: "MCP Registry in Konnect (tech preview, February 2026)" },
      cdata: { level: "Yes", text: "Workspaces and Tool Servers: one place to register agents, tools and permissions" },
      azure: { level: "Core", text: "API Center for MCP servers, A2A agents and APIs; Agent 365 for the agent inventory" },
      platform: { level: "Yes", text: "Unity Catalog, Snowflake Horizon" },
    },
  },
  {
    label: "Where it runs",
    color: G.sub,
    cells: {
      kong: { text: "Self-hosted, hybrid or Konnect SaaS, on any cloud or Kubernetes" },
      cdata: { text: "Hosted cloud service" },
      azure: { text: "Azure PaaS, with a self-hosted gateway option for API Management" },
      platform: { text: "Inside your platform account" },
    },
  },
];

function VendorMatrix() {
  return (
    <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <div className="grid min-w-[900px] grid-cols-[10rem_repeat(4,minmax(0,1fr))]">
        <span className="bg-slate-50" />
        {VENDORS.map((v) => (
          <div key={v.id} className="border-l border-slate-100 bg-slate-50 px-3 py-3">
            <p className="font-semibold" style={{ color: v.color }}>
              {v.name}
            </p>
            <p className="text-xs text-slate-500">{v.sub}</p>
          </div>
        ))}
        {ROWS.map((r) => (
          <div key={r.label} className="contents">
            <div className="flex items-start gap-2 border-t border-slate-100 px-3 py-3">
              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.color }} />
              <span className="text-sm font-semibold text-slate-900">{r.label}</span>
            </div>
            {VENDORS.map((v) => {
              const c = r.cells[v.id];
              return (
                <div key={v.id} className="border-l border-t border-slate-100 px-3 py-3">
                  {c.level && <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${LEVEL_TONE[c.level]}`}>{c.level}</span>}
                  <p className="mt-1 text-sm text-slate-700">{c.text}</p>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Gateway type cards ----------

const TYPES = [
  {
    name: "Model gateway",
    color: G.model,
    traffic: "Agent → LLM",
    governs: ["Token quotas per agent, team or product", "Cost tracking by model and caller", "Content safety and PII redaction", "Routing, fallback and load balancing across providers", "Semantic caching"],
    question: "Which model may this agent call, how much may it spend, and is this prompt safe?",
  },
  {
    name: "MCP gateway",
    color: G.mcp,
    traffic: "Agent → tools and data",
    governs: ["Which tools each agent may see and call", "Acting with the user's own permissions", "Row, object and field-level access, with masking", "Credentials held by the gateway, never by the model", "An audit record of every tool call"],
    question: "Which tools may this agent use, on which data, on whose behalf?",
  },
  {
    name: "Agent gateway",
    color: G.agent,
    traffic: "Agent ↔ agent (A2A)",
    governs: ["Which agents may delegate tasks to which", "Verifying agent identity and agent cards", "Limits on fan-out and loops between agents", "Tracing a task across several agents", "Cross-organisation trust for partner agents"],
    question: "Is this really the agent it claims to be, and may it hand this task on?",
  },
];

// ---------- Lifecycle ring ----------

const LIFECYCLE = [
  { step: "Build", tool: "Foundry, Copilot Studio, code", color: "#0284c7" },
  { step: "Register", tool: "API Center, Agent 365", color: G.plane },
  { step: "Expose", tool: "APIM, Kong or CData", color: G.mcp },
  { step: "Discover", tool: "Private MCP registry, agent store", color: "#0891b2" },
  { step: "Govern", tool: "M365 Admin Center, Entra Agent ID", color: G.agent },
  { step: "Observe and retire", tool: "Gateway logs, Agent 365", color: G.core },
];

function LifecycleRing() {
  const cx = 320;
  const cy = 230;
  const rx = 205;
  const ry = 158;
  return (
    <svg viewBox="0 0 640 460" className="w-full" role="img" aria-label="Lifecycle of an agent or MCP server: build, register, expose, discover, govern, observe and retire">
      <rect width={640} height={460} rx={18} fill="#0f172a" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#475569" strokeWidth={2} strokeDasharray="3 8" />
      <circle cx={cx} cy={cy} r={68} fill="#1e293b" stroke="#fbbf24" strokeWidth={2} />
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fbbf24">One agent or</text>
      <text x={cx} y={cy + 13} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fbbf24">MCP server</text>
      {LIFECYCLE.map((l, i) => {
        const a = ((-90 + i * 60) * Math.PI) / 180;
        const x = cx + rx * Math.cos(a);
        const y = cy + ry * Math.sin(a);
        return (
          <g key={l.step} transform={`translate(${x - 100} ${y - 32})`}>
            <rect width={200} height={64} rx={12} fill="#1e293b" stroke={l.color} strokeWidth={2} />
            <circle cx={22} cy={22} r={11} fill={l.color} />
            <text x={22} y={26} textAnchor="middle" fontSize={11} fontWeight={800} fill="#ffffff">{i + 1}</text>
            <text x={40} y={27} fontSize={14} fontWeight={800} fill="#f8fafc">{l.step}</text>
            <text x={14} y={50} fontSize={11} fill="#cbd5e1">{l.tool}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ---------- API Center and M365 Admin Center ----------

const API_CENTER = {
  what: "A central inventory of APIs, MCP servers and A2A agents across the organisation, whichever gateway or cloud they run on. It catalogues; it does not sit in the traffic path.",
  steps: [
    "Register MCP servers (remote or local) and A2A agents, with owner, lifecycle stage and compliance metadata",
    "Link API Management so its MCP servers and A2A agent APIs sync in automatically",
    "Publish the API Center portal as a private MCP registry",
    "Point VS Code, GitHub Copilot and other tools at the registry endpoint so developers only find approved servers",
    "Agents can search the registry themselves through its MCP server (search and fetch tools)",
  ],
  note: "Microsoft runs a public example registry built on API Center at mcp.azure.com.",
};

const MAC = {
  what: "The Microsoft 365 admin center, through Agent 365, is the inventory and lifecycle console for every agent in the tenant, including non-Microsoft agents. Entra Agent ID gives each agent its identity.",
  steps: [
    "Open Agents → All agents (AI Reader is the least-privilege role to view; AI Administrator to manage)",
    "See each agent's owner, publisher, identity and who can use it",
    "Approve, assign to users or groups, block, or retire agents",
    "Published Foundry agents appear automatically; register agent identity blueprints so custom agents appear too",
    "Apply Conditional Access and access reviews to agent identities in Entra (requires Entra Agent ID licensing)",
  ],
  note: "Microsoft is merging its agent registries into Agent 365, and parts were still in preview in 2026.",
};

function PlaneDetail({ title, sub, color, data }: { title: string; sub: string; color: string; data: typeof API_CENTER }) {
  return (
    <div className="rounded-2xl border-2 bg-white p-5" style={{ borderColor: `${color}55` }}>
      <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color }}>
        {sub}
      </p>
      <p className="mt-1 text-lg font-bold text-slate-900">{title}</p>
      <p className="mt-2 text-sm text-slate-600">{data.what}</p>
      <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-slate-500">What you do there</p>
      <ol className="mt-2 space-y-2">
        {data.steps.map((s, i) => (
          <li key={s} className="flex gap-3 text-sm text-slate-700">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: color }}>
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-slate-500">{data.note}</p>
    </div>
  );
}

// ---------- What a normal API gateway misses (carried over from the old Gateway page) ----------

const MISSES = [
  { t: "Tokens, not requests", d: "Input and output tokens are priced differently per model, so cost can only be counted where the gateway knows the model, the token counts and the rate card." },
  { t: "Two identities per call", d: "The person who asked, and the agent acting for them. Lose either in the audit log and you can't answer \"who is responsible?\" after an incident." },
  { t: "Chains, not single calls", d: "One question can fan out into model calls, tool calls and other agents. The gateway has to stitch them into one traceable story." },
  { t: "Proxy or SDK", d: "A proxy is central but only governs traffic routed through it; an SDK interceptor is harder to bypass but needs support in every language. Either way, enforcement must not be opt-in." },
];

const CHOOSE = [
  { when: "You are on Azure and Microsoft 365", pick: "API Management as the model, MCP and agent gateway; API Center as the registry; Agent 365 and Entra Agent ID for inventory and identity." },
  { when: "You run several clouds or already use Kong", pick: "Kong AI Gateway: one product for LLM, MCP and A2A traffic, self-hosted wherever your agents run." },
  { when: "You need governed access to many SaaS apps and databases quickly", pick: "CData in front of the data sources as the MCP gateway, behind your main gateway for model and agent traffic." },
  { when: "Your agents live inside one data platform", pick: "Use that platform's built-in AI gateway, and put a cross-platform gateway in front once agents span several." },
];

export function AiGateways() {
  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">AI gateways</h2>
      <p className="mt-3 text-slate-600">
        An API gateway routes requests and checks logins. Agents need more: they spend tokens, call tools on someone&apos;s
        behalf, and hand work to other agents. That has split the AI gateway into three kinds, one per kind of traffic,
        with a control plane underneath that knows which agents and tools exist and who they are.
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
        <GatewayMap />
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Three gateways, three questions</h3>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {TYPES.map((t) => (
          <div key={t.name} className="overflow-hidden rounded-2xl border-2 bg-white" style={{ borderColor: `${t.color}55` }}>
            <div className="px-4 py-3 text-white" style={{ background: t.color }}>
              <p className="text-lg font-bold">{t.name}</p>
              <p className="text-xs font-semibold uppercase tracking-widest opacity-90">{t.traffic}</p>
            </div>
            <div className="p-4">
              <p className="rounded-lg bg-slate-50 p-3 text-sm italic text-slate-700">&quot;{t.question}&quot;</p>
              <ul className="mt-3 space-y-1.5">
                {t.governs.map((g) => (
                  <li key={g} className="flex gap-2 text-sm text-slate-700">
                    <span style={{ color: t.color }}>▸</span>
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Who does what: Kong, CData, Azure and the data platforms</h3>
      <p className="mt-3 text-slate-600">
        No vendor covers every lane equally. Kong spans all three, CData goes deepest on MCP access to enterprise data,
        and Azure splits the job between API Management (enforce) and API Center (catalogue).
      </p>
      <VendorMatrix />
      <p className="mt-2 text-xs text-slate-500">
        Based on vendor documentation and announcements to November 2026. Kong and CData capabilities are as described by
        the vendors.
      </p>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">The control plane: API Center and the Microsoft 365 admin center</h3>
      <p className="mt-3 text-slate-600">
        Gateways enforce rules on traffic. The control plane decides what exists in the first place: which MCP servers
        and agents are approved, who owns them, and who may use them. Every agent and MCP server goes round this loop.
      </p>
      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="overflow-hidden rounded-2xl">
          <LifecycleRing />
        </div>
        <div className="space-y-4">
          <PlaneDetail title="Azure API Center" sub="Registry and catalog" color={G.plane} data={API_CENTER} />
        </div>
      </div>
      <div className="mt-4">
        <PlaneDetail title="Microsoft 365 admin center · Agent 365" sub="Agent inventory and lifecycle" color={G.agent} data={MAC} />
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">What a normal API gateway misses</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MISSES.map((m) => (
          <div key={m.t} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="font-semibold text-slate-900">{m.t}</p>
            <p className="mt-1 text-sm text-slate-600">{m.d}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Which to choose</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {CHOOSE.map((c) => (
          <div key={c.when} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <span className="mt-0.5 text-lg">→</span>
            <div>
              <p className="font-semibold text-slate-900">{c.when}</p>
              <p className="mt-1 text-sm text-slate-600">{c.pick}</p>
            </div>
          </div>
        ))}
      </div>

      <Link
        to="/ai-landscape#finops"
        className="mt-10 flex items-center justify-between gap-3 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-4 transition hover:border-indigo-400"
      >
        <span>
          <span className="block font-semibold text-indigo-900">Who pays for the tokens?</span>
          <span className="mt-1 block text-sm text-indigo-800">
            Charging business units for a shared Foundry model, deployment types, Fireworks pay-per-token and the
            Ignite FinOps updates are in Tokenomics and FinOps on the AI Landscape page.
          </span>
        </span>
        <span className="shrink-0 font-semibold text-indigo-700">Tokenomics &amp; FinOps →</span>
      </Link>

      <details className="group mt-10 rounded-2xl border border-slate-200 bg-white">
        <summary className="cursor-pointer list-none px-5 py-4 font-semibold text-slate-900">
          <span className="mr-2 inline-block transition group-open:rotate-90">▸</span>
          Deep dive: one token counter across regions with API Management
        </summary>
        <div className="border-t border-slate-200 px-5 py-4">
          <ApimTokenGovernanceDeepDive />
        </div>
      </details>
    </div>
  );
}
