import { useState } from "react";
import { McpStatelessAzure } from "./McpStatelessAzure";

// Stateful (session) MCP vs stateless MCP over Streamable HTTP. Two side-by-side panels share
// one "copy 2 fails" switch so the difference in failure behaviour is visible.

const C = {
  app: "#0284c7",
  client: "#0d9488",
  lb: "#475569",
  server: "#0d9488",
  amber: "#d97706",
  red: "#e11d48",
  ink: "#0f172a",
  sub: "#64748b",
};

const COPY_X = [100, 260, 420]; // centres of the three server copies
const LB = { x: 185, y: 290, w: 150, h: 46 };
const COPY_Y = 420;

function Panel({ stateless, failed }: { stateless: boolean; failed: boolean }) {
  // which copy each of three requests lands on
  const routes = stateless ? (failed ? [0, 2, 0] : [0, 1, 2]) : [1, 1, 1];
  const lbX = LB.x + LB.w / 2;
  const lbBottom = LB.y + LB.h;
  const accent = stateless ? C.client : C.amber;

  return (
    <svg viewBox="0 0 520 600" className="w-full" role="img" aria-label={stateless ? "Stateless MCP: any server copy can answer" : "Stateful MCP: a sticky session pins the client to one server copy"}>
      <rect width={520} height={600} rx={18} fill="#0f172a" />
      <text x={260} y={32} textAnchor="middle" fontSize={15} fontWeight={800} letterSpacing={1.5} fill={stateless ? "#5eead4" : "#7dd3fc"}>
        {stateless ? "STATELESS MCP" : "STATEFUL MCP · SESSIONS"}
      </text>

      {/* your app + client */}
      <rect x={120} y={50} width={280} height={100} rx={12} fill="none" stroke={C.app} strokeWidth={2} />
      <text x={260} y={74} textAnchor="middle" fontSize={13} fontWeight={700} fill="#7dd3fc">Your app / agent</text>
      <rect x={160} y={92} width={200} height={40} rx={8} fill="#134e4a" stroke={C.client} strokeWidth={2} />
      <text x={260} y={117} textAnchor="middle" fontSize={13} fontWeight={700} fill="#ccfbf1">MCP client</text>

      {stateless ? (
        // the self-contained request
        <g>
          <rect x={14} y={162} width={222} height={116} rx={10} fill="#042f2e" stroke={C.client} strokeWidth={1.5} />
          <text x={26} y={182} fontSize={11} fontWeight={800} letterSpacing={1.2} fill="#5eead4">ONE POST REQUEST, COMPLETE</text>
          {["POST /mcp", "Authorization: Bearer <token>", "MCP-Protocol-Version: …", "tools/call  { name, arguments }"].map((l, i) => (
            <text key={l} x={26} y={204 + i * 18} fontSize={11} fontFamily="monospace" fill="#ccfbf1">
              {l}
            </text>
          ))}
        </g>
      ) : (
        <g>
          <rect x={408} y={98} width={104} height={30} rx={8} fill="none" stroke={C.amber} strokeWidth={2} />
          <text x={460} y={118} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#fcd34d">Mcp-Session-Id</text>
          <rect x={14} y={170} width={210} height={92} rx={10} fill="#1c1917" stroke={C.amber} strokeWidth={1.5} strokeDasharray="5 4" />
          <text x={26} y={190} fontSize={11} fontWeight={800} letterSpacing={1.2} fill="#fcd34d">FIRST: A HANDSHAKE</text>
          {["initialize → server", "← session ID", "every later request", "must carry the ID"].map((l, i) => (
            <text key={l} x={26} y={210 + i * 15} fontSize={11} fill="#fde68a">
              {l}
            </text>
          ))}
        </g>
      )}

      {/* app → LB */}
      <path d={`M260 150 V${LB.y}`} stroke="#94a3b8" strokeWidth={2} />
      <rect x={LB.x} y={LB.y} width={LB.w} height={LB.h} rx={8} fill="#1e293b" stroke="#e2e8f0" strokeWidth={1.5} />
      <text x={lbX} y={LB.y + 28} textAnchor="middle" fontSize={13} fontWeight={700} fill="#f1f5f9">Load balancer</text>
      <text x={lbX} y={LB.y + 64} textAnchor="middle" fontSize={11} fill={stateless ? "#94a3b8" : "#fcd34d"}>
        {stateless ? "round-robin, no affinity" : "sticky: same copy every time"}
      </text>

      {/* fan-out lines */}
      {COPY_X.map((cx, i) => {
        const pinned = !stateless && i === 1;
        const dead = failed && i === 1;
        const used = routes.includes(i);
        const color = dead && pinned ? C.red : pinned ? C.amber : stateless && used ? C.client : "#475569";
        return (
          <path
            key={cx}
            d={`M${lbX} ${lbBottom} L${cx} ${COPY_Y}`}
            stroke={color}
            strokeWidth={pinned || (stateless && used) ? 2.5 : 1.2}
            strokeDasharray={dead || (!stateless && !pinned) ? "5 5" : undefined}
            opacity={!stateless && !pinned ? 0.5 : 1}
          />
        );
      })}

      {/* request dots */}
      {routes.map((ci, n) => {
        // stateless: spread along each route; stateful: a queue of three heading to copy 2
        const t = stateless ? 0.5 : 0.55;
        const x = lbX + (COPY_X[ci] - lbX) * t + (stateless ? 0 : (n - 1) * 26);
        const y = lbBottom + (COPY_Y - lbBottom) * t;
        const lost = !stateless && failed;
        return (
          <g key={n}>
            <circle cx={x} cy={y} r={10} fill={lost ? C.red : accent} />
            <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#0f172a">
              {n + 1}
            </text>
          </g>
        );
      })}

      {/* pool */}
      <rect x={14} y={COPY_Y - 22} width={492} height={136} rx={12} fill="none" stroke="#cbd5e1" strokeWidth={1.5} />
      <text x={26} y={COPY_Y - 6} fontSize={10.5} fontWeight={700} letterSpacing={1} fill="#94a3b8">MCP SERVER POOL</text>
      {COPY_X.map((cx, i) => {
        const dead = failed && i === 1;
        const pinned = !stateless && i === 1;
        return (
          <g key={`s${cx}`} opacity={dead ? 0.45 : 1}>
            <rect
              x={cx - 66}
              y={COPY_Y}
              width={132}
              height={52}
              rx={8}
              fill="#042f2e"
              stroke={pinned && !dead ? C.amber : C.server}
              strokeWidth={pinned ? 3 : 1.8}
            />
            <text x={cx} y={COPY_Y + 22} textAnchor="middle" fontSize={12} fontWeight={700} fill="#ccfbf1">
              MCP server
            </text>
            <text x={cx} y={COPY_Y + 40} textAnchor="middle" fontSize={10.5} fill={pinned ? "#fcd34d" : "#94a3b8"}>
              {pinned ? "session in memory" : stateless ? "remembers nothing" : "idle for you"}
            </text>
            <text x={cx} y={COPY_Y + 68} textAnchor="middle" fontSize={10.5} fill="#94a3b8">
              copy {i + 1}
            </text>
            {dead && (
              <g>
                <path d={`M${cx - 16} ${COPY_Y + 10} L${cx + 16} ${COPY_Y + 42} M${cx + 16} ${COPY_Y + 10} L${cx - 16} ${COPY_Y + 42}`} stroke={C.red} strokeWidth={4} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
      {/* tool backend */}
      <rect x={180} y={COPY_Y + 82} width={160} height={24} rx={12} fill="#1e293b" stroke="#64748b" />
      <text x={260} y={COPY_Y + 98} textAnchor="middle" fontSize={11} fill="#cbd5e1">Tool backend (e.g. Slack API)</text>
      {stateless && (
        <g>
          <rect x={366} y={COPY_Y + 82} width={130} height={24} rx={12} fill="#1e293b" stroke={C.client} strokeDasharray="4 3" />
          <text x={431} y={COPY_Y + 98} textAnchor="middle" fontSize={11} fill="#5eead4">Shared store (optional)</text>
        </g>
      )}

      {/* outcome */}
      <rect x={14} y={560} width={492} height={30} rx={8} fill={failed ? (stateless ? "#052e16" : "#450a0a") : "#1e293b"} />
      <text x={260} y={580} textAnchor="middle" fontSize={12} fontWeight={700} fill={failed ? (stateless ? "#86efac" : "#fca5a5") : "#e2e8f0"}>
        {failed
          ? stateless
            ? "Nothing lost: the next request goes to a healthy copy"
            : "Session lost: start again with a new handshake"
          : stateless
            ? "Any copy can answer any request"
            : "All requests must reach copy 2"}
      </text>
    </svg>
  );
}

const COMPARE: [string, string, string][] = [
  ["Getting started", "An initialize handshake; the server returns a session ID that every later request must carry", "No session. Each request carries the protocol version, the token and everything else it needs"],
  ["Routing", "Sticky sessions (affinity) on the load balancer or gateway", "Any copy; plain round-robin"],
  ["Scaling", "Scale out carefully: removing a copy breaks its sessions", "Add or remove copies freely, including scaling to zero"],
  ["Failure", "A crashed copy takes its sessions with it", "The client retries and another copy answers"],
  ["Hosting", "Long-running VMs or containers", "Serverless (Azure Functions, AWS Lambda, Cloud Run) or containers"],
  ["Server to client", "An open event stream tied to the session", "Returned in the response; long work runs as a Task whose state sits in a shared store"],
  ["Where state lives", "In the memory of one server copy", "With the client, in the request, or in an external store (Redis, a database)"],
  ["Gateway and auth", "Affinity configured on API Management; trust built at session start", "Every request validated on its own, which matches the per-call checks in Agent governance"],
];

const STILL_STATE = [
  { t: "Long-running work", d: "Start a Task, store its ID and progress in Redis or a database, and let any copy report on it." },
  { t: "Conversation context", d: "The agent already holds the conversation. Send the server only what this call needs." },
  { t: "Per-user caches", d: "Keep them in a shared cache keyed by user, not in a server's memory." },
  { t: "Change notifications", d: "Use events or webhooks rather than a long-lived stream to one copy." },
];

const SDK = [
  { lang: "Python (mcp)", code: 'mcp = FastMCP("orders", stateless_http=True)\nmcp.run(transport="streamable-http")' },
  { lang: "TypeScript (@modelcontextprotocol/sdk)", code: "new StreamableHTTPServerTransport({\n  sessionIdGenerator: undefined, // no session = stateless\n});" },
  { lang: "C# (ModelContextProtocol.AspNetCore)", code: "builder.Services.AddMcpServer()\n  .WithHttpTransport(o => o.Stateless = true)\n  .WithToolsFromAssembly();" },
];

export function McpStateless() {
  const [failed, setFailed] = useState(false);
  return (
    <div className="border-t border-slate-200 py-8">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-semibold text-slate-900">MCP stateless</h2>
        <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800">Remote servers over Streamable HTTP</span>
      </div>
      <p className="mt-3 text-slate-600">
        Traditional remote MCP is <strong className="font-semibold text-slate-900">stateful</strong>: the client and one
        server copy hold a session, so the load balancer must keep sending that client to the same copy. Stateless MCP
        drops the session. Every request is one complete HTTP POST, the server remembers nothing between requests, and
        any copy can answer. That makes MCP servers scale and fail like ordinary web APIs. Local servers that run over
        stdio are not affected.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            Three requests from one client. The numbered dots show which copy answers each one.
          </p>
          <button
            onClick={() => setFailed((f) => !f)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${failed ? "border-rose-600 bg-rose-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-rose-400"}`}
            aria-pressed={failed}
          >
            {failed ? "✗ Copy 2 has failed (click to restore)" : "Simulate: copy 2 fails"}
          </button>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Panel stateless={false} failed={failed} />
          <Panel stateless failed={failed} />
        </div>
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Side by side</h3>
      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid grid-cols-[8rem_1fr_1fr] bg-slate-50 text-[11px] font-bold uppercase tracking-widest sm:grid-cols-[10rem_1fr_1fr]">
          <span className="px-3 py-2 text-slate-500" />
          <span className="px-3 py-2 text-amber-700">Stateful (traditional)</span>
          <span className="px-3 py-2 text-teal-700">Stateless</span>
        </div>
        {COMPARE.map(([k, a, b]) => (
          <div key={k} className="grid grid-cols-[8rem_1fr_1fr] border-t border-slate-100 text-sm sm:grid-cols-[10rem_1fr_1fr]">
            <span className="px-3 py-2.5 font-semibold text-slate-800">{k}</span>
            <span className="px-3 py-2.5 text-slate-700">{a}</span>
            <span className="bg-teal-50/40 px-3 py-2.5 text-slate-700">{b}</span>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">On Azure: each piece mapped to a service</h3>
      <p className="mt-3 text-slate-600">
        The same picture built on Azure. API Management plays the load balancer, Container Apps runs the MCP server
        copies, and Redis or Cosmos DB holds any state that must outlive a request.
      </p>
      <McpStatelessAzure />

      <h3 className="mt-8 text-lg font-semibold text-slate-900">When you still need state, move it out of the server</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STILL_STATE.map((s) => (
          <div key={s.t} className="rounded-xl border border-teal-200 bg-white p-4">
            <p className="font-semibold text-slate-900">{s.t}</p>
            <p className="mt-1 text-sm text-slate-600">{s.d}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Turning it on</h3>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        {SDK.map((s) => (
          <div key={s.lang} className="overflow-hidden rounded-xl border border-slate-200">
            <p className="bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">{s.lang}</p>
            <pre className="whitespace-pre-wrap break-words bg-slate-900 p-3 text-xs leading-relaxed text-teal-100">
              <code>{s.code}</code>
            </pre>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Option names differ between SDK versions and the protocol is still moving towards stateless by default. Check
        the spec version your SDK targets.
      </p>
    </div>
  );
}
