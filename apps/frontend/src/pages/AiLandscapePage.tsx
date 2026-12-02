import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArchitectureBulletList } from "../components/ArchitectureBulletList";
import { AgentModels } from "../components/AgentModels";
import { AgentGovernance } from "../components/AgentGovernance";
import { AgentRuntimeTooling } from "../components/AgentRuntimeTooling";
import { AiVendorMap } from "../components/AiVendorMap";
import { ArticleList } from "../components/ArticleList";
import { Icon, type IconName } from "../components/diagramIcons";
import { Mcp2026 } from "../components/Mcp2026";
import { RagSection } from "../components/RagSection";
import { ModelGovernance } from "../components/ModelGovernance";
import { AgentSecurity } from "../components/AgentSecurity";
import { AiGateways } from "../components/AiGateways";
import { McpStateless } from "../components/McpStateless";
import { McpArchitecture } from "../components/McpArchitecture";
import { NetworkPatternBackground } from "../components/NetworkPatternBackground";
import { PlatformSideNav } from "../components/PlatformSideNav";
import { SectionBlock } from "../components/SectionBlock";
import { aiLandscapeContent } from "../content";

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "agentic-concepts", label: "Agentic concepts" },
  { id: "models", label: "Models" },
  { id: "model-governance", label: "Model governance" },
  { id: "rag", label: "RAG + CAG" },
  { id: "mcp", label: "MCP" },
  { id: "mcp-2026", label: "MCP 2026" },
  { id: "mcp-stateless", label: "MCP stateless" },
  { id: "ai-gateways", label: "AI gateways" },
  { id: "agent-governance", label: "Agent governance" },
  { id: "agent-runtime", label: "Agent runtime & tooling" },
  { id: "security", label: "Security" },
  { id: "platforms", label: "Platforms" },
  { id: "vendor-map", label: "Vendor map" },
  { id: "latest", label: "Latest news" },
];

const TOPICS: { id: string; title: string; icon: IconName; blurb: string; status?: string }[] = [
  {
    id: "agentic-concepts",
    title: "Agentic concepts",
    icon: "sparkles",
    blurb: "What makes a system an agent: planning, tool use, memory, and the plan–act–observe loop.",
  },
  {
    id: "rag",
    title: "RAG + CAG",
    icon: "database",
    blurb: "Retrieval- and cache-augmented generation: grounding answers in your own data, with vector databases, semantic search and caching.",
    status: "New",
  },
  {
    id: "mcp",
    title: "MCP",
    icon: "plug",
    blurb: "Model Context Protocol: the open standard for connecting agents to tools and data.",
    status: "New",
  },
  {
    id: "security",
    title: "Security",
    icon: "shieldCheck",
    blurb: "Threat modeling agents: STRIDE and MAESTRO, trust boundaries around what the agent can reach, and breaking the attack chain.",
    status: "New",
  },
];

const [agenticSection, ...platformSections] = aiLandscapeContent.sections;

function Anchor({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-[180px]">
      {children}
    </div>
  );
}

export function AiLandscapePage() {
  return (
    <div className="relative isolate mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <NetworkPatternBackground />
      </div>
      <div className="grid gap-10 lg:grid-cols-[180px_1fr]">
        <PlatformSideNav items={NAV_ITEMS} />
        <div className="min-w-0 max-w-4xl">
          <Link to="/" className="text-sm font-semibold uppercase tracking-wide text-indigo-600 hover:text-indigo-500">
            {aiLandscapeContent.tagline}
          </Link>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold text-slate-900">
            {aiLandscapeContent.logoUrl && <img src={aiLandscapeContent.logoUrl} alt="" className="h-10 w-auto" />}
            {aiLandscapeContent.name}
          </h1>
          <p className="mt-4 text-lg text-slate-600">{aiLandscapeContent.heroSummary}</p>

          <Anchor id="overview">
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {TOPICS.map((topic) => (
                <a
                  key={topic.id}
                  href={`#${topic.id}`}
                  className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-indigo-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-slate-900 group-hover:text-indigo-600">
                      <Icon name={topic.icon} className="h-5 w-5 text-indigo-500" />
                      {topic.title}
                    </span>
                    {topic.status && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          topic.status === "New" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {topic.status}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{topic.blurb}</p>
                </a>
              ))}
            </div>
          </Anchor>

          <div className="mt-8">
            <Anchor id="agentic-concepts">
              <SectionBlock section={agenticSection} />
            </Anchor>
          </div>

          <Anchor id="models">
            <AgentModels />
          </Anchor>

          <Anchor id="model-governance">
            <ModelGovernance />
          </Anchor>

          <Anchor id="rag">
            <RagSection />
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

          <Anchor id="agent-runtime">
            <AgentRuntimeTooling />
          </Anchor>

          <Anchor id="security">
            <AgentSecurity />
          </Anchor>

          <Anchor id="platforms">
            <div className="border-t border-slate-200 py-8">
              <h2 className="text-2xl font-semibold text-slate-900">Agent platforms</h2>
              <div className="mt-4">
                <ArchitectureBulletList bullets={aiLandscapeContent.architectureBullets} />
              </div>
            </div>
            {platformSections.map((section) => (
              <SectionBlock key={section.heading} section={section} />
            ))}
          </Anchor>

          <Anchor id="vendor-map">
            <AiVendorMap />
          </Anchor>

          <Anchor id="latest">
            <div className="border-t border-slate-200 py-8">
              <h2 className="text-2xl font-semibold text-slate-900">
                Latest across Vertex AI, Azure AI Foundry & AWS Bedrock
              </h2>
              <div className="mt-6">
                <ArticleList articles={aiLandscapeContent.articles} />
              </div>
            </div>
          </Anchor>
        </div>
      </div>
    </div>
  );
}
