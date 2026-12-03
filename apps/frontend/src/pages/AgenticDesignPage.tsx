import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { AgentGovernance } from "../components/AgentGovernance";
import { AgentIdentityAccess } from "../components/AgentIdentityAccess";
import { AgentRuntimeTooling } from "../components/AgentRuntimeTooling";
import { AgentSecurity } from "../components/AgentSecurity";
import { AiGateways } from "../components/AiGateways";
import { DesignAgentTeam, DesignArchitecture, DesignLogic, DesignProduction, DesignUseCases } from "../components/AgenticDesign";
import { Mcp2026 } from "../components/Mcp2026";
import { McpArchitecture } from "../components/McpArchitecture";
import { McpStateless } from "../components/McpStateless";
import { NetworkPatternBackground } from "../components/NetworkPatternBackground";
import { PlatformSideNav } from "../components/PlatformSideNav";
import { SectionBlock } from "../components/SectionBlock";
import { useScrollToHash } from "../components/useScrollToHash";
import { aiLandscapeContent } from "../content";

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "agentic-concepts", label: "Agentic concepts" },
  { id: "use-cases", label: "Choosing use cases" },
  { id: "architecture", label: "Architecture" },
  { id: "agent-team", label: "Agents as a team" },
  { id: "design-logic", label: "Logic & contracts" },
  { id: "mcp", label: "MCP" },
  { id: "mcp-2026", label: "MCP 2026" },
  { id: "mcp-stateless", label: "MCP stateless" },
  { id: "ai-gateways", label: "AI gateways" },
  { id: "agent-governance", label: "Agent governance" },
  { id: "agent-identity", label: "Identity & access" },
  { id: "security", label: "Security" },
  { id: "agent-runtime", label: "Agent runtime & tooling" },
  { id: "production", label: "Anti-patterns & production" },
];

// The page follows the order a team builds in: design it, connect it, govern it, run it, ship it.
const JOURNEY: { stage: string; color: string; items: { id: string; label: string }[] }[] = [
  {
    stage: "Design",
    color: "#4f46e5",
    items: [
      { id: "agentic-concepts", label: "Agentic concepts" },
      { id: "use-cases", label: "Choosing use cases" },
      { id: "architecture", label: "Point-to-point or events" },
      { id: "agent-team", label: "Agents as a team" },
      { id: "design-logic", label: "Logic & contracts" },
    ],
  },
  {
    stage: "Connect",
    color: "#0284c7",
    items: [
      { id: "mcp", label: "MCP" },
      { id: "mcp-2026", label: "MCP 2026" },
      { id: "mcp-stateless", label: "MCP stateless" },
      { id: "ai-gateways", label: "AI gateways" },
    ],
  },
  {
    stage: "Govern",
    color: "#7c3aed",
    items: [
      { id: "agent-governance", label: "Agent governance" },
      { id: "agent-identity", label: "Identity & access" },
      { id: "security", label: "Security" },
    ],
  },
  {
    stage: "Run & ship",
    color: "#0d9488",
    items: [
      { id: "agent-runtime", label: "Runtime & tooling" },
      { id: "production", label: "Anti-patterns & production" },
    ],
  },
];

const [agenticSection] = aiLandscapeContent.sections;

function Anchor({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-[180px]">
      {children}
    </div>
  );
}

export function AgenticDesignPage() {
  useScrollToHash();
  return (
    <div className="relative isolate mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <NetworkPatternBackground />
      </div>
      <div className="grid gap-10 lg:grid-cols-[180px_1fr]">
        <PlatformSideNav items={NAV_ITEMS} />
        <div className="min-w-0 max-w-4xl">
          <Link to="/" className="text-sm font-semibold uppercase tracking-wide text-indigo-600 hover:text-indigo-500">
            Building agents that last
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Agentic Design</h1>
          <p className="mt-4 text-lg text-slate-600">
            How to design, connect, govern and run AI agents in production: the architecture decisions, protocols,
            gateways and controls. For the models and platforms themselves, see{" "}
            <Link to="/ai-landscape" className="font-semibold text-indigo-600 hover:text-indigo-500">
              AI Landscape
            </Link>
            .
          </p>

          <Anchor id="overview">
            <div className="mt-8 grid gap-3 md:grid-cols-4">
              {JOURNEY.map((j, i) => (
                <div key={j.stage} className="relative rounded-2xl border-2 bg-white p-4" style={{ borderColor: j.color }}>
                  <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: j.color }}>
                    {i + 1} · {j.stage}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {j.items.map((it) => (
                      <li key={it.id}>
                        <a href={`#${it.id}`} className="text-sm font-medium text-slate-700 hover:text-indigo-600">
                          {it.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                  {i < JOURNEY.length - 1 && (
                    <span className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-xl font-bold text-slate-300 md:block">›</span>
                  )}
                </div>
              ))}
            </div>
          </Anchor>

          <div className="mt-8">
            <Anchor id="agentic-concepts">
              <SectionBlock section={agenticSection} />
            </Anchor>
          </div>

          <Anchor id="use-cases">
            <DesignUseCases />
          </Anchor>
          <Anchor id="architecture">
            <DesignArchitecture />
          </Anchor>
          <Anchor id="agent-team">
            <DesignAgentTeam />
          </Anchor>
          <Anchor id="design-logic">
            <DesignLogic />
          </Anchor>

          <Anchor id="mcp">
            <McpArchitecture />
          </Anchor>
          <Anchor id="mcp-2026">
            <Mcp2026 />
          </Anchor>
          <Anchor id="mcp-stateless">
            <McpStateless />
          </Anchor>
          <Anchor id="ai-gateways">
            <AiGateways />
          </Anchor>

          <Anchor id="agent-governance">
            <AgentGovernance />
          </Anchor>
          <Anchor id="agent-identity">
            <AgentIdentityAccess />
          </Anchor>
          <Anchor id="security">
            <AgentSecurity />
          </Anchor>

          <Anchor id="agent-runtime">
            <AgentRuntimeTooling />
          </Anchor>
          <Anchor id="production">
            <DesignProduction />
          </Anchor>
        </div>
      </div>
    </div>
  );
}
