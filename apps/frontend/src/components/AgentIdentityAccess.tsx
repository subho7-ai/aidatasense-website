import { useState, type ReactNode } from "react";

// Agent identity & access: how a user reaches a Foundry hosted agent, how the agent reaches resources
// (autonomous or on behalf of the user), and how the agent is published and managed through the
// Microsoft 365 admin center. Diagram-first, minimal prose.

type Tab = "model" | "user" | "agent" | "publish";

const TABS: { id: Tab; label: string; caption: string }[] = [
  { id: "model", label: "1 · What gets created", caption: "Deploying a hosted agent creates a blueprint and an agent identity in Entra. Only the blueprint has a credential." },
  { id: "user", label: "2 · User → agent", caption: "The user's token audience picks the endpoint scheme, and that decides who acts for the user downstream." },
  { id: "agent", label: "3 · Agent → resources", caption: "The agent never holds a secret. The token service swaps the blueprint's credential for a scoped token." },
  { id: "publish", label: "4 · Publish & manage (MAC)", caption: "Developers publish from Foundry. M365 admins approve, assign and govern in the Microsoft 365 admin center." },
];

const C = {
  indigo: "#4f46e5",
  sky: "#0284c7",
  violet: "#7c3aed",
  teal: "#0d9488",
  amber: "#d97706",
  rose: "#e11d48",
  slate: "#64748b",
  ink: "#0f172a",
};

// ---------- SVG primitives ----------

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
      </marker>
    </defs>
  );
}

function Box({
  x, y, w, h, title, sub, color, dashed, fill = "#ffffff", children,
}: {
  x: number; y: number; w: number; h: number; title: string; sub?: string; color: string;
  dashed?: boolean; fill?: string; children?: ReactNode;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={fill} stroke={color} strokeWidth={2.2} strokeDasharray={dashed ? "7 6" : undefined} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 6 : h / 2 + 6)} textAnchor="middle" fontSize={16} fontWeight={700} fill={C.ink}>
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 16} textAnchor="middle" fontSize={13} fill={C.slate}>
          {sub}
        </text>
      )}
      {children}
    </g>
  );
}

function Chip({ x, y, text, color, w }: { x: number; y: number; text: string; color: string; w?: number }) {
  const width = w ?? text.length * 7.6 + 22;
  return (
    <g>
      <rect x={x - width / 2} y={y - 14} width={width} height={28} rx={14} fill={color} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">
        {text}
      </text>
    </g>
  );
}

function Badge({ x, y, status }: { x: number; y: number; status: "GA" | "Preview" }) {
  const color = status === "GA" ? C.teal : C.amber;
  return (
    <g>
      <rect x={x} y={y} width={status === "GA" ? 34 : 64} height={20} rx={10} fill="#fff" stroke={color} strokeWidth={1.6} />
      <text x={x + (status === "GA" ? 17 : 32)} y={y + 14} textAnchor="middle" fontSize={11} fontWeight={700} fill={color}>
        {status.toUpperCase()}
      </text>
    </g>
  );
}

function Line({ d, color = C.slate, marker, dashed, width = 2.2 }: { d: string; color?: string; marker: string; dashed?: boolean; width?: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dashed ? "6 5" : undefined} markerEnd={`url(#${marker})`} />;
}

function Label({ x, y, text, color = C.slate, anchor = "middle", weight = 600, size = 13 }: {
  x: number; y: number; text: string; color?: string; anchor?: "start" | "middle" | "end"; weight?: number; size?: number;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color}>
      {text}
    </text>
  );
}

function Step({ x, y, n, color }: { x: number; y: number; n: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={13} fill={color} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">
        {n}
      </text>
    </g>
  );
}

// ---------- 1 · Identity model ----------

