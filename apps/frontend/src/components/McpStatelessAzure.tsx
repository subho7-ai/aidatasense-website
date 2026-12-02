import { useState } from "react";

// The MCP stateless picture mapped onto Azure services, with a stateful/stateless toggle.

const C = {
  agent: "#0284c7",
  entra: "#2563eb",
  apim: "#4f46e5",
  aca: "#0d9488",
  amber: "#d97706",
  store: "#7c3aed",
  tools: "#475569",
  obs: "#db2777",
  ink: "#0f172a",
  sub: "#64748b",
};

function Box({
  x,
  y,
  w,
  h,
  color,
  title,
  sub,
  dim = false,
  dashed = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  title: string;
  sub?: string;
  dim?: boolean;
  dashed?: boolean;
}) {
  return (
    <g opacity={dim ? 0.4 : 1}>
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#ffffff" stroke={color} strokeWidth={2} strokeDasharray={dashed ? "6 5" : undefined} />
      <rect x={x} y={y} width={w} height={h} rx={12} fill={color} opacity={0.06} />
      <text x={x + w / 2} y={sub ? y + h / 2 - 4 : y + h / 2 + 5} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={C.ink}>
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" fontSize={11} fill={C.sub}>
          {sub}
        </text>
      )}
    </g>
  );
}

function Pill({ x, y, text, color, solid = false }: { x: number; y: number; text: string; color: string; solid?: boolean }) {
  const w = text.length * 6.4 + 20;
  return (
    <g>
      <rect x={x} y={y} width={w} height={22} rx={11} fill={solid ? color : "#ffffff"} stroke={color} strokeWidth={1.5} />
      <text x={x + w / 2} y={y + 15} textAnchor="middle" fontSize={11} fontWeight={600} fill={solid ? "#ffffff" : color}>
        {text}
      </text>
    </g>
  );
}

const REPLICA_X = [330, 550, 770];

