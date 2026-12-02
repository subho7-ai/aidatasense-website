import { Icon, SvgIcon, type IconName } from "./diagramIcons";

// Agent governance, using Azure AI Foundry + Microsoft Entra as the reference.
// One department agent, three personas with different rights on the same resources.

const PERSONAS = [
  { name: "Developer", role: "Contributor", color: "#2563eb", cy: 130, target: 150 },
  { name: "Administrator", role: "Full access", color: "#e11d48", cy: 300, target: 185 },
  { name: "Business user", role: "Reader", color: "#d97706", cy: 470, target: 220 },
];

const AGENT = { stroke: "#7c3aed", soft: "#f5f3ff", text: "#5b21b6" };
const HOST = { stroke: "#6366f1", soft: "#eef2ff", head: "#e0e7ff", text: "#3730a3" };
const SERVER = { stroke: "#0d9488", soft: "#f0fdfa", text: "#0f766e" };
const ENTRA = { stroke: "#0284c7", soft: "#f0f9ff", text: "#0c4a6e" };

const LOOP_STEPS = ["Take the request", "Ask the model", "Check the blueprint", "Call via a client"];

const CHAINS = [
  {
    client: "MCP Client 1",
    y: 60,
    server: "SQL MCP server",
    tools: ["query_invoices", "update_invoice", "drop_table ✗"],
    res: "Azure SQL",
    resIcon: "database" as IconName,
    rules: ["DB roles", "Row-level security", "Stored procs only"],
  },
  {
    client: "MCP Client 2",
    y: 280,
    server: "Mail MCP server",
    tools: ["read_mailbox", "send_mail", "send_as_shared"],
    res: "Exchange Online",
    resIcon: "export" as IconName,
    rules: ["Mailbox permissions", "RBAC for apps", "Send-as rights"],
  },
];
const CHAIN_H = 170;

function Badge({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={12} fill="#4f46e5" stroke="#fff" strokeWidth={2} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">
        {n}
      </text>
    </g>
  );
}

function Pill({ x, y, w, label, color = "#475569" }: { x: number; y: number; w: number; label: string; color?: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 13} width={w} height={20} rx={10} fill="#fff" stroke="#cbd5e1" />
      <text x={x} y={y + 1} textAnchor="middle" fontSize={11} fontWeight={600} fill={color}>
        {label}
      </text>
    </g>
  );
}