function IdentityModelDiagram() {
  const m = "aia-m1";
  return (
    <svg viewBox="0 0 1100 470" className="w-full min-w-[760px]" role="img" aria-label="Entra identity objects created for a hosted agent">
      <Defs id={m} />
      <rect x={10} y={10} width={1080} height={450} rx={22} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1.5} />
      <Label x={34} y={44} text="MICROSOFT ENTRA ID (your tenant)" anchor="start" color={C.indigo} weight={800} size={14} />

      {/* Foundry trust */}
      <Box x={40} y={70} w={240} h={70} title="Foundry service" sub="the only thing trusted" color={C.slate} fill="#f1f5f9" />
      <Line d="M160 140 L160 192" color={C.indigo} marker={m} />
      <Label x={172} y={172} text="federated credential" anchor="start" color={C.indigo} />

      {/* Blueprint */}
      <Box x={40} y={196} w={240} h={120} title="Agent identity blueprint" sub="template · holds the credential" color={C.indigo} fill="#eef2ff">
        <Chip x={160} y={292} text="🔑 no secret, no cert" color={C.indigo} w={170} />
      </Box>
      <Label x={160} y={346} text="one per agent (new model)" color={C.slate} />
      <Label x={160} y={366} text="legacy: one shared per project" color={C.slate} size={12} weight={500} />

      {/* Agent identities */}
      {[
        { y: 80, t: "Agent identity", s: "Invoice agent" },
        { y: 200, t: "Agent identity", s: "Invoice agent · v2 instance" },
        { y: 320, t: "Agent identity", s: "…more instances" },
      ].map((a, i) => (
        <g key={i}>
          <Line d={`M280 256 C330 256 340 ${a.y + 40} 384 ${a.y + 40}`} color={C.sky} marker={m} />
          <Box x={388} y={a.y} w={250} h={80} title={a.t} sub={a.s} color={C.sky} dashed={i === 2} />
        </g>
      ))}
      <Label x={513} y={432} text="service principal · no credential of its own" color={C.sky} />

      {/* Agent user */}
      <Line d="M638 120 L716 120" color={C.violet} marker={m} dashed />
      <Box x={720} y={80} w={200} h={80} title="Agent user" sub="optional · mailbox, Teams" color={C.violet} dashed />

      {/* Permissions */}
      <Line d="M638 240 L716 240" color={C.teal} marker={m} />
      <Box x={720} y={200} w={200} h={80} title="Role assignments" sub="Storage, SQL, Graph…" color={C.teal} />
      <Label x={677} y={230} text="granted to" color={C.teal} size={12} />

      {/* Sponsor */}
      <Box x={720} y={320} w={200} h={80} title="Sponsor (human)" sub="accountable · reviews" color={C.amber} />
      <Line d="M720 360 L642 360" color={C.amber} marker={m} />

      {/* Project MI: not the agent */}
      <Box x={950} y={80} w={120} h={150} title="Project MI" color={C.slate} dashed fill="#f8fafc">
        <Label x={1010} y={178} text="infra only" color={C.slate} size={12} />
        <Label x={1010} y={196} text="(pull image)" color={C.slate} size={12} weight={500} />
      </Box>
      <Label x={1010} y={262} text="✕ not the" color={C.rose} />
      <Label x={1010} y={280} text="agent's identity" color={C.rose} />

      <Box x={950} y={320} w={120} h={80} title="Starts with" sub="no access" color={C.rose} fill="#fff1f2" />
    </svg>
  );
}

// ---------- 2 · User → agent ----------

function UserToAgentDiagram() {
  const m = "aia-m2";
  return (
    <svg viewBox="0 0 1100 470" className="w-full min-w-[760px]" role="img" aria-label="How a user's token reaches the agent endpoint through one of two schemes">
      <Defs id={m} />
      <rect x={10} y={10} width={1080} height={450} rx={22} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1.5} />

      <Box x={30} y={196} w={130} h={80} title="👤 User" sub="MFA · CA" color={C.ink} />
      <Line d="M160 236 L214 236" marker={m} />
      <Box x={218} y={186} w={170} h={100} title="Client app" sub="Teams · Copilot · your app" color={C.slate} />

      <Box x={218} y={36} w={170} h={70} title="Entra ID" sub="sign in → token" color={C.indigo} fill="#eef2ff" />
      <Line d="M290 186 L290 110" color={C.indigo} marker={m} />
      <Line d="M316 110 L316 186" color={C.indigo} marker={m} />

      {/* Lane A */}
      <Line d="M388 216 C430 216 430 130 470 130" color={C.sky} marker={m} />
      <Chip x={590} y={130} text="aud: https://ai.azure.com" color={C.sky} w={226} />
      <Line d="M703 130 L748 130" color={C.sky} marker={m} />
      <Box x={752} y={84} w={190} h={92} title="AzureRbac" sub="role: Foundry Agent Consumer" color={C.sky}>
        <Badge x={898} y={74} status="GA" />
      </Box>
      <Label x={847} y={200} text="→ Foundry acts for the user" color={C.sky} weight={700} />

      {/* Lane B */}
      <Line d="M388 256 C430 256 430 340 452 340" color={C.violet} marker={m} />
      <Chip x={590} y={340} text="aud: api://<blueprint>/access_agent" color={C.violet} w={272} />
      <Line d="M726 340 L748 340" color={C.violet} marker={m} />
      <Box x={752} y={294} w={190} h={92} title="AgentBlueprint" sub="allowed clients + consent" color={C.violet}>
        <Badge x={868} y={284} status="Preview" />
      </Box>
      <Label x={847} y={410} text="→ Agent identity acts for the user" color={C.violet} weight={700} />

      {/* Agent */}
      <Line d="M942 130 C975 130 975 200 990 214" color={C.sky} marker={m} />
      <Line d="M942 340 C975 340 975 270 990 258" color={C.violet} marker={m} />
      <Box x={994} y={186} w={86} h={100} title="Agent" color={C.teal} fill="#f0fdfa" />

      <Label x={590} y={48} text="ONE ENDPOINT · TWO SCHEMES" color={C.slate} weight={800} />
      <Label x={590} y={240} text="audience decides the actor" color={C.ink} weight={700} size={14} />
    </svg>
  );
}

