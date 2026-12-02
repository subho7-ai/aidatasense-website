// Sequence diagram: one MCP tool call, from the user's question to the final answer.

const LANES = [
  { key: "user", x: 90, title: "User", sub: "asks the question" },
  { key: "host", x: 300, title: "Our server", sub: "host app + agent loop" },
  { key: "client", x: 510, title: "MCP Client", sub: "inside the host" },
  { key: "server", x: 700, title: "MCP Server", sub: "GitHub MCP server" },
  { key: "claude", x: 900, title: "Claude", sub: "the model (LLM)" },
  { key: "github", x: 1100, title: "GitHub", sub: "remote service" },
] as const;

type Lane = (typeof LANES)[number]["key"];
type Tone = "plain" | "mcp" | "model";

const X = Object.fromEntries(LANES.map((lane) => [lane.key, lane.x])) as Record<Lane, number>;

const TONES: Record<Tone, { line: string; fill: string; stroke: string; text: string }> = {
  plain: { line: "#94a3b8", fill: "none", stroke: "none", text: "#475569" },
  mcp: { line: "#0d9488", fill: "#ccfbf1", stroke: "#5eead4", text: "#115e59" },
  model: { line: "#7c3aed", fill: "#ede9fe", stroke: "#c4b5fd", text: "#5b21b6" },
};

type Message = { from: Lane; to: Lane; y: number; label: string; tone: Tone; note?: string };

const PHASES: { label: string; top: number; messages: Message[] }[] = [
  {
    label: "1 · Discover tools",
    top: 92,
    messages: [
      { from: "user", to: "host", y: 130, label: "What repositories do I have?", tone: "plain" },
      { from: "host", to: "client", y: 180, label: "I need the tool list", tone: "plain" },
      { from: "client", to: "server", y: 180, label: "tools/list", tone: "mcp", note: "ListToolsRequest" },
      { from: "server", to: "client", y: 236, label: "tool list", tone: "mcp", note: "ListToolsResult" },
      { from: "client", to: "host", y: 236, label: "Here are the tools", tone: "plain" },
    ],
  },
  {
    label: "2 · Model decides",
    top: 268,
    messages: [
      { from: "host", to: "claude", y: 310, label: "Query + tools", tone: "model" },
      { from: "claude", to: "host", y: 362, label: "tool_use: list_repos", tone: "model" },
    ],
  },
  {
    label: "3 · Run the tool",
    top: 394,
    messages: [
      { from: "host", to: "client", y: 436, label: "Run this tool with these args", tone: "plain" },
      { from: "client", to: "server", y: 436, label: "tools/call", tone: "mcp", note: "CallToolRequest" },
      { from: "server", to: "github", y: 436, label: "Request to the GitHub API", tone: "plain" },
      { from: "github", to: "server", y: 500, label: "Response", tone: "plain" },
      { from: "server", to: "client", y: 500, label: "result", tone: "mcp", note: "CallToolResult" },
      { from: "client", to: "host", y: 500, label: "Here's the result", tone: "plain" },
    ],
  },
  {
    label: "4 · Answer",
    top: 532,
    messages: [
      { from: "host", to: "claude", y: 574, label: "tool_result", tone: "model" },
      { from: "claude", to: "host", y: 626, label: "Your repositories are…", tone: "model" },
      { from: "host", to: "user", y: 626, label: "Your repositories are…", tone: "plain" },
    ],
  },
];