function GovernanceDiagram() {
  return (
    <svg
      viewBox="0 0 1200 930"
      className="h-auto w-full min-w-[860px]"
      role="img"
      aria-label="Agent governance on the MCP architecture. Three personas, a developer, an administrator and a business user, talk to the same agent loop inside the MCP host. The model at the top is called over its API and has no access of its own. The agent loop follows an agent blueprint and acts with its own agent identity. MCP clients connect through an MCP gateway in Azure API Management to a SQL MCP server and a Mail MCP server, which reach Azure SQL and Exchange Online. Microsoft Entra ID, at the bottom, exchanges the user's token and the agent identity for a delegated token that every downstream layer checks."
      fontFamily="Inter, system-ui, sans-serif"
    >
      <defs>
        <marker id="gov-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#94a3b8" />
        </marker>
        <marker id="gov-arrow-agent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill={AGENT.stroke} />
        </marker>
        <marker id="gov-arrow-entra" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill={ENTRA.stroke} />
        </marker>
      </defs>

      {/* The model, at the top, as in the MCP diagram */}
      <rect x={150} y={14} width={462} height={84} rx={14} fill={AGENT.stroke} />
      <SvgIcon name="sparkles" x={168} y={30} size={26} color="#fff" />
      <text x={206} y={46} fontSize={16} fontWeight={700} fill="#fff">
        The model (LLM), deployed in Foundry
      </text>
      <text x={206} y={67} fontSize={12.5} fill="#ede9fe">
        Called over its API. Reads the request + allowed tools,
      </text>
      <text x={206} y={85} fontSize={12.5} fill="#ede9fe">
        suggests which tool to call. Holds no permissions itself.
      </text>
      <line x1={289} y1={100} x2={289} y2={208} stroke={AGENT.stroke} strokeWidth={2} markerStart="url(#gov-arrow-agent)" markerEnd="url(#gov-arrow-agent)" />
      <Pill x={289} y={128} w={96} label="model API" color={AGENT.text} />
      <text x={648} y={40} fontSize={12} fontWeight={700} fill={AGENT.text} letterSpacing="0.06em">
        THE MODEL HAS NO ACCESS OF ITS OWN
      </text>
      <text x={648} y={62} fontSize={12.5} fill="#475569">
        It only suggests tool calls. The agent loop makes each call, through
      </text>
      <text x={648} y={80} fontSize={12.5} fill="#475569">
        an MCP client, carrying the user&apos;s delegated token. That&apos;s where governance bites.
      </text>

      <g transform="translate(0 130)">
        {/* Personas = the user, three times */}
        <text x={62} y={44} fontSize={12} fontWeight={700} fill="#64748b" textAnchor="middle" letterSpacing="0.06em">
          USERS
        </text>
        {PERSONAS.map((p) => (
          <g key={p.name}>
            <circle cx={62} cy={p.cy} r={28} fill="#fff" stroke={p.color} strokeWidth={2} />
            <SvgIcon name="user" x={48} y={p.cy - 14} size={28} color={p.color} />
            <text x={62} y={p.cy + 48} fontSize={13} fontWeight={700} fill="#0f172a" textAnchor="middle">
              {p.name}
            </text>
            <rect x={14} y={p.cy + 56} width={96} height={20} rx={10} fill={p.color} />
            <text x={62} y={p.cy + 70} fontSize={11.5} fontWeight={600} fill="#fff" textAnchor="middle">
              {p.role}
            </text>
            <path
              d={`M92 ${p.cy} C 128 ${p.cy}, 140 ${p.target}, 170 ${p.target}`}
              fill="none"
              stroke={p.color}
              strokeWidth={1.8}
              markerEnd="url(#gov-arrow-agent)"
            />
          </g>
        ))}

        {/* MCP Host */}
        <rect x={150} y={20} width={462} height={560} rx={16} fill={HOST.soft} stroke={HOST.stroke} strokeWidth={1.5} />
        <path d="M150 36 a16 16 0 0 1 16 -16 H596 a16 16 0 0 1 16 16 V62 H150 Z" fill={HOST.head} />
        <SvgIcon name="app" x={236} y={29} size={22} color={HOST.text} />
        <text x={264} y={46} fontSize={14.5} fontWeight={700} fill={HOST.text}>
          MCP Host · department agent (Foundry)
        </text>

        {/* Agent loop = "Our server" */}
        <rect x={172} y={80} width={236} height={210} rx={14} fill="#fff" stroke={AGENT.stroke} strokeWidth={2} />
        <SvgIcon name="code" x={186} y={92} size={22} color={AGENT.stroke} />
        <text x={216} y={105} fontSize={15.5} fontWeight={700} fill={AGENT.text}>
          Agent loop
        </text>
        <text x={216} y={122} fontSize={12} fill="#6d28d9">
          &quot;Our server&quot; in the MCP flow
        </text>
        {LOOP_STEPS.map((step, i) => (
          <g key={step}>
            <rect x={186} y={136 + i * 37} width={208} height={30} rx={8} fill={AGENT.soft} stroke="#ddd6fe" />
            <text x={198} y={156 + i * 37} fontSize={13} fontWeight={600} fill="#0f172a">
              {i + 1}. {step}
            </text>
          </g>
        ))}

        {/* Blueprint */}
        <line x1={290} y1={320} x2={290} y2={294} stroke={AGENT.stroke} strokeWidth={1.6} markerEnd="url(#gov-arrow-agent)" />
        <text x={298} y={312} fontSize={11} fill="#6d28d9">
          rules
        </text>
        <rect x={172} y={322} width={236} height={110} rx={12} fill="#fff" stroke="#c4b5fd" strokeWidth={1.5} />
        <SvgIcon name="bundle" x={186} y={334} size={20} color={AGENT.stroke} />
        <text x={214} y={349} fontSize={14} fontWeight={700} fill="#0f172a">
          Agent blueprint
        </text>
        <text x={186} y={372} fontSize={11.5} fill="#475569">
          Allowed MCP servers and tools
        </text>
        <text x={186} y={390} fontSize={11.5} fill="#475569">
          Ceiling: no destructive operations
        </text>
        <text x={186} y={408} fontSize={11.5} fill="#475569">
          Approval for sensitive writes · caps
        </text>
        <Badge n={4} x={404} y={326} />

        {/* Agent identity */}
        <rect x={172} y={450} width={236} height={100} rx={12} fill="#fff" stroke="#7dd3fc" strokeWidth={1.5} />
        <SvgIcon name="key" x={186} y={462} size={20} color={ENTRA.stroke} />
        <text x={214} y={477} fontSize={14} fontWeight={700} fill="#0f172a">
          Agent identity
        </text>
        <text x={186} y={500} fontSize={11.5} fill="#475569">
          Entra Agent ID, created from the
        </text>
        <text x={186} y={518} fontSize={11.5} fill="#475569">
          blueprint. Logged, reviewed,
        </text>
        <text x={186} y={536} fontSize={11.5} fill="#475569">
          can be switched off.
        </text>

        {/* Clients */}
        {CHAINS.map((c, i) => {
          const cy = c.y + CHAIN_H / 2;
          const startY = 220 + i * 40;
          return (
            <g key={c.client}>
              <path
                d={`M408 ${startY} C 428 ${startY}, 418 ${cy}, 436 ${cy}`}
                fill="none"
                stroke={AGENT.stroke}
                strokeWidth={1.5}
                markerEnd="url(#gov-arrow-agent)"
              />
              <rect x={440} y={cy - 40} width={152} height={80} rx={12} fill="#fff" stroke={HOST.stroke} strokeWidth={1.5} />
              <SvgIcon name="plug" x={452} y={cy - 26} size={20} color={HOST.stroke} />
              <text x={478} y={cy - 10} fontSize={14} fontWeight={700} fill="#0f172a">
                {c.client}
              </text>
              <text x={452} y={cy + 13} fontSize={11.5} fill="#64748b">
                1:1 link to the
              </text>
              <text x={452} y={cy + 29} fontSize={11.5} fill="#64748b">
                {c.server.replace(" MCP server", "")} server
              </text>
              <line x1={592} y1={cy} x2={646} y2={cy} stroke="#94a3b8" strokeWidth={1.6} markerEnd="url(#gov-arrow)" />
            </g>
          );
        })}

        {/* Gateway */}
        <rect x={650} y={20} width={176} height={560} rx={14} fill="#f8fafc" stroke="#475569" strokeWidth={1.5} />
        <SvgIcon name="shieldCheck" x={662} y={32} size={22} color="#475569" />
        <text x={690} y={46} fontSize={14} fontWeight={700} fill="#0f172a">
          MCP gateway
        </text>
        <text x={690} y={62} fontSize={11.5} fill="#475569">
          Azure API Management
        </text>
        {[
          { n: 1, t: "Discovery", l: ["Only registered", "MCP servers exist"] },
          { n: 2, t: "Execute", l: ["tools/list filtered by", "role; each call checked"] },
          { n: 0, t: "Every call", l: ["Validate token,", "rate limit, audit log"] },
        ].map((row, i) => (
          <g key={row.t}>
            <rect x={662} y={96 + i * 150} width={152} height={96} rx={10} fill="#fff" stroke="#cbd5e1" />
            {row.n > 0 && <Badge n={row.n} x={812} y={98 + i * 150} />}
            <text x={674} y={122 + i * 150} fontSize={13.5} fontWeight={700} fill="#0f172a">
              {row.t}
            </text>
            {row.l.map((line, j) => (
              <text key={line} x={674} y={146 + i * 150 + j * 18} fontSize={11.5} fill="#475569">
                {line}
              </text>
            ))}
          </g>
        ))}

        {/* Column headers */}
        <text x={932} y={44} fontSize={12} fontWeight={700} fill={SERVER.text} textAnchor="middle" letterSpacing="0.06em">
          MCP SERVERS
        </text>
        <text x={1112} y={44} fontSize={12} fontWeight={700} fill="#475569" textAnchor="middle" letterSpacing="0.06em">
          RESOURCES
        </text>

        {/* Servers + resources */}
        {CHAINS.map((c) => {
          const cy = c.y + CHAIN_H / 2;
          return (
            <g key={c.server}>
              <line x1={826} y1={cy} x2={850} y2={cy} stroke="#94a3b8" strokeWidth={1.6} markerEnd="url(#gov-arrow)" />
              <rect x={854} y={c.y} width={160} height={CHAIN_H} rx={12} fill={SERVER.soft} stroke={SERVER.stroke} strokeWidth={1.5} />
              <SvgIcon name="server" x={866} y={c.y + 13} size={20} color={SERVER.stroke} />
              <text x={892} y={c.y + 29} fontSize={13} fontWeight={700} fill="#134e4a">
                {c.server}
              </text>
              {c.tools.map((tool, i) => (
                <g key={tool}>
                  <rect x={866} y={c.y + 46 + i * 38} width={136} height={28} rx={6} fill="#fff" stroke="#99f6e4" />
                  <text x={875} y={c.y + 65 + i * 38} fontSize={11.5} fontFamily="ui-monospace, monospace" fill="#0f172a">
                    {tool}
                  </text>
                </g>
              ))}
              <line x1={1014} y1={cy} x2={1036} y2={cy} stroke="#94a3b8" strokeWidth={1.6} markerEnd="url(#gov-arrow)" />
              <rect x={1040} y={c.y} width={148} height={CHAIN_H} rx={12} fill="#fefce8" stroke="#ca8a04" strokeWidth={1.5} />
              <SvgIcon name={c.resIcon} x={1052} y={c.y + 13} size={20} color="#a16207" />
              <text x={1078} y={c.y + 29} fontSize={12.5} fontWeight={700} fill="#713f12">
                {c.res}
              </text>
              {c.rules.map((rule, i) => (
                <text key={rule} x={1054} y={c.y + 68 + i * 30} fontSize={11.5} fill="#475569">
                  • {rule}
                </text>
              ))}
              <Badge n={5} x={1184} y={c.y} />
            </g>
          );
        })}

        {/* Entra ID, underneath everything */}
        <rect x={150} y={620} width={1038} height={84} rx={14} fill={ENTRA.soft} stroke={ENTRA.stroke} strokeWidth={1.5} />
        <SvgIcon name="key" x={430} y={636} size={24} color={ENTRA.stroke} />
        <text x={462} y={654} fontSize={16} fontWeight={700} fill={ENTRA.text}>
          Microsoft Entra ID
        </text>
        <text x={462} y={676} fontSize={12.5} fill="#334155">
          On-behalf-of exchange: user token + agent identity → one delegated token
        </text>
        <text x={462} y={694} fontSize={12.5} fill="#334155">
          Every layer above sees both: which person asked, and which agent acted.
        </text>
        <Badge n={3} x={1176} y={624} />
        <line x1={290} y1={552} x2={290} y2={616} stroke={ENTRA.stroke} strokeWidth={1.8} markerStart="url(#gov-arrow-entra)" markerEnd="url(#gov-arrow-entra)" />
        <Pill x={290} y={590} w={108} label="token exchange" color={ENTRA.text} />
        <line x1={738} y1={618} x2={738} y2={584} stroke={ENTRA.stroke} strokeWidth={1.8} strokeDasharray="5 4" markerEnd="url(#gov-arrow-entra)" />
        <line x1={934} y1={618} x2={934} y2={454} stroke={ENTRA.stroke} strokeWidth={1.8} strokeDasharray="5 4" markerEnd="url(#gov-arrow-entra)" />
        <line x1={1114} y1={618} x2={1114} y2={454} stroke={ENTRA.stroke} strokeWidth={1.8} strokeDasharray="5 4" markerEnd="url(#gov-arrow-entra)" />
        <Pill x={1024} y={540} w={150} label="token checked at each" color={ENTRA.text} />

        {/* Formula */}
        <rect x={20} y={724} width={1168} height={70} rx={14} fill="#eef2ff" stroke="#a5b4fc" />
        <text x={604} y={753} textAnchor="middle" fontSize={17} fontWeight={700} fill="#312e81">
          Effective access = what the user may do ∩ what the agent blueprint allows ∩ what the resource grants
        </text>
        <text x={604} y={778} textAnchor="middle" fontSize={12.5} fill="#4338ca">
          The agent never gets more than the person asking. The person never gets more through the agent than its
          blueprint allows.
        </text>
      </g>
    </svg>
  );
}

