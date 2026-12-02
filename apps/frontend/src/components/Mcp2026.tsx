import { Icon, type IconName } from "./diagramIcons";

type Status = "Public beta" | "Generally available" | "Coming soon";

const STATUS_TONE: Record<Status, string> = {
  "Public beta": "bg-amber-100 text-amber-800",
  "Generally available": "bg-emerald-100 text-emerald-800",
  "Coming soon": "bg-slate-100 text-slate-600",
};

const CAPABILITIES: { name: string; icon: IconName; status?: Status; what: string }[] = [
  {
    name: "Skills",
    icon: "sparkles",
    status: "Public beta",
    what: "MCP servers can give agents domain expertise, instructions, and workflow guidance, loaded only when a task needs it.",
  },
  {
    name: "Tasks",
    icon: "play",
    status: "Generally available",
    what: "Servers can run long-running work, including independent agent workflows, and report back when it's done.",
  },
  {
    name: "Elicitation",
    icon: "user",
    status: "Generally available",
    what: "Servers can pause mid-execution to ask the user for more information or for approval, then carry on.",
  },
  {
    name: "File uploads",
    icon: "export",
    status: "Coming soon",
    what: "Documents can move between applications through MCP, across application boundaries.",
  },
  {
    name: "Enterprise authorization",
    icon: "shieldCheck",
    what: "Central management of which MCP servers people and agents can connect to, and with what access.",
  },
];

// How MCP's scope widens: from connecting to APIs, to three new jobs.
const SCOPE = [
  {
    title: "API connectivity",
    sub: "Where MCP started",
    tone: "border-slate-200 bg-slate-50",
    text: "text-slate-700",
    items: ["Tools", "Resources", "Prompts"],
  },
  {
    title: "Knowledge distribution",
    sub: "What an agent knows",
    tone: "border-violet-200 bg-violet-50/60",
    text: "text-violet-700",
    items: ["Skills"],
  },
  {
    title: "Delegated execution",
    sub: "What an agent can hand off",
    tone: "border-teal-200 bg-teal-50/60",
    text: "text-teal-700",
    items: ["Tasks", "File uploads"],
  },
  {
    title: "Agent orchestration",
    sub: "How agents are steered and controlled",
    tone: "border-indigo-200 bg-indigo-50/60",
    text: "text-indigo-700",
    items: ["Elicitation", "Enterprise authorization"],
  },
];

const IMPLICATIONS: [string, string][] = [
  ["Agent identity and delegated authorization", "Know which agent is acting, and on whose behalf."],
  ["Skill provenance, integrity, and versioning", "Know where a skill came from, that it hasn't been altered, and which version is live."],
  ["Execution lifecycle and observability", "Track long-running tasks from start to finish, and be able to stop them."],
  ["Data protection and cross-platform accountability", "Files and data now cross application boundaries; someone must own what happens to them."],
  ["Capability-level risk assessment and approval", "Assess skills, tasks, and file uploads one by one, not MCP as a whole."],
];

export function Mcp2026() {
  return (
    <div className="border-t border-slate-200 py-8">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-semibold text-slate-900">MCP in 2026</h2>
        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
          Announced 24 Nov 2026
        </span>
      </div>
      <p className="mt-3 text-slate-600">
        Anthropic&apos;s November 24 announcement takes MCP beyond connecting agents to APIs. Servers can now share
        knowledge with agents, run work on their behalf, and stop to ask a person for input. MCP is turning into a
        protocol for <strong className="font-semibold text-slate-900">agent orchestration</strong>,{" "}
        <strong className="font-semibold text-slate-900">knowledge distribution</strong>, and{" "}
        <strong className="font-semibold text-slate-900">delegated execution</strong>.
      </p>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">What&apos;s new</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {CAPABILITIES.map((capability, index) => (
          <div
            key={capability.name}
            className={`rounded-xl border border-slate-200 bg-white p-4 ${
              index === CAPABILITIES.length - 1 ? "sm:col-span-2" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-semibold text-slate-900">
                <Icon name={capability.icon} className="h-5 w-5 text-indigo-500" />
                {capability.name}
              </span>
              {capability.status && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_TONE[capability.status]}`}>
                  {capability.status}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-slate-600">{capability.what}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">How MCP&apos;s scope is widening</h3>
      <figure className="mt-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_3fr]">
          <div className={`rounded-xl border p-4 ${SCOPE[0].tone}`}>
            <p className={`text-sm font-semibold ${SCOPE[0].text}`}>{SCOPE[0].title}</p>
            <p className="text-xs text-slate-500">{SCOPE[0].sub}</p>
            <ul className="mt-3 space-y-1.5">
              {SCOPE[0].items.map((item) => (
                <li key={item} className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center justify-center text-2xl text-slate-400" aria-hidden>
            <span className="hidden md:inline">→</span>
            <span className="md:hidden">↓</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {SCOPE.slice(1).map((group) => (
              <div key={group.title} className={`rounded-xl border p-4 ${group.tone}`}>
                <p className={`text-sm font-semibold ${group.text}`}>{group.title}</p>
                <p className="text-xs text-slate-500">{group.sub}</p>
                <ul className="mt-3 space-y-1.5">
                  {group.items.map((item) => (
                    <li key={item} className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <figcaption className="mt-4 text-center text-sm text-slate-500">
          MCP began as a way to connect agents to tools and data. The 2026 capabilities add three new jobs.
        </figcaption>
      </figure>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">What it means for enterprise architecture</h3>
      <p className="mt-3 text-slate-600">
        Governing MCP is no longer just API management. Each new capability brings its own requirements:
      </p>
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {IMPLICATIONS.map(([title, detail]) => (
          <div key={title} className="flex gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0">
            <Icon name="shieldCheck" className="mt-0.5 h-5 w-5 shrink-0 text-indigo-500" />
            <div>
              <p className="font-semibold text-slate-900">{title}</p>
              <p className="text-sm text-slate-600">{detail}</p>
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
              Treat MCP as an <strong className="font-semibold">evolving agentic integration protocol</strong>, not
              only an API connectivity standard.
            </span>
          </li>
          <li className="flex gap-2">
            <span>•</span>
            <span>
              An existing approval for MCP connectivity should{" "}
              <strong className="font-semibold">not automatically cover the new capabilities</strong>. Put skills,
              tasks, and file uploads through their own architecture, security, and risk review first.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