// ---------- 3 · Agent → resources ----------

function AgentToResourceDiagram({ obo }: { obo: boolean }) {
  const m = "aia-m3";
  const accent = obo ? C.violet : C.teal;
  return (
    <svg viewBox="0 0 1100 470" className="w-full min-w-[760px]" role="img" aria-label="Token exchange from the agent sandbox to a downstream resource">
      <Defs id={m} />
      <rect x={10} y={10} width={1080} height={450} rx={22} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={1.5} />

      {/* Sandbox */}
      <rect x={30} y={170} width={210} height={140} rx={16} fill="#fff" stroke={C.teal} strokeWidth={2.2} strokeDasharray="7 6" />
      <Label x={135} y={198} text="SANDBOX (VM-isolated)" color={C.teal} weight={800} size={12} />
      <Label x={135} y={240} text="Agent code" color={C.ink} weight={700} size={16} />
      <Label x={135} y={264} text="🚫 no credential inside" color={C.rose} size={13} />

      {/* Token service */}
      <Box x={320} y={180} w={200} h={120} title="Token service" sub="Foundry, per agent" color={C.indigo} fill="#eef2ff" />
      <Line d="M240 225 L316 225" color={accent} marker={m} />
      <Step x={278} y={208} n={1} color={accent} />
      <Line d="M316 262 L244 262" color={accent} marker={m} />
      <Label x={280} y={286} text="token" color={accent} />

      {/* Entra */}
      <Box x={600} y={40} w={240} h={110} title="Entra ID" sub="Agent ID" color={C.indigo} fill="#eef2ff" />
      <Line d="M470 180 C470 110 520 95 596 95" color={C.indigo} marker={m} />
      <Step x={500} y={128} n={2} color={C.indigo} />
      <Label x={575} y={34} text="blueprint credential → T1" color={C.indigo} anchor="middle" />
      <Line d="M720 150 C720 230 600 240 524 240" color={accent} marker={m} />
      <Step x={690} y={214} n={3} color={accent} />
      <Label x={745} y={178} text="T1 → token for resource" color={accent} anchor="start" />

      {/* OBO input */}
      {obo && (
        <g>
          <Box x={290} y={40} w={160} h={70} title="👤 User token" sub="aud = blueprint" color={C.violet} fill="#f5f3ff" />
          <Line d="M370 110 L370 176" color={C.violet} marker={m} />
          <Label x={380} y={150} text="assertion" anchor="start" color={C.violet} />
        </g>
      )}

      {/* Resource */}
      <Box x={880} y={200} w={190} h={100} title="Tool / resource" sub="MCP · Storage · Graph" color={C.ink} />
      <path d="M135 310 C135 420 700 420 876 280" fill="none" stroke={accent} strokeWidth={2.4} markerEnd={`url(#${m})`} />
      <Step x={600} y={388} n={4} color={accent} />
      <Chip x={720} y={378} text={obo ? "token = user + agent" : "token = agent only"} color={accent} w={190} />

      {/* Access check */}
      {obo ? (
        <g>
          <circle cx={945} cy={375} r={42} fill={C.sky} fillOpacity={0.25} stroke={C.sky} strokeWidth={1.6} />
          <circle cx={1005} cy={375} r={42} fill={C.violet} fillOpacity={0.25} stroke={C.violet} strokeWidth={1.6} />
          <Label x={925} y={379} text="user" color={C.sky} size={12} weight={700} />
          <Label x={1027} y={379} text="agent" color={C.violet} size={12} weight={700} />
          <Label x={975} y={440} text="access = overlap only" color={C.ink} weight={700} />
        </g>
      ) : (
        <g>
          <Label x={975} y={350} text="checks the agent" color={C.ink} weight={700} />
          <Label x={975} y={370} text="identity's roles" color={C.ink} weight={700} />
          <Label x={975} y={396} text="(assigned by object ID)" color={C.slate} size={12} weight={500} />
        </g>
      )}
    </svg>
  );
}