const CHECKPOINTS: { n: number; title: string; question: string; enforced: string }[] = [
  {
    n: 1,
    title: "Discovery",
    question: "What can the agent see?",
    enforced:
      "Only MCP servers registered for this agent in Foundry and the organisation's MCP registry (for example Azure API Center). An unregistered server doesn't exist to the agent.",
  },
  {
    n: 2,
    title: "Execute",
    question: "What can it run, for this caller?",
    enforced:
      "The gateway or MCP server filters tools/list by the caller's roles, and authorises every tools/call again. Seeing a tool isn't permission to run it.",
  },
  {
    n: 3,
    title: "Delegated authority",
    question: "Whose rights is it using?",
    enforced:
      "Entra's on-behalf-of token carries the user and the agent identity together. Downstream systems see both and apply the user's rights.",
  },
  {
    n: 4,
    title: "Agent action boundary",
    question: "What will the agent never do, even when the user could?",
    enforced:
      "Set in the blueprint: no destructive operations, row and volume caps, human approval (MCP Elicitation) for sensitive writes, content safety.",
  },
  {
    n: 5,
    title: "Resource control",
    question: "What does the system of record allow?",
    enforced:
      "The last line of defence: SQL database roles, row-level security, stored-procedure-only grants; Exchange mailbox permissions and RBAC for applications.",
  },
];