function AzureDiagram({ stateless }: { stateless: boolean }) {
  const accent = stateless ? C.aca : C.amber;
  return (
    <svg viewBox="0 0 1100 700" className="w-full min-w-[760px]" role="img" aria-label={`MCP on Azure, ${stateless ? "stateless" : "stateful"}`}>
      <defs>
        <marker id="az-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#64748b" />
        </marker>
        <marker id="az-arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={accent} />
        </marker>
      </defs>
      <rect width={1100} height={700} rx={20} fill="#f8fafc" />

      {/* Row 1: agent hosts + Entra */}
      <rect x={230} y={18} width={640} height={112} rx={14} fill="#ffffff" stroke={C.agent} strokeWidth={2} />
      <text x={248} y={40} fontSize={11} fontWeight={800} letterSpacing={1.5} fill={C.agent}>YOUR APP / AGENT · MCP CLIENT INSIDE</text>
      {[
        ["Foundry Agent Service", "hosted agent"],
        ["AKS", "agent in a pod"],
        ["App Service", "web app agent"],
      ].map(([t, s], i) => (
        <Box key={t} x={248 + i * 205} y={52} w={192} h={62} color={C.agent} title={t} sub={s} />
      ))}
      <Box x={900} y={30} w={180} h={88} color={C.entra} title="Microsoft Entra ID" sub="agent identity token" />
      <path d="M900 74 H874" stroke={C.entra} strokeWidth={2} strokeDasharray="5 4" markerEnd="url(#az-arr)" />
      <text x={887} y={140} textAnchor="middle" fontSize={11} fill={C.entra}>Bearer token on</text>
      <text x={887} y={154} textAnchor="middle" fontSize={11} fill={C.entra}>{stateless ? "every request" : "the handshake"}</text>

      {/* VNet */}
      <rect x={20} y={168} width={1060} height={516} rx={18} fill="none" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="8 6" />
      <text x={40} y={190} fontSize={11} fontWeight={800} letterSpacing={1.5} fill="#64748b">VIRTUAL NETWORK · PRIVATE ENDPOINTS</text>

      {/* agent → APIM */}
      <path d="M550 130 V206" stroke={accent} strokeWidth={2.5} markerEnd="url(#az-arr-acc)" />
      <text x={560} y={170} fontSize={11} fontWeight={700} fill={accent}>{stateless ? "one complete POST" : "POST + Mcp-Session-Id"}</text>

      {/* Row 2: Front Door, APIM, Key Vault */}
      <Box x={40} y={214} w={200} h={70} color="#0ea5e9" title="Front Door + WAF" sub="external partners only" dashed />
      <path d="M240 249 H326" stroke="#64748b" strokeWidth={2} strokeDasharray="5 4" markerEnd="url(#az-arr)" />

      <rect x={330} y={208} width={440} height={92} rx={14} fill="#ffffff" stroke={C.apim} strokeWidth={2.5} />
      <rect x={330} y={208} width={440} height={92} rx={14} fill={C.apim} opacity={0.06} />
      <text x={550} y={232} textAnchor="middle" fontSize={14} fontWeight={800} fill={C.ink}>Azure API Management · MCP gateway</text>
      <text x={550} y={250} textAnchor="middle" fontSize={11} fill={C.sub}>plays the load balancer in the picture</text>
      <Pill x={346} y={264} text="validate-jwt" color={C.apim} />
      <Pill x={452} y={264} text="rate limits" color={C.apim} />
      <Pill x={548} y={264} text={stateless ? "backend pool: round-robin" : "route by Mcp-Session-Id"} color={accent} solid />

      <Box x={880} y={214} w={180} h={70} color="#ca8a04" title="Key Vault" sub="backend secrets" />

      {/* Row 3: Container Apps */}
      <rect x={200} y={340} width={700} height={140} rx={16} fill="#ffffff" stroke={C.aca} strokeWidth={2.5} />
      <text x={218} y={362} fontSize={11} fontWeight={800} letterSpacing={1.5} fill={C.aca}>AZURE CONTAINER APPS · MCP SERVER</text>
      <Pill x={stateless ? 752 : 784} y={350} text={stateless ? "Scale 0 → N (KEDA)" : "min 1 replica"} color={accent} solid />
      {REPLICA_X.map((cx, i) => {
        const pinned = !stateless && i === 1;
        return (
          <g key={cx}>
            <path
              d={`M550 300 L${cx} 386`}
              stroke={stateless ? C.aca : pinned ? C.amber : "#cbd5e1"}
              strokeWidth={stateless || pinned ? 2.5 : 1.5}
              strokeDasharray={!stateless && !pinned ? "5 5" : undefined}
              markerEnd={stateless || pinned ? "url(#az-arr-acc)" : undefined}
            />
            <rect x={cx - 90} y={388} width={180} height={72} rx={10} fill="#f0fdfa" stroke={pinned ? C.amber : C.aca} strokeWidth={pinned ? 3 : 1.8} />
            <text x={cx} y={412} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.ink}>Replica {i + 1}</text>
            <text x={cx} y={430} textAnchor="middle" fontSize={11} fill={pinned ? C.amber : C.sub}>
              {pinned ? "sessions in memory" : stateless ? "remembers nothing" : "can't serve your session"}
            </text>
            <text x={cx} y={448} textAnchor="middle" fontSize={10.5} fill={C.sub}>
              MCP SDK, Streamable HTTP
            </text>
          </g>
        );
      })}
      <g>
        <rect x={920} y={340} width={150} height={140} rx={12} fill="#ffffff" stroke="#cbd5e1" />
        <text x={934} y={362} fontSize={11} fontWeight={800} letterSpacing={1} fill="#64748b">ALSO FITS</text>
        {(stateless
          ? ["Azure Functions", "(remote MCP)", "AKS + HPA", "App Service"]
          : ["AKS with header-", "based routing", "One replica only", "Not Functions"]
        ).map((t, i) => (
          <text key={t} x={934} y={384 + i * 20} fontSize={11.5} fill={C.ink}>
            {t}
          </text>
        ))}
      </g>

      {/* Row 4: shared state, tools, observability */}
      <path d="M380 480 L220 538" stroke={stateless ? C.store : "#cbd5e1"} strokeWidth={2} strokeDasharray={stateless ? undefined : "5 5"} markerEnd="url(#az-arr)" />
      <path d="M550 480 V538" stroke={C.tools} strokeWidth={2} markerEnd="url(#az-arr)" />
      <path d="M720 480 L900 538" stroke={C.obs} strokeWidth={2} strokeDasharray="4 4" markerEnd="url(#az-arr)" />
      <text x={566} y={514} fontSize={11} fill={C.tools}>managed identity / on-behalf-of</text>

      <g opacity={stateless ? 1 : 0.4}>
        <rect x={40} y={542} width={330} height={124} rx={14} fill="#ffffff" stroke={C.store} strokeWidth={2} />
        <text x={58} y={564} fontSize={11} fontWeight={800} letterSpacing={1.5} fill={C.store}>SHARED STATE</text>
        <text x={58} y={588} fontSize={13} fontWeight={700} fill={C.ink}>Azure Managed Redis</text>
        <text x={58} y={604} fontSize={11} fill={C.sub}>task progress, per-user caches</text>
        <text x={58} y={628} fontSize={13} fontWeight={700} fill={C.ink}>Cosmos DB</text>
        <text x={58} y={644} fontSize={11} fill={C.sub}>durable task records</text>
        {!stateless && (
          <text x={360} y={564} textAnchor="end" fontSize={10.5} fontWeight={700} fill={C.amber}>unused: state is in memory</text>
        )}
      </g>

      <rect x={400} y={542} width={330} height={124} rx={14} fill="#ffffff" stroke={C.tools} strokeWidth={2} />
      <text x={418} y={564} fontSize={11} fontWeight={800} letterSpacing={1.5} fill={C.tools}>TOOL BACKENDS</text>
      {[
        ["Azure SQL", "user's rights via on-behalf-of"],
        ["Microsoft Graph", "Teams, mail, files"],
        ["Slack API", "or any SaaS, key from Key Vault"],
      ].map(([t, s], i) => (
        <g key={t}>
          <text x={418} y={590 + i * 26} fontSize={13} fontWeight={700} fill={C.ink}>{t}</text>
          <text x={546} y={590 + i * 26} fontSize={11} fill={C.sub}>{s}</text>
        </g>
      ))}

      <rect x={760} y={542} width={300} height={124} rx={14} fill="#ffffff" stroke={C.obs} strokeWidth={2} />
      <text x={778} y={564} fontSize={11} fontWeight={800} letterSpacing={1.5} fill={C.obs}>OBSERVABILITY</text>
      <text x={778} y={590} fontSize={13} fontWeight={700} fill={C.ink}>Application Insights</text>
      <text x={778} y={606} fontSize={11} fill={C.sub}>OpenTelemetry trace per request</text>
      <text x={778} y={630} fontSize={13} fontWeight={700} fill={C.ink}>Azure Monitor + APIM logs</text>
      <text x={778} y={646} fontSize={11} fill={C.sub}>who called which tool, and the verdict</text>
    </svg>
  );
}