function Arrow({ message }: { message: Message }) {
  const tone = TONES[message.tone];
  const x1 = X[message.from];
  const x2 = X[message.to];
  const dir = x2 > x1 ? 1 : -1;
  const mid = (x1 + x2) / 2;
  const tagWidth = Math.max(message.label.length * 7.2 + 20, 70);
  return (
    <g>
      <line
        x1={x1 + dir * 4}
        y1={message.y}
        x2={x2 - dir * 6}
        y2={message.y}
        stroke={tone.line}
        strokeWidth={1.6}
        markerEnd={`url(#seq-arrow-${message.tone})`}
      />
      {message.tone === "plain" ? (
        <text x={mid} y={message.y - 9} fontSize="12.5" fontStyle="italic" fill={tone.text} textAnchor="middle">
          {message.label}
        </text>
      ) : (
        <>
          <rect
            x={mid - tagWidth / 2}
            y={message.y - 27}
            width={tagWidth}
            height={21}
            rx={6}
            fill={tone.fill}
            stroke={tone.stroke}
          />
          <text x={mid} y={message.y - 12} fontSize="12" fontWeight="700" fill={tone.text} textAnchor="middle" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {message.label}
          </text>
        </>
      )}
      {message.note && (
        <text x={mid} y={message.y + 16} fontSize="10.5" fill="#64748b" textAnchor="middle">
          {message.note}
        </text>
      )}
    </g>
  );
}

export function McpSequenceFlow() {
  return (
    <figure className="mt-6 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 1200 680"
          className="h-auto w-full min-w-[860px]"
          role="img"
          aria-label="Sequence of one MCP tool call. The user asks our server which repositories they have. Our server asks its MCP client for the tool list; the client sends ListToolsRequest to the MCP server and gets ListToolsResult back. Our server sends the query plus tools to Claude, which replies with a tool use. Our server asks the client to run the tool; the client sends CallToolRequest, the MCP server calls the GitHub API, and the result comes back as CallToolResult. Our server sends the tool result to Claude, Claude writes the answer, and our server returns it to the user."
          fontFamily="Inter, system-ui, sans-serif"
        >
          <defs>
            {(Object.keys(TONES) as Tone[]).map((tone) => (
              <marker
                key={tone}
                id={`seq-arrow-${tone}`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto"
              >
                <path d="M0 0L10 5L0 10z" fill={TONES[tone].line} />
              </marker>
            ))}
          </defs>

          {/* Everything inside the host: our server and its MCP client */}
          <rect x={202} y={8} width={406} height={664} rx={14} fill="#eef2ff" fillOpacity={0.55} stroke="#c7d2fe" strokeDasharray="5 4" />
          <text x={405} y={666} fontSize="11" fontWeight="700" fill="#4f46e5" textAnchor="middle" letterSpacing="0.06em">
            INSIDE THE MCP HOST
          </text>

          {/* Lifelines */}
          {LANES.map((lane) => (
            <g key={lane.key}>
              <line x1={lane.x} y1={76} x2={lane.x} y2={648} stroke="#cbd5e1" strokeWidth={1.3} strokeDasharray="5 5" />
              <rect x={lane.x - 85} y={18} width={170} height={56} rx={10} fill="#fff" stroke="#cbd5e1" strokeWidth={1.4} />
              <text x={lane.x} y={42} fontSize="16" fontWeight="700" fill="#0f172a" textAnchor="middle">
                {lane.title}
              </text>
              <text x={lane.x} y={61} fontSize="11.5" fill="#64748b" textAnchor="middle">
                {lane.sub}
              </text>
            </g>
          ))}

          {/* Phases */}
          {PHASES.map((phase, index) => (
            <g key={phase.label}>
              {index > 0 && (
                <line x1={20} y1={phase.top} x2={1180} y2={phase.top} stroke="#e2e8f0" strokeWidth={1} />
              )}
              <text x={1180} y={phase.top + 18} fontSize="11" fontWeight="700" fill="#94a3b8" textAnchor="end" letterSpacing="0.06em">
                {phase.label.toUpperCase()}
              </text>
              {phase.messages.map((message) => (
                <Arrow key={`${message.from}-${message.to}-${message.y}`} message={message} />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-teal-300 bg-teal-100" />
          MCP messages (client ↔ server)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-violet-300 bg-violet-100" />
          Model API messages (host ↔ Claude)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 bg-slate-400" />
          Ordinary calls
        </span>
      </figcaption>
    </figure>
  );
}
