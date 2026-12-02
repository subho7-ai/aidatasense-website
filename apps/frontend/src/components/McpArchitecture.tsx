import { ComparisonTable } from "./ComparisonTable";
import { Icon, type IconName, SvgIcon } from "./diagramIcons";
import { McpSequenceFlow } from "./McpSequenceFlow";

const SPEC_URL = "https://modelcontextprotocol.io/docs/learn/architecture";

const HOST = { stroke: "#6366f1", soft: "#eef2ff", head: "#e0e7ff", text: "#3730a3" };
const AGENT = { stroke: "#7c3aed", soft: "#f5f3ff", text: "#5b21b6" };
const SERVER = { stroke: "#0d9488", soft: "#f0fdfa", text: "#0f766e" };
const DATA = { stroke: "#94a3b8", soft: "#f8fafc", text: "#334155" };

// One row per client ↔ server ↔ data source chain in the diagram.
const ROWS: {
  y: number;
  client: string;
  server: string;
  serverWhat: string;
  transport: string;
  data: string;
  dataWhat: string;
  dataIcon: IconName;
}[] = [
  {
    y: 135,
    client: "MCP Client 1",
    server: "MCP Server A",
    serverWhat: "Filesystem",
    transport: "stdio",
    data: "Local data source A",
    dataWhat: "Files on your disk",
    dataIcon: "folderGit",
  },
  {
    y: 265,
    client: "MCP Client 2",
    server: "MCP Server B",
    serverWhat: "Database",
    transport: "stdio",
    data: "Local data source B",
    dataWhat: "Postgres database",
    dataIcon: "database",
  },
  {
    y: 430,
    client: "MCP Client 3",
    server: "MCP Server C",
    serverWhat: "GitHub (remote)",
    transport: "HTTP",
    data: "Remote service C",
    dataWhat: "GitHub web API",
    dataIcon: "globe",
  },
  {
    y: 550,
    client: "MCP Client 4",
    server: "MCP Server D",
    serverWhat: "Cloud database (remote)",
    transport: "HTTP",
    data: "Remote data source D",
    dataWhat: "e.g. Snowflake, Databricks SQL",
    dataIcon: "database",
  },
];

const BOX_H = 72;
const AGENT_STEPS = ["Send query + tools", "Get the tool choice", "Call it via a client", "Return the answer"];