const CONNECTIONS = [
  { name: "UserEntraToken", actor: "Foundry or agent (by token audience)", status: "GA" as const },
  { name: "AgentOnBehalfOfUser", actor: "Always the agent identity", status: "Preview" as const },
  { name: "OAuth2", actor: "Sign-in inside the chat (third-party)", status: "GA" as const },
];

// ---------- 4 · Publish & manage ----------

function PublishDiagram() {
  const m = "aia-m4";
  const lanes = [
    { y: 20, h: 120, label: "FOUNDRY", sub: "developer", color: C.indigo },
    { y: 150, h: 170, label: "M365 ADMIN CENTER", sub: "AI admin / Global admin", color: C.sky },
    { y: 330, h: 80, label: "USERS", sub: "Teams · Copilot", color: C.teal },
  ];
  return (
    <svg viewBox="0 0 1100 470" className="w-full min-w-[760px]" role="img" aria-label="Publishing a Foundry agent through the Microsoft 365 admin center">
      <Defs id={m} />
      {lanes.map((l) => (
        <g key={l.label}>
          <rect x={10} y={l.y} width={1080} height={l.h} rx={18} fill="#f8fafc" stroke={l.color} strokeOpacity={0.4} strokeWidth={1.5} />
          <rect x={10} y={l.y} width={130} height={l.h} rx={18} fill={l.color} fillOpacity={0.1} />
          <Label x={75} y={l.y + l.h / 2 - 2} text={l.label} color={l.color} weight={800} size={l.label.length > 10 ? 11 : 13} />
          <Label x={75} y={l.y + l.h / 2 + 16} text={l.sub} color={C.slate} size={11} weight={500} />
        </g>
      ))}

      {/* Foundry lane */}
      <Box x={160} y={40} w={180} h={80} title="Build & test" sub="role: Foundry User" color={C.indigo} />
      <Line d="M340 80 L386 80" color={C.indigo} marker={m} />
      <Box x={390} y={40} w={200} h={80} title="Publish" sub="→ Teams & Copilot" color={C.indigo} fill="#eef2ff" />

      {/* Just you */}
      <Line d="M590 62 L660 62" color={C.slate} marker={m} />
      <Box x={664} y={36} w={190} h={56} title="Just you" sub="BotServiceRbac" color={C.slate} />
      <path d="M854 64 L1066 64 L1066 344" fill="none" stroke={C.slate} strokeWidth={2} strokeDasharray="6 5" markerEnd={`url(#${m})`} />
      <Label x={960} y={56} text="no approval" color={C.slate} />

      {/* Org */}
      <Line d="M490 120 L490 176" color={C.sky} marker={m} />
      <Label x={502} y={150} text="Your organization · BotServiceTenant" anchor="start" color={C.sky} weight={700} />

      {/* MAC lane */}
      <Box x={160} y={180} w={200} h={80} title="① Requests" sub="review owner, data, tools" color={C.sky} />
      <Line d="M360 220 L400 220" color={C.sky} marker={m} />
      <Box x={404} y={180} w={200} h={80} title="② Publish to users" sub="all · group · pilot" color={C.sky} />
      <Line d="M604 220 L644 220" color={C.sky} marker={m} />
      <Box x={648} y={180} w={190} h={80} title="③ Deploy" sub="optional preinstall" color={C.sky} dashed />
      <Label x={260} y={290} text="reject ✕" color={C.rose} />

      {/* Registry strip */}
      <rect x={862} y={168} width={182} height={142} rx={14} fill="#f0f9ff" stroke={C.sky} strokeWidth={2.2} />
      <Label x={953} y={196} text="Agent 365 registry" color={C.ink} weight={700} size={15} />
      <Label x={953} y={218} text="every Foundry agent listed" color={C.slate} size={12} weight={500} />
      <Label x={953} y={250} text="block · unblock" color={C.ink} size={12} />
      <Label x={953} y={270} text="delete" color={C.ink} size={12} />
      <Label x={953} y={290} text="reassign owner" color={C.ink} size={12} />
      <path d="M590 108 C760 112 900 124 940 164" fill="none" stroke={C.sky} strokeWidth={1.6} strokeDasharray="4 5" markerEnd={`url(#${m})`} />
      <Label x={770} y={126} text="auto-registered" color={C.sky} size={12} />

      {/* Users lane */}
      <Line d="M743 260 L743 344" color={C.teal} marker={m} />
      <Line d="M504 260 L504 344" color={C.teal} marker={m} />
      <Box x={404} y={348} w={440} h={50} title="Agent store · “Built by your org”" color={C.teal} fill="#f0fdfa" />
      <Box x={1000} y={348} w={84} h={50} title="Only you" color={C.slate} />

      {/* Entra governance */}
      <rect x={10} y={420} width={1080} height={42} rx={14} fill={C.violet} fillOpacity={0.1} stroke={C.violet} strokeOpacity={0.5} />
      <Label x={550} y={446} text="ENTRA underneath every lane: Agent ID · Conditional Access for agents · sponsor reviews & lifecycle" color={C.violet} weight={700} />
    </svg>
  );
}