const MAPPING: { piece: string; service: string; stateless: string; stateful: string }[] = [
  { piece: "Your app / MCP client", service: "Foundry Agent Service, AKS or App Service", stateless: "Sends the Entra token and protocol version on every request", stateful: "Runs the handshake and keeps the session ID" },
  { piece: "Load balancer", service: "Azure API Management (MCP gateway), with Front Door + WAF for outside callers", stateless: "Round-robin backend pool; validate-jwt on every call", stateful: "Must route by the Mcp-Session-Id header to the same replica" },
  { piece: "MCP server copies", service: "Azure Container Apps (or Functions, AKS, App Service)", stateless: "Scale on HTTP load from zero to many replicas", stateful: "Keep at least one replica warm; scaling in drops sessions" },
  { piece: "Session or task state", service: "Azure Managed Redis, Cosmos DB", stateless: "Task progress and caches live here, readable by any replica", stateful: "Held in one replica's memory" },
  { piece: "Tool backend (Slack in the picture)", service: "Azure SQL, Microsoft Graph, any SaaS API", stateless: "Managed identity or on-behalf-of per request", stateful: "Same, but often cached for the session" },
  { piece: "Secrets and identity", service: "Microsoft Entra ID, Key Vault", stateless: "Token checked on every request", stateful: "Trust established at session start" },
  { piece: "Monitoring", service: "Application Insights, Azure Monitor", stateless: "One trace per request, easy to follow", stateful: "Traces must be stitched together by session" },
];

export function McpStatelessAzure() {
  const [stateless, setStateless] = useState(true);
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist" aria-label="MCP mode">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              role="tab"
              aria-selected={stateless === v}
              onClick={() => setStateless(v)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                stateless === v
                  ? v
                    ? "border-teal-600 bg-teal-600 text-white"
                    : "border-amber-600 bg-amber-600 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
              }`}
            >
              {v ? "Stateless" : "Stateful"}
            </button>
          ))}
        </div>
        <span className="text-sm text-slate-600">Same building blocks; what changes is routing, scaling and where state lives.</span>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
        <AzureDiagram stateless={stateless} />
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.3fr)] bg-slate-50 text-[11px] font-bold uppercase tracking-widest text-slate-500 md:grid">
          <span className="px-3 py-2">Piece in the picture</span>
          <span className="px-3 py-2">Azure service</span>
          <span className={`px-3 py-2 ${stateless ? "text-teal-700" : "text-amber-700"}`}>{stateless ? "Stateless setting" : "Stateful setting"}</span>
        </div>
        {MAPPING.map((m) => (
          <div key={m.piece} className="grid gap-1 border-t border-slate-100 px-3 py-2.5 text-sm md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.3fr)] md:gap-0 md:px-0">
            <span className="font-semibold text-slate-900 md:px-3">{m.piece}</span>
            <span className="text-slate-700 md:px-3">{m.service}</span>
            <span className={`md:px-3 ${stateless ? "text-teal-800" : "text-amber-800"}`}>{stateless ? m.stateless : m.stateful}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        <span className="font-semibold">Gotcha for stateful on Azure: </span>
        the built-in sticky-session features (Container Apps session affinity, Application Gateway and App Service ARR
        affinity) use cookies, and most MCP clients don&apos;t keep cookies. Stateful MCP therefore needs routing on the
        Mcp-Session-Id header (an APIM policy or an ingress rule) or a single replica. That alone is a strong reason to go
        stateless.
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Check current support before building: APIM&apos;s MCP server features and Functions remote MCP hosting were
        evolving quickly as of mid-2026.
      </p>
    </div>
  );
}