type Outcome = "allow" | "approve" | "block";

const OUTCOME_STYLE: Record<Outcome, { label: string; pill: string }> = {
  allow: { label: "Allowed", pill: "bg-emerald-100 text-emerald-800" },
  approve: { label: "Needs approval", pill: "bg-amber-100 text-amber-800" },
  block: { label: "Blocked", pill: "bg-rose-100 text-rose-800" },
};

const REQUESTS = [
  "“Show last quarter's invoices”",
  "“Correct the amount on invoice 4411”",
  "“Delete the 2019 archive table”",
  "“Email the overdue list from the finance mailbox”",
];

const PERSONA_RESULTS: {
  name: string;
  role: string;
  rights: string;
  header: string;
  results: { outcome: Outcome; why: string }[];
}[] = [
  {
    name: "Developer",
    role: "Contributor",
    rights: "Read and write data. No schema or admin rights.",
    header: "border-blue-200 bg-blue-50 text-blue-900",
    results: [
      { outcome: "allow", why: "Read rights pass every checkpoint." },
      { outcome: "allow", why: "update_invoice runs as the developer, through a stored procedure." },
      { outcome: "block", why: "② Not in the developer's tools/list; ③ the token has no delete rights either." },
      { outcome: "approve", why: "④ Sending as a shared mailbox needs a person to confirm the recipients." },
    ],
  },
  {
    name: "Administrator",
    role: "Full access",
    rights: "Full rights on the database and the mailbox.",
    header: "border-rose-200 bg-rose-50 text-rose-900",
    results: [
      { outcome: "allow", why: "Read rights pass every checkpoint." },
      { outcome: "allow", why: "Allowed. Over the blueprint's row cap, it would pause for approval." },
      {
        outcome: "block",
        why: "④ The blueprint never allows destructive operations, even for an admin. The agent drafts a change request instead.",
      },
      { outcome: "approve", why: "④ Same approval step as everyone: full access doesn't skip the agent's boundary." },
    ],
  },
  {
    name: "Business user",
    role: "Reader",
    rights: "Read only, limited to their own cost centre.",
    header: "border-amber-200 bg-amber-50 text-amber-900",
    results: [
      { outcome: "allow", why: "⑤ Row-level security returns only their cost centre's invoices." },
      { outcome: "block", why: "② update_invoice isn't in a reader's tools/list, so the agent can't even pick it." },
      { outcome: "block", why: "② Not listed; ③ no rights; ④ outside the blueprint. Blocked three times over." },
      { outcome: "block", why: "⑤ No send-as right on the finance mailbox. The agent offers to send it as them instead." },
    ],
  },
];