// ---------- Section ----------

const ROLES = [
  { who: "Developer", where: "Foundry", does: "Builds, sets endpoint scheme, publishes", color: C.indigo },
  { who: "Identity admin", where: "Entra", does: "Conditional Access, consent, lifecycle", color: C.violet },
  { who: "M365 admin", where: "M365 Admin Center", does: "Approves, assigns, blocks agents", color: C.sky },
  { who: "Resource owner", where: "Azure RBAC", does: "Grants the agent identity roles", color: C.teal },
];

export function AgentIdentityAccess() {
  const [tab, setTab] = useState<Tab>("model");
  const [obo, setObo] = useState(false);
  const current = TABS.find((t) => t.id === tab)!;

  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">Agent identity &amp; access</h2>
      <p className="mt-3 text-slate-600">A Foundry hosted agent, end to end: who it is, how users reach it, how it reaches data, and how it gets published.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === t.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-700">{current.caption}</p>
        {tab === "agent" && (
          <div className="flex rounded-full bg-slate-100 p-1 text-sm font-semibold">
            <button
              type="button"
              onClick={() => setObo(false)}
              className={`rounded-full px-3 py-1 ${!obo ? "bg-teal-600 text-white" : "text-slate-600"}`}
            >
              Autonomous
            </button>
            <button
              type="button"
              onClick={() => setObo(true)}
              className={`rounded-full px-3 py-1 ${obo ? "bg-violet-600 text-white" : "text-slate-600"}`}
            >
              On behalf of user
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 overflow-x-auto">
        {tab === "model" && <IdentityModelDiagram />}
        {tab === "user" && <UserToAgentDiagram />}
        {tab === "agent" && <AgentToResourceDiagram obo={obo} />}
        {tab === "publish" && <PublishDiagram />}
      </div>

      {tab === "agent" && (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {CONNECTIONS.map((c) => (
            <div key={c.name} className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="flex items-center justify-between gap-2 font-mono text-sm font-semibold text-slate-900">
                {c.name}
                <span
                  className={`rounded-full px-2 py-0.5 font-sans text-[10px] font-bold uppercase ${
                    c.status === "GA" ? "bg-teal-50 text-teal-700" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {c.status}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-600">{c.actor}</p>
            </div>
          ))}
        </div>
      )}

      <p className="mt-8 text-sm font-semibold text-slate-900">Who controls what</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES.map((r) => (
          <div key={r.who} className="rounded-xl border-l-4 bg-white p-3 shadow-sm" style={{ borderColor: r.color }}>
            <p className="text-sm font-bold text-slate-900">{r.who}</p>
            <p className="text-xs font-semibold" style={{ color: r.color }}>
              {r.where}
            </p>
            <p className="mt-1 text-xs text-slate-600">{r.does}</p>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs text-slate-500">
        As of December 2026. Sources:{" "}
        <a className="underline hover:text-indigo-600" href="https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/agent-identity" target="_blank" rel="noreferrer">
          Foundry agent identity
        </a>
        ,{" "}
        <a className="underline hover:text-indigo-600" href="https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/configure-agent-endpoint-authorization" target="_blank" rel="noreferrer">
          endpoint authorization
        </a>
        ,{" "}
        <a className="underline hover:text-indigo-600" href="https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/user-delegation" target="_blank" rel="noreferrer">
          user delegation
        </a>
        ,{" "}
        <a className="underline hover:text-indigo-600" href="https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/publish-copilot" target="_blank" rel="noreferrer">
          publish to Teams &amp; Copilot
        </a>
        ,{" "}
        <a className="underline hover:text-indigo-600" href="https://learn.microsoft.com/en-us/microsoft-365/admin/manage/agent-registry?view=o365-worldwide" target="_blank" rel="noreferrer">
          M365 agent registry
        </a>
        ,{" "}
        <a className="underline hover:text-indigo-600" href="https://learn.microsoft.com/en-us/microsoft-agent-365/admin/agent-requests" target="_blank" rel="noreferrer">
          agent requests in MAC
        </a>
        .
      </p>
    </div>
  );
}
