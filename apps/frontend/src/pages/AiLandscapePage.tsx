import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArchitectureBulletList } from "../components/ArchitectureBulletList";
import { AgentModels } from "../components/AgentModels";
import { AiVendorMap } from "../components/AiVendorMap";
import { ArticleList } from "../components/ArticleList";
import { Icon, type IconName } from "../components/diagramIcons";
import { RagSection } from "../components/RagSection";
import { TokenomicsFinops } from "../components/TokenomicsFinops";
import { ModelGovernance } from "../components/ModelGovernance";
import { NetworkPatternBackground } from "../components/NetworkPatternBackground";
import { PlatformSideNav } from "../components/PlatformSideNav";
import { SectionBlock } from "../components/SectionBlock";
import { useScrollToHash } from "../components/useScrollToHash";
import { aiLandscapeContent } from "../content";

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "models", label: "Models" },
  { id: "model-governance", label: "Model governance" },
  { id: "rag", label: "RAG + CAG" },
  { id: "platforms", label: "Platforms" },
  { id: "vendor-map", label: "Vendor map" },
  { id: "latest", label: "Latest news" },
  { id: "finops", label: "Tokenomics & FinOps" },
];

// Sections that moved to the Agentic Design page; old links to them are forwarded there.
const MOVED = new Set([
  "agentic-concepts",
  "mcp",
  "mcp-2026",
  "mcp-stateless",
  "ai-gateways",
  "agent-governance",
  "agent-runtime",
  "security",
]);

const TOPICS: { id: string; title: string; icon: IconName; blurb: string; status?: string }[] = [
  {
    id: "models",
    title: "Models",
    icon: "sparkles",
    blurb: "LLMs, SLMs, vision, reasoning and mixture-of-experts models, plus the research types to watch and how a transformer works.",
  },
  {
    id: "model-governance",
    title: "Model governance",
    icon: "shieldCheck",
    blurb: "Content safety, PII and PCI controls, jailbreaks, hallucination, model identity and the SDKs on each cloud.",
  },
  {
    id: "rag",
    title: "RAG + CAG",
    icon: "database",
    blurb: "Grounding answers in your own data: vector databases, semantic search, caching and making retrieval fast.",
  },
  {
    id: "finops",
    title: "Tokenomics & FinOps",
    icon: "chart",
    blurb: "How tokens are billed, Foundry deployment types, Fireworks pay-per-token and charging business units for a shared model.",
  },
];

const [, ...platformSections] = aiLandscapeContent.sections;

function Anchor({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-[180px]">
      {children}
    </div>
  );
}

export function AiLandscapePage() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const movedTarget = hash && MOVED.has(hash.slice(1)) ? `/agentic-design${hash}` : null;

  useEffect(() => {
    if (movedTarget) navigate(movedTarget, { replace: true });
  }, [movedTarget, navigate]);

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
            {aiLandscapeContent.tagline}
          </Link>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold text-slate-900">
            {aiLandscapeContent.logoUrl && <img src={aiLandscapeContent.logoUrl} alt="" className="h-10 w-auto" />}
            {aiLandscapeContent.name}
          </h1>
          <p className="mt-4 text-lg text-slate-600">{aiLandscapeContent.heroSummary}</p>

          <Anchor id="overview">
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TOPICS.map((topic) => (
                <a
                  key={topic.id}
                  href={`#${topic.id}`}
                  className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-indigo-300"
                >
                  <span className="flex items-center gap-2 font-semibold text-slate-900 group-hover:text-indigo-600">
                    <Icon name={topic.icon} className="h-5 w-5 text-indigo-500" />
                    {topic.title}
                  </span>
                  <p className="mt-2 text-sm text-slate-600">{topic.blurb}</p>
                </a>
              ))}
            </div>
            <Link
              to="/agentic-design"
              className="mt-3 flex items-center justify-between gap-3 rounded-xl border-2 border-indigo-200 bg-indigo-50 p-4 transition hover:border-indigo-400"
            >
              <span>
                <span className="flex items-center gap-2 font-semibold text-indigo-900">
                  <Icon name="plug" className="h-5 w-5 text-indigo-500" />
                  Building agents?
                </span>
                <span className="mt-1 block text-sm text-indigo-800">
                  Design principles, MCP, AI gateways, agent governance, security and runtime now live on the
                  Agentic Design page.
                </span>
              </span>
              <span className="shrink-0 font-semibold text-indigo-700">Agentic Design →</span>
            </Link>
          </Anchor>

          <Anchor id="models">
            <AgentModels />
          </Anchor>

          <Anchor id="model-governance">
            <ModelGovernance />
          </Anchor>

          <Anchor id="rag">
            <RagSection />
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

          <Anchor id="finops">
            <TokenomicsFinops />
          </Anchor>
        </div>
      </div>
    </div>
  );
}