const CONTROLS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "user",
    title: "Owner and sponsor",
    text: "Every agent identity has a named owner and a business sponsor who answers for what it does.",
  },
  {
    icon: "bundle",
    title: "Inventory",
    text: "Every agent, blueprint and MCP server is registered. If it isn't in the registry, it doesn't run.",
  },
  {
    icon: "check",
    title: "Access reviews",
    text: "Review the agent's permissions and its MCP connections on a schedule, like any privileged account.",
  },
  {
    icon: "key",
    title: "Conditional Access",
    text: "Apply sign-in policies to agent identities: allowed locations, risk level, token lifetime.",
  },
  {
    icon: "chart",
    title: "Observability and audit",
    text: "Foundry tracing plus gateway logs record which user, which agent, which tool and what changed.",
  },
  {
    icon: "shieldCheck",
    title: "Data protection",
    text: "Purview sensitivity labels and DLP apply to what the agent reads, writes and sends.",
  },
  {
    icon: "play",
    title: "Kill switch",
    text: "Disabling the agent identity in Entra stops it everywhere at once, without touching user accounts.",
  },
  {
    icon: "rocket",
    title: "Change control",
    text: "Blueprint changes (new tools, higher caps) go through review, just like a code release.",
  },
];

export function AgentGovernance() {
  return (
    <div className="border-t border-slate-200 py-8">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-semibold text-slate-900">Agent governance</h2>
        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
          Reference: Azure AI Foundry + Entra
        </span>
      </div>
      <p className="mt-3 text-slate-600">
        MCP connects an agent to tools. Governance decides what the agent may do with them, and on whose behalf.
        The example below is one department agent in Azure AI Foundry, used by three people with different rights on
        the same SQL database and mailbox. The agent is identical for all three. What changes is the{" "}
        <strong className="font-semibold text-slate-900">identity it acts with</strong> and the{" "}
        <strong className="font-semibold text-slate-900">boundary it acts within</strong>.
      </p>

      <figure className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white p-4">
        <GovernanceDiagram />
        <figcaption className="mt-3 text-center text-sm text-slate-500">
          The same MCP picture as above (model, user, agent loop, clients, servers) with the governance layers added. Numbered badges mark the five checkpoints below.
        </figcaption>
      </figure>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Blueprint and identity</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4">
          <p className="font-semibold text-violet-900">Agent blueprint: the template</p>
          <p className="mt-2 text-sm text-slate-700">
            Defines what kind of agent this is: which MCP servers and tools it may use, the most it can ever do (its
            permission ceiling), which actions need a person's approval, and who owns it. Every agent created from
            the blueprint inherits these rules.
          </p>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
          <p className="font-semibold text-sky-900">Agent identity: the account</p>
          <p className="mt-2 text-sm text-slate-700">
            Each deployed agent gets its own identity in Microsoft Entra (Entra Agent ID). It shows up in sign-in
            logs, Conditional Access and access reviews, and can be disabled on its own, separately from any user.
          </p>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="font-semibold text-slate-900">On behalf of a user (delegated)</p>
          <p className="mt-2 text-sm text-slate-600">
            The agent acts with the user's rights, capped by its blueprint. Use this for a shared department agent,
            as in the example: three personas, three different results.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="font-semibold text-slate-900">On its own (autonomous)</p>
          <p className="mt-2 text-sm text-slate-600">
            The agent acts with permissions granted to its own identity, with no user present, for example a nightly
            reconciliation. Keep these grants narrow, because nobody's rights limit them.
          </p>
        </div>
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Five checkpoints, from widest to narrowest</h3>
      <div className="mt-4 space-y-2">
        {CHECKPOINTS.map((checkpoint, index) => (
          <div
            key={checkpoint.n}
            className="rounded-xl border border-indigo-200 bg-white p-4"
            style={{ marginLeft: `${index * 3}%`, marginRight: `${index * 3}%` }}
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                {checkpoint.n}
              </span>
              <span className="font-semibold text-slate-900">{checkpoint.title}</span>
              <span className="text-sm italic text-indigo-700">{checkpoint.question}</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{checkpoint.enforced}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">One agent, three personas, four requests</h3>
      <p className="mt-3 text-slate-600">
        Each person asks the same department agent the same four things. The numbers show which checkpoint decided
        the result.
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {PERSONA_RESULTS.map((persona) => (
          <div key={persona.name} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className={`border-b px-4 py-3 ${persona.header}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-semibold">
                  <Icon name="user" className="h-5 w-5" />
                  {persona.name}
                </span>
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs font-semibold">{persona.role}</span>
              </div>
              <p className="mt-1 text-xs opacity-80">{persona.rights}</p>
            </div>
            <ul className="divide-y divide-slate-100">
              {persona.results.map((result, i) => (
                <li key={REQUESTS[i]} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-800">{REQUESTS[i]}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${OUTCOME_STYLE[result.outcome].pill}`}
                    >
                      {OUTCOME_STYLE[result.outcome].label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{result.why}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-900">
        <strong className="font-semibold">The administrator row matters most.</strong> Full access on the database
        doesn't become full access through the agent. The blueprint's action boundary still applies, so a mistaken or
        manipulated prompt can't use an admin's rights to do something the agent was never meant to do.
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Controls that keep it governed</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {CONTROLS.map((control) => (
          <div key={control.title} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <Icon name={control.icon} className="mt-0.5 h-5 w-5 shrink-0 text-indigo-500" />
            <div>
              <p className="font-semibold text-slate-900">{control.title}</p>
              <p className="text-sm text-slate-600">{control.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="font-semibold text-amber-900">Recommendation</p>
        <ul className="mt-2 space-y-2 text-sm text-amber-900">
          <li className="flex gap-2">
            <span>•</span>
            <span>
              Use <strong className="font-semibold">delegated, on-behalf-of access</strong> for shared agents, so
              every action runs with the requesting person's rights.
            </span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>
              Set a <strong className="font-semibold">blueprint ceiling below your most privileged user</strong>.
              Destructive and bulk changes go through change control, not a chat prompt.
            </span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>
              Enforce at <strong className="font-semibold">every layer, not just one</strong>. If the gateway
              misses something, the resource's own permissions must still stop it.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