function McpArchitectureDiagram() {
  return (
    <figure className="mt-6 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 1200 850"
          className="h-auto w-full min-w-[860px]"
          role="img"
          aria-label="MCP architecture: at the top, Claude, the model, runs at the provider and is called over its API by the agent loop. The agent is that loop plus the model. A user talks to the agent loop inside the MCP host application. The host holds one MCP client per server. Clients 1 and 2 connect over stdio to local MCP servers A (filesystem) and B (database) on your computer; clients 3 and 4 connect over HTTP to remote MCP servers: C talks to the GitHub web API, and D to a cloud database such as Snowflake."
          fontFamily="Inter, system-ui, sans-serif"
        >
          <defs>
            <marker id="mcp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="#94a3b8" />
            </marker>
            <marker id="mcp-arrow-agent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0L10 5L0 10z" fill={AGENT.stroke} />
            </marker>
          </defs>

          {/* The model, outside your computer, at the provider */}
          <rect x={150} y={14} width={462} height={84} rx={14} fill={AGENT.stroke} />
          <SvgIcon name="sparkles" x={168} y={30} size={26} color="#fff" />
          <text x={206} y={46} fontSize="16" fontWeight="700" fill="#fff">
            Claude: the model (LLM)
          </text>
          <text x={206} y={67} fontSize="12.5" fill="#ede9fe">
            Runs at the provider (Anthropic) and is called over its API.
          </text>
          <text x={206} y={85} fontSize="12.5" fill="#ede9fe">
            Reads the question + tool list, decides which tool to call.
          </text>
          <line x1={289} y1={100} x2={289} y2={268} stroke={AGENT.stroke} strokeWidth={2} markerStart="url(#mcp-arrow-agent)" markerEnd="url(#mcp-arrow-agent)" />
          <rect x={241} y={113} width={96} height={22} rx={11} fill="#fff" stroke="#c4b5fd" />
          <text x={289} y={128} fontSize="11.5" fontWeight="600" fill={AGENT.text} textAnchor="middle">
            model API
          </text>
          <text x={648} y={40} fontSize="12" fontWeight="700" fill={AGENT.text} letterSpacing="0.06em">
            THE AGENT = THE MODEL + THE AGENT LOOP
          </text>
          <text x={648} y={62} fontSize="12.5" fill="#475569">
            The model (top) does the thinking. The agent loop (inside the
          </text>
          <text x={648} y={80} fontSize="12.5" fill="#475569">
            host) talks to it and runs its tool calls through MCP clients.
          </text>

          <g transform="translate(0 130)">
          {/* "Your computer" boundary: the host plus the two local servers and their data */}
          <path
            d="M132 24 H1190 V380 H640 V705 H132 Z"
            fill="#fbfcfe"
            stroke="#cbd5e1"
            strokeWidth={1.5}
            strokeDasharray="6 5"
          />
          <text x={146} y={44} fontSize="12" fontWeight="600" fill="#64748b" letterSpacing="0.06em">
            YOUR COMPUTER
          </text>
          <text x={1176} y={410} fontSize="11.5" fontWeight="600" fill="#64748b" letterSpacing="0.06em" textAnchor="end">
            INTERNET
          </text>

          {/* User */}
          <circle cx={62} cy={316} r={28} fill="#fff" stroke="#cbd5e1" strokeWidth={1.5} />
          <SvgIcon name="user" x={48} y={302} size={28} color="#475569" />
          <text x={62} y={366} fontSize="13" fontWeight="600" fill="#0f172a" textAnchor="middle">
            User
          </text>
          <line x1={92} y1={316} x2={176} y2={316} stroke={AGENT.stroke} strokeWidth={1.8} markerEnd="url(#mcp-arrow-agent)" markerStart="url(#mcp-arrow-agent)" />

          {/* Host */}
          <rect x={150} y={58} width={462} height={632} rx={16} fill={HOST.soft} stroke={HOST.stroke} strokeWidth={1.5} />
          <path d="M150 74 a16 16 0 0 1 16 -16 H596 a16 16 0 0 1 16 16 V112 H150 Z" fill={HOST.head} />
          <SvgIcon name="app" x={318} y={72} size={24} color={HOST.text} />
          <text x={350} y={83} fontSize="15" fontWeight="700" fill={HOST.text}>
            MCP Host
          </text>
          <text x={350} y={102} fontSize="12" fill="#4f46e5">
            The AI app, e.g. Claude Code or your app
          </text>

          {/* Agent loop, inside the host */}
          <rect x={178} y={140} width={222} height={250} rx={14} fill="#fff" stroke={AGENT.stroke} strokeWidth={2} />
          <SvgIcon name="code" x={194} y={154} size={22} color={AGENT.stroke} />
          <text x={224} y={166} fontSize="16" fontWeight="700" fill={AGENT.text}>
            Agent loop
          </text>
          <text x={224} y={184} fontSize="12" fill="#6d28d9">
            &quot;Our server&quot; in the flow below
          </text>
          {AGENT_STEPS.map((step, index) => (
            <g key={step}>
              <rect x={194} y={200 + index * 44} width={190} height={34} rx={8} fill={AGENT.soft} stroke="#ddd6fe" />
              <text x={206} y={222 + index * 44} fontSize="13.5" fontWeight="600" fill="#0f172a">
                {index + 1}. {step}
              </text>
            </g>
          ))}
          <text x={289} y={418} fontSize="12" fill="#64748b" textAnchor="middle">
            Not part of the MCP spec: it&apos;s code
          </text>
          <text x={289} y={434} fontSize="12" fill="#64748b" textAnchor="middle">
            the host runs around the model.
          </text>

          {/* Clients + agent-to-client arrows */}
          {ROWS.map((row, index) => {
            const cy = row.y + BOX_H / 2;
            const startY = 262 + index * 40;
            return (
              <g key={row.client}>
                <path
                  d={`M400 ${startY} C 424 ${startY}, 418 ${cy}, 440 ${cy}`}
                  fill="none"
                  stroke={AGENT.stroke}
                  strokeWidth={1.5}
                  markerEnd="url(#mcp-arrow-agent)"
                />
                <rect x={444} y={row.y} width={150} height={BOX_H} rx={12} fill="#fff" stroke={HOST.stroke} strokeWidth={1.5} />
                <SvgIcon name="plug" x={456} y={row.y + 14} size={20} color={HOST.stroke} />
                <text x={482} y={row.y + 30} fontSize="14.5" fontWeight="700" fill="#0f172a">
                  {row.client}
                </text>
                <text x={456} y={row.y + 55} fontSize="12.5" fill="#64748b">
                  1:1 link to {row.server.replace("MCP ", "")}
                </text>
              </g>
            );
          })}

          {/* Column headers */}
          <text x={772} y={118} fontSize="12" fontWeight="700" fill={SERVER.text} textAnchor="middle" letterSpacing="0.06em">
            MCP SERVERS
          </text>
          <text x={1070} y={118} fontSize="12" fontWeight="700" fill="#475569" textAnchor="middle" letterSpacing="0.06em">
            DATA &amp; SERVICES
          </text>

          {/* Client → server → data chains */}
          {ROWS.map((row) => {
            const cy = row.y + BOX_H / 2;
            return (
              <g key={row.server}>
                <line x1={598} y1={cy} x2={676} y2={cy} stroke="#94a3b8" strokeWidth={1.6} markerEnd="url(#mcp-arrow)" markerStart="url(#mcp-arrow)" />
                <rect x={612} y={cy - 24} width={52} height={18} rx={9} fill="#fff" stroke="#cbd5e1" />
                <text x={638} y={cy - 11} fontSize="11.5" fontWeight="600" fill="#475569" textAnchor="middle">
                  {row.transport}
                </text>

                <rect x={680} y={row.y} width={184} height={BOX_H} rx={12} fill={SERVER.soft} stroke={SERVER.stroke} strokeWidth={1.5} />
                <SvgIcon name="server" x={692} y={row.y + 14} size={20} color={SERVER.stroke} />
                <text x={718} y={row.y + 30} fontSize="14.5" fontWeight="700" fill="#0f172a">
                  {row.server}
                </text>
                <text x={692} y={row.y + 55} fontSize="12.5" fill={SERVER.text}>
                  {row.serverWhat}
                </text>

                <line x1={868} y1={cy} x2={952} y2={cy} stroke="#94a3b8" strokeWidth={1.6} markerEnd="url(#mcp-arrow)" markerStart="url(#mcp-arrow)" />

                <rect x={956} y={row.y} width={222} height={BOX_H} rx={12} fill={DATA.soft} stroke={DATA.stroke} strokeWidth={1.5} />
                <SvgIcon name={row.dataIcon} x={968} y={row.y + 14} size={20} color="#475569" />
                <text x={994} y={row.y + 30} fontSize="14.5" fontWeight="700" fill="#0f172a">
                  {row.data}
                </text>
                <text x={968} y={row.y + 55} fontSize="12.5" fill={DATA.text}>
                  {row.dataWhat}
                </text>
              </g>
            );
          })}

          {/* Protocol label */}
          <text x={772} y={662} fontSize="12.5" fill="#64748b" textAnchor="middle">
            Every client ↔ server link speaks MCP
          </text>
          <text x={772} y={680} fontSize="12.5" fill="#64748b" textAnchor="middle">
            (JSON-RPC 2.0 messages)
          </text>
          </g>
        </svg>
      </div>
      <figcaption className="mt-3 text-center text-sm text-slate-500">
        The standard MCP picture, with the agent added in purple: the model at the top, and the agent loop inside the
        host. Each client carries messages to one server.
        <br />
        <a href={SPEC_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-600 hover:text-indigo-500">
          Based on: Model Context Protocol docs, Architecture overview
        </a>
      </figcaption>
    </figure>
  );
}

const ROLES: { name: string; icon: IconName; tone: string; text: string; what: string; example: string }[] = [
  {
    name: "Model",
    icon: "sparkles",
    tone: "border-violet-200 bg-violet-50/60",
    text: "text-violet-700",
    what: "The LLM. It reads the question and the tool list, decides which tool to call, and writes the final answer. It usually runs at the provider and is called over an API. Half of the agent.",
    example: "Claude, reached through the Claude API",
  },
  {
    name: "Agent loop",
    icon: "code",
    tone: "border-violet-200 bg-violet-50/60",
    text: "text-violet-700",
    what: "Code inside the host that talks to the model and runs the tools it asks for, through MCP clients. The other half of the agent. MCP doesn't define it.",
    example: "\"Our server\" in the sequence flow below",
  },
  {
    name: "Host",
    icon: "app",
    tone: "border-indigo-200 bg-indigo-50/60",
    text: "text-indigo-700",
    what: "The AI application the user works in. It creates and manages one MCP client per server, and decides what the model is allowed to see and do.",
    example: "Claude Desktop, Claude Code, VS Code, a custom chat app",
  },
  {
    name: "Client",
    icon: "plug",
    tone: "border-slate-200 bg-white",
    text: "text-slate-700",
    what: "A connector inside the host. It holds one stateful connection to one server, negotiates capabilities, and passes requests and responses. It makes no decisions.",
    example: "The connection object behind each server you add",
  },
  {
    name: "Server",
    icon: "server",
    tone: "border-teal-200 bg-teal-50/60",
    text: "text-teal-700",
    what: "A program that exposes tools, resources, and prompts over MCP. It can run locally next to the host or remotely as a web service.",
    example: "Filesystem, Postgres, GitHub, Snowflake, Slack servers",
  },
];

const AGENT_VS_CLIENT = {
  title: "Agent vs. MCP client",
  headers: ["", "Agent", "MCP client"],
  rows: [
    ["What it is", "The model plus the loop that plans and acts", "A protocol connector, one per server"],
    ["Decides which tool to call?", "Yes", "No. It sends what the host tells it to"],
    ["How many per host", "Usually one (sometimes a few, for multi-agent apps)", "One for every connected server"],
    ["Defined by the MCP spec?", "No", "Yes"],
    ["Talks to", "The user and the host's clients", "Exactly one MCP server"],
  ],
};

const SERVER_PRIMITIVES: { name: string; control: string; what: string }[] = [
  {
    name: "Tools",
    control: "Model-controlled",
    what: "Functions the model can call to take action or fetch data, such as run_query or create_issue.",
  },
  {
    name: "Resources",
    control: "Application-controlled",
    what: "Read-only context the host can attach, such as file contents, table schemas, or documents.",
  },
  {
    name: "Prompts",
    control: "User-controlled",
    what: "Reusable templates the user picks, often as slash commands, such as /summarize-pr.",
  },
];

const CLIENT_PRIMITIVES: { name: string; what: string }[] = [
  { name: "Sampling", what: "A server asks the host's model to generate text, so the server needs no model of its own." },
  { name: "Elicitation", what: "A server asks the user for more input mid-task, such as a missing parameter or a confirmation." },
  { name: "Roots", what: "The host tells a server which folders or URIs it may work within." },
];

const TRANSPORTS = {
  title: "The two standard transports",
  headers: ["", "stdio", "Streamable HTTP"],
  rows: [
    ["Where the server runs", "On the same machine, launched by the host as a subprocess", "Anywhere: a web service reached over the network"],
    ["How messages travel", "Standard input and output of the process", "HTTP POST, with optional server-sent events for streaming"],
    ["Clients per server", "One", "Many"],
    ["Authentication", "Inherits the local user's environment", "OAuth 2.1 bearer tokens (recommended by the spec)"],
    ["Typical use", "Filesystem, local databases, dev tools", "SaaS integrations such as GitHub, Slack, Snowflake"],
  ],
};

function RoleCard({ role }: { role: (typeof ROLES)[number] }) {
  return (
    <div className={`h-full rounded-xl border p-4 ${role.tone}`}>
      <div className={`flex items-center gap-2 font-semibold ${role.text}`}>
        <Icon name={role.icon} />
        {role.name}
      </div>
      <p className="mt-2 text-sm text-slate-600">{role.what}</p>
      <p className="mt-2 text-xs text-slate-500">
        <span className="font-semibold text-slate-700">e.g. </span>
        {role.example}
      </p>
    </div>
  );
}

export function McpArchitecture() {
  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">Model Context Protocol (MCP)</h2>
      <p className="mt-3 text-slate-600">
        <strong className="font-semibold text-slate-900">MCP</strong> is an open protocol, introduced by Anthropic in
        November 2024, that standardizes how AI applications connect to tools and data. Before MCP, every app needed a
        custom integration for every data source. With MCP, a team builds a server once and any MCP-compatible app can
        use it. It&apos;s often described as <em>USB-C for AI</em>: one plug shape between many apps and many systems.
      </p>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Architecture</h3>
      <p className="mt-3 text-slate-600">
        MCP has three roles: a <strong className="font-semibold text-slate-900">host</strong> application, the{" "}
        <strong className="font-semibold text-slate-900">clients</strong> inside it, and the{" "}
        <strong className="font-semibold text-slate-900">servers</strong> they connect to. The host creates one client
        per server, and each client keeps a dedicated one-to-one connection.
      </p>
      <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50/60 p-4 text-slate-700">
        <p className="font-semibold text-violet-800">So where are the agent and the model?</p>
        <p className="mt-1 text-sm">
          Neither is an MCP role, so the official diagram leaves them out. In the diagram below they&apos;re the two{" "}
          <strong className="font-semibold text-violet-800">purple</strong> boxes:
        </p>
        <ul className="mt-2 space-y-1 text-sm">
          <li className="flex gap-2">
            <span className="text-violet-500">•</span>
            <span>
              <strong className="font-semibold text-slate-900">The model</strong> is Claude, the box at the top. It runs
              at the provider, outside your computer, and decides which tool to use.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-violet-500">•</span>
            <span>
              <strong className="font-semibold text-slate-900">The agent loop</strong> is the box inside the host. It
              sends the question and tool list to the model, runs the tool the model picks through an MCP client, and
              passes the result back.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-violet-500">•</span>
            <span>
              <strong className="font-semibold text-slate-900">The agent</strong> is the two together: the model plus
              the loop. The clients are not the agent; they only carry messages to servers.
            </span>
          </li>
        </ul>
      </div>
      <McpArchitectureDiagram />

      <h3 className="mt-8 text-lg font-semibold text-slate-900">The five pieces, side by side</h3>
      <p className="mt-3 text-slate-600">
        Here are all five pieces side by side. The agent is the{" "}
        <strong className="font-semibold text-slate-900">model plus the agent loop</strong>, and it is{" "}
        <strong className="font-semibold text-slate-900">not the same thing as the client</strong>. The agent decides{" "}
        <em>what</em> to do. A client is plumbing: it carries the agent&apos;s tool calls to one server and brings the
        results back.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {ROLES.map((role, index) => (
          <div key={role.name} className={index === ROLES.length - 1 ? "sm:col-span-2" : undefined}>
            <RoleCard role={role} />
          </div>
        ))}
      </div>
      <ComparisonTable {...AGENT_VS_CLIENT} embedded />
      <p className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-sm text-slate-700">
        <strong className="font-semibold text-slate-900">In short:</strong> model = the brain, agent = the brain plus the loop that lets it act, host = the app that runs the loop,
        client = one cable from the app to one server, server = the thing at the other end of the cable.
      </p>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">One tool call, end to end</h3>
      <p className="mt-3 text-slate-600">
        Here is the whole round trip for one question. <strong className="font-semibold text-slate-900">Our
        server</strong> is the host running the agent loop, and <strong className="font-semibold text-slate-900">Claude</strong>{" "}
        is the model. Notice that Claude never talks to the MCP server directly: it only asks for a tool, and the host
        makes the call through its MCP client.
      </p>
      <McpSequenceFlow />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">How it maps to the architecture diagram</p>
          <ul className="mt-2 space-y-1">
            <li><strong className="font-semibold text-slate-800">Our server</strong> → the Agent loop inside the MCP Host</li>
            <li><strong className="font-semibold text-slate-800">Claude</strong> → the purple Model box at the top</li>
            <li><strong className="font-semibold text-slate-800">MCP Client</strong> → MCP Client 3</li>
            <li><strong className="font-semibold text-slate-800">MCP Server</strong> → MCP Server C</li>
            <li><strong className="font-semibold text-slate-800">GitHub</strong> → Remote service C</li>
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">What happens before the question</p>
          <p className="mt-2">
            When the host starts, each client opens its connection and sends <code className="text-xs">initialize</code>.
            Client and server agree which features they support. Only after that can the client list or call tools.
          </p>
        </div>
      </div>
      <h3 className="mt-8 text-lg font-semibold text-slate-900">What servers and clients exchange</h3>
      <p className="mt-3 text-slate-600">
        MCP calls these building blocks <strong className="font-semibold text-slate-900">primitives</strong>. Servers
        offer three, and clients can offer three back.
      </p>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-teal-700">Server primitives</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-3">
        {SERVER_PRIMITIVES.map((item) => (
          <div key={item.name} className="rounded-xl border border-teal-200 bg-teal-50/50 p-4">
            <p className="font-semibold text-slate-900">{item.name}</p>
            <p className="text-xs font-semibold text-teal-700">{item.control}</p>
            <p className="mt-2 text-sm text-slate-600">{item.what}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-indigo-700">Client primitives</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-3">
        {CLIENT_PRIMITIVES.map((item) => (
          <div key={item.name} className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
            <p className="font-semibold text-slate-900">{item.name}</p>
            <p className="mt-2 text-sm text-slate-600">{item.what}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Local and remote servers</h3>
      <p className="mt-3 text-slate-600">
        Every message is JSON-RPC 2.0, whichever transport carries it. The transport only decides how the bytes
        travel, which is why the same server code can usually run locally or remotely.
      </p>
      <ComparisonTable {...TRANSPORTS} embedded />

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Security</h3>
      <ul className="mt-3 space-y-2 text-slate-600">
        <li className="flex gap-2">
          <span className="text-indigo-500">•</span>
          <span>
            <strong className="font-semibold text-slate-900">Least privilege</strong>: give each server only the
            access it needs, such as a read-only database role or a single folder.
          </span>
        </li>
        <li className="flex gap-2">
          <span className="text-indigo-500">•</span>
          <span>
            <strong className="font-semibold text-slate-900">Human in the loop</strong>: hosts should ask the user
            before running tools that change data or send things outside the organization.
          </span>
        </li>
        <li className="flex gap-2">
          <span className="text-indigo-500">•</span>
          <span>
            <strong className="font-semibold text-slate-900">Trusted servers only</strong>: tool descriptions and
            results go straight into the model&apos;s context, so a malicious server can try to steer the agent
            (prompt injection).
          </span>
        </li>
      </ul>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">MCP across the cloud platforms</h3>
      <p className="mt-3 text-slate-600">
        MCP has become the common way to connect agents to tools. Claude, the OpenAI Agents SDK, Azure AI Foundry,
        Google&apos;s Agent Development Kit, and AWS Bedrock AgentCore can all use MCP servers. Data platforms such as
        Databricks and Snowflake also publish MCP servers, so agents can query governed data without a custom
        integration.
      </p>
      <a
        href={SPEC_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center text-sm font-semibold text-indigo-600 hover:text-indigo-500"
      >
        Read the MCP architecture docs →
      </a>
    </div>
  );
}
