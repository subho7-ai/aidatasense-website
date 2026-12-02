import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import anthropicLogo from "../assets/ai-anthropic.svg";
import bedrockLogo from "../assets/ai-aws-bedrock.svg";
import foundryLogo from "../assets/ai-azure-foundry.svg";
import { Icon, type IconName } from "./diagramIcons";

// Agent runtime and tooling: the Agent governance design implemented as a hub-and-spoke landing zone.
// Everything cloud-specific lives in a CloudBlueprint, so AWS or Google Cloud can be added as another config.

const SI = (slug: string) => `https://cdn.simpleicons.org/${slug}`;
const pypi = (name: string) => ({ name, url: `https://pypi.org/project/${name}/` });
const nuget = (name: string) => ({ name, url: `https://www.nuget.org/packages/${name}` });
const learn = (path: string) => `https://learn.microsoft.com/${path}`;
const apim = (slug: string) => learn(`azure/api-management/${slug}`);

type Pkg = { name: string; url: string };
type Kind = "loop" | "model" | "mcp" | "identity" | "hosting" | "observe";
type Logo = { src?: string; icon?: IconName; ms?: boolean; alt: string };

type AgentSpec = {
  title: string;
  stack: string;
  stackLogo: Logo;
  runtime: string;
  runtimeLogo: Logo;
  scope: string;
  language: string;
  languageLogo: Logo;
  color: string;
  tint: string;
  packages: Record<Kind, { pkgs: Pkg[]; note?: string }>;
};

type Channel = { title: string; direction: string; color: string; points: string[]; policies: Pkg[] };
type Block = { title: string; logo: Logo; badge?: string; points: string[]; links: Pkg[] };
type SubscriptionSpec = { scope: string; title: string; color: string; tint: string; blocks: Block[] };
type Provider = { name: string; logo: Logo; url: string; via: string };

type CloudBlueprint = {
  cloud: string;
  scopeWord: string;
  zoneLabel: string;
  hub: { scope: string; title: string; points: string[]; links: Pkg[] };
  aiPlatform: SubscriptionSpec;
  data: SubscriptionSpec;
  ingressSub: SubscriptionSpec;
  egressSub: SubscriptionSpec;
  externalProviders: Provider[];
  partnerModels: Provider[];
  tenantServices: { title: string; points: string[]; links: Pkg[] };
  channels: string;
  internal: Channel;
  egress: Channel;
  ingress: Channel;
  agents: [AgentSpec, AgentSpec, AgentSpec];
};

const KIND: Record<Kind, { label: string; icon: IconName; color: string }> = {
  loop: { label: "Agent loop", icon: "code", color: "#7c3aed" },
  model: { label: "Model client", icon: "sparkles", color: "#9333ea" },
  mcp: { label: "MCP client", icon: "plug", color: "#4f46e5" },
  identity: { label: "Identity / OBO", icon: "key", color: "#0284c7" },
  hosting: { label: "Hosting & deploy", icon: "server", color: "#475569" },
  observe: { label: "Observability", icon: "chart", color: "#059669" },
};
const KINDS: Kind[] = ["loop", "model", "mcp", "identity", "hosting", "observe"];

const COLORS = { internal: "#4f46e5", egress: "#7c3aed", ingress: "#e11d48", peering: "#94a3b8" };

const ANTHROPIC: Provider = {
  name: "Anthropic API",
  logo: { src: anthropicLogo, alt: "Anthropic" },
  url: "https://platform.claude.com/docs/en/api/overview",
  via: "Claude models",
};
const BEDROCK: Provider = {
  name: "Amazon Bedrock",
  logo: { src: bedrockLogo, alt: "Amazon Bedrock" },
  url: "https://aws.amazon.com/bedrock/",
  via: "Claude, Llama and more",
};
const FOUNDRY: Provider = {
  name: "Microsoft Foundry",
  logo: { src: foundryLogo, alt: "Microsoft Foundry" },
  url: learn("azure/ai-foundry/"),
  via: "GPT, Claude and more",
};

const AZURE: CloudBlueprint = {
  cloud: "Azure",
  scopeWord: "Subscription",
  zoneLabel: "AZURE LANDING ZONE · ONE ENTRA TENANT",
  hub: {
    scope: "Hub subscription",
    title: "Connectivity hub",
    points: [
      "Hub VNet, peered to every spoke subscription",
      "Spoke-to-spoke traffic routed through the hub",
      "Private DNS zones for every private endpoint",
      "ExpressRoute or VPN to on-premises",
    ],
    links: [
      { name: "hub-spoke", url: learn("azure/architecture/networking/architecture/hub-spoke") },
      { name: "VNet peering", url: learn("azure/virtual-network/virtual-network-peering-overview") },
      { name: "Private DNS", url: learn("azure/dns/private-dns-overview") },
    ],
  },
  aiPlatform: {
    scope: "AI platform subscription",
    title: "APIM + Foundry",
    color: "#4f46e5",
    tint: "#eef2ff",
    blocks: [
      {
        title: "API Management",
        logo: { icon: "shieldCheck", alt: "API Management" },
        badge: "1 2",
        points: ["MCP gateway for our tools", "AI gateway for every model call", "Partner product for ingress"],
        links: [
          { name: "AI gateway", url: apim("genai-gateway-capabilities") },
          { name: "MCP servers", url: apim("mcp-server-overview") },
        ],
      },
      {
        title: "Microsoft Foundry",
        logo: { src: foundryLogo, alt: "Microsoft Foundry" },
        points: ["GPT and Claude deployments", "Private endpoint; APIM is the only caller"],
        links: [
          { name: "Foundry", url: learn("azure/ai-foundry/") },
          { name: "private endpoint", url: learn("azure/private-link/private-endpoint-overview") },
        ],
      },
    ],
  },
  data: {
    scope: "Subscription 4",
    title: "Data",
    color: "#ca8a04",
    tint: "#fefce8",
    blocks: [
      {
        title: "SQL MCP server",
        logo: { src: SI("modelcontextprotocol"), alt: "MCP" },
        badge: "4",
        points: ["Data API builder 2.0", "Allowed entities only; OBO to SQL"],
        links: [{ name: "Data API builder", url: learn("azure/data-api-builder/") }],
      },
      {
        title: "Azure SQL",
        logo: { icon: "database", alt: "Azure SQL" },
        badge: "5",
        points: ["Entra-only auth; groups → DB roles", "Row-level security"],
        links: [
          { name: "Entra auth", url: learn("azure/azure-sql/database/authentication-aad-overview") },
          { name: "RLS", url: learn("sql/relational-databases/security/row-level-security") },
        ],
      },
    ],
  },
  ingressSub: {
    scope: "Ingress subscription",
    title: "Inbound edge",
    color: "#e11d48",
    tint: "#fff1f2",
    blocks: [
      {
        title: "Front Door + WAF",
        logo: { icon: "globe", alt: "Front Door" },
        points: ["The only public entry point", "WAF rules, bot and DDoS protection", "Private Link to APIM"],
        links: [
          { name: "Front Door WAF", url: learn("azure/web-application-firewall/afds/afds-overview") },
          { name: "Private Link origin", url: learn("azure/frontdoor/private-link") },
        ],
      },
    ],
  },
  egressSub: {
    scope: "Egress subscription",
    title: "Outbound edge",
    color: "#7c3aed",
    tint: "#f5f3ff",
    blocks: [
      {
        title: "Azure Firewall + NAT",
        logo: { icon: "shieldCheck", alt: "Azure Firewall" },
        points: ["FQDN allow-list: api.anthropic.com, bedrock-runtime.*", "Static NAT IP the providers can allow-list", "Everything else denied"],
        links: [
          { name: "Azure Firewall", url: learn("azure/firewall/overview") },
          { name: "FQDN filtering", url: learn("azure/firewall/fqdn-filtering-network-rules") },
          { name: "NAT Gateway", url: learn("azure/nat-gateway/nat-overview") },
        ],
      },
    ],
  },
  externalProviders: [ANTHROPIC, BEDROCK],
  partnerModels: [ANTHROPIC, FOUNDRY, BEDROCK],
  tenantServices: {
    title: "Entra ID + Agent 365",
    points: ["Agent identities and OBO tokens", "Registry: activate, consent, block", "Users sign in via Teams, M365 Copilot, web"],
    links: [
      { name: "Entra Agent ID", url: learn("entra/agent-id/what-is-agent-id-platform") },
      { name: "Agent 365", url: learn("microsoft-agent-365/developer/get-started") },
    ],
  },
  channels: "Teams · Microsoft 365 Copilot · web",
  internal: {
    title: "Internal MCP",
    direction: "Our agents → hub → APIM → our MCP tools",
    color: COLORS.internal,
    points: [
      "Agents reach APIM over private endpoints, routed through the hub",
      "Entra token validated; calling agent must be on the allowed list",
      "Per-agent rate limits and an audit record of user + agent",
    ],
    policies: [
      { name: "MCP servers in APIM", url: apim("mcp-server-overview") },
      { name: "validate-azure-ad-token", url: apim("validate-azure-ad-token-policy") },
      { name: "rate-limit-by-key", url: apim("rate-limit-by-key-policy") },
    ],
  },
  egress: {
    title: "Egress · models",
    direction: "APIM → Foundry, or APIM → Egress subscription → Anthropic / Bedrock",
    color: COLORS.egress,
    points: [
      "Agents call APIM, never a provider directly; APIM holds the provider credentials",
      "Foundry is reached privately inside the AI platform subscription",
      "Anthropic and Bedrock calls leave only through the Egress subscription's firewall",
    ],
    policies: [
      { name: "AI gateway", url: apim("genai-gateway-capabilities") },
      { name: "llm-token-limit", url: apim("llm-token-limit-policy") },
      { name: "llm-emit-token-metric", url: apim("llm-emit-token-metric-policy") },
      { name: "llm-semantic-cache-lookup", url: apim("llm-semantic-cache-lookup-policy") },
      { name: "llm-content-safety", url: apim("llm-content-safety-policy") },
      { name: "backend pools", url: apim("backends") },
    ],
  },
  ingress: {
    title: "Ingress · partners (BYOM)",
    direction: "Partner tenant → Ingress subscription → APIM → our MCP tools",
    color: COLORS.ingress,
    points: [
      "The partner brings its own agent and model; we serve only tools and data",
      "Front Door + WAF is the only public door; APIM itself stays private",
      "Tokens accepted only from allow-listed tenants; one APIM product and quota per partner",
    ],
    policies: [
      { name: "validate-jwt", url: apim("validate-jwt-policy") },
      { name: "quota-by-key", url: apim("quota-by-key-policy") },
      { name: "APIM products", url: apim("api-management-howto-add-products") },
    ],
  },
  agents: [
    {
      title: "Agent 1",
      stack: "LangChain stack",
      stackLogo: { src: SI("langchain"), alt: "LangChain" },
      runtime: "Foundry hosted agent",
      runtimeLogo: { src: foundryLogo, alt: "Foundry" },
      scope: "Subscription 1",
      language: "Python",
      languageLogo: { src: SI("python"), alt: "Python" },
      color: "#2563eb",
      tint: "#eff6ff",
      packages: {
        loop: { pkgs: [pypi("langgraph"), pypi("langchain")] },
        model: { pkgs: [pypi("langchain-azure-ai"), pypi("langchain-anthropic"), pypi("langchain-aws")], note: "Endpoint set to the APIM AI gateway" },
        mcp: { pkgs: [pypi("langchain-mcp-adapters"), pypi("mcp")], note: "MultiServerMCPClient" },
        identity: { pkgs: [pypi("azure-identity")], note: "OnBehalfOfCredential; agent identity from Foundry" },
        hosting: {
          pkgs: [
            { name: "langchain-azure-ai hosting", url: learn("azure/foundry/how-to/develop/langchain-hosted-agents") },
            { name: "azd", url: learn("azure/developer/azure-developer-cli/") },
          ],
          note: "azure.ai.agents extension",
        },
        observe: { pkgs: [pypi("azure-monitor-opentelemetry")], note: "plus Foundry tracing" },
      },
    },
    {
      title: "Agent 2",
      stack: "Anthropic stack",
      stackLogo: { src: anthropicLogo, alt: "Anthropic" },
      runtime: "AKS cluster",
      runtimeLogo: { src: SI("kubernetes"), alt: "Kubernetes" },
      scope: "Subscription 2",
      language: "Python",
      languageLogo: { src: SI("python"), alt: "Python" },
      color: "#d97706",
      tint: "#fffbeb",
      packages: {
        loop: { pkgs: [pypi("anthropic"), pypi("claude-agent-sdk")], note: "Tool Runner; Agent SDK optional" },
        model: {
          pkgs: [
            { name: "AnthropicFoundry", url: "https://platform.claude.com/docs/en/build-with-claude/claude-in-microsoft-foundry" },
            { name: "AnthropicBedrockMantle", url: "https://platform.claude.com/docs/en/build-with-claude/claude-on-amazon-bedrock" },
          ],
          note: "Anthropic() for the direct API; endpoint set to APIM",
        },
        mcp: { pkgs: [pypi("mcp")], note: "Streamable HTTP client" },
        identity: {
          pkgs: [
            { name: "Entra Auth SDK sidecar", url: learn("en-gb/entra/agent-id/authentication-with-auth-sdk-sidecar") },
            { name: "workload identity", url: learn("azure/aks/workload-identity-overview") },
          ],
        },
        hosting: { pkgs: [pypi("fastapi"), pypi("uvicorn"), { name: "Helm", url: "https://helm.sh/docs/" }], note: "Image in ACR" },
        observe: { pkgs: [pypi("azure-monitor-opentelemetry")] },
      },
    },
    {
      title: "Agent 3",
      stack: "Microsoft stack",
      stackLogo: { ms: true, alt: "Microsoft" },
      runtime: "Azure App Service",
      runtimeLogo: { icon: "globe", alt: "App Service" },
      scope: "Subscription 3",
      language: ".NET",
      languageLogo: { src: SI("dotnet"), alt: ".NET" },
      color: "#059669",
      tint: "#ecfdf5",
      packages: {
        loop: { pkgs: [nuget("Microsoft.Agents.AI")], note: "Microsoft Agent Framework" },
        model: { pkgs: [nuget("Microsoft.Agents.AI.Foundry"), nuget("Anthropic"), nuget("Anthropic.Bedrock")], note: "Endpoint set to the APIM AI gateway" },
        mcp: { pkgs: [nuget("ModelContextProtocol")], note: "C# MCP SDK" },
        identity: { pkgs: [nuget("Microsoft.Identity.Web"), nuget("Microsoft.Identity.Web.AgentIdentities")] },
        hosting: {
          pkgs: [nuget("Microsoft.Agents.Hosting.AspNetCore"), nuget("Microsoft.Agents.Authentication.Msal")],
          note: "Teams / Microsoft 365 channel",
        },
        observe: { pkgs: [nuget("Azure.Monitor.OpenTelemetry.AspNetCore")] },
      },
    },
  ],
};

const CLOUDS: { name: string; blueprint?: CloudBlueprint }[] = [
  { name: "Azure", blueprint: AZURE },
  { name: "AWS" },
  { name: "Google Cloud" },
];

const PERSONAS = [
  { name: "Developer", role: "Contributor", color: "#2563eb" },
  { name: "Administrator", role: "Full access", color: "#e11d48" },
  { name: "Business user", role: "Reader", color: "#d97706" },
];

const CHECKPOINTS = ["Discovery", "Execute", "Delegated authority", "Agent action boundary", "Resource control"];

function MicrosoftMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 22" className={className} aria-hidden>
      <rect x="0" y="0" width="10" height="10" fill="#f25022" />
      <rect x="12" y="0" width="10" height="10" fill="#7fba00" />
      <rect x="0" y="12" width="10" height="10" fill="#00a4ef" />
      <rect x="12" y="12" width="10" height="10" fill="#ffb900" />
    </svg>
  );
}

function LogoView({ logo, className = "h-7 w-7" }: { logo: Logo; className?: string }) {
  if (logo.ms) return <MicrosoftMark className={className} />;
  if (logo.src) return <img src={logo.src} alt={logo.alt} className={`${className} object-contain`} loading="lazy" />;
  return <Icon name={logo.icon ?? "app"} className={`${className} text-slate-600`} />;
}

function PkgChip({ pkg }: { pkg: Pkg }) {
  return (
    <a
      href={pkg.url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex max-w-full items-center gap-1 break-all rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11.5px] text-slate-800 transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700"
    >
      {pkg.name}
      <span aria-hidden className="text-[10px] text-slate-400">↗</span>
    </a>
  );
}

function Badges({ value }: { value?: string }) {
  if (!value) return null;
  return (
    <span className="flex gap-0.5">
      {value.split(" ").map((n) => (
        <span key={n} className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
          {n}
        </span>
      ))}
    </span>
  );
}

// An arrow "knob" sitting on a card edge, showing which way traffic flows across the gap.
type Side = "top" | "bottom" | "left" | "right";
const SIDE_POS: Record<Side, string> = {
  top: "-top-4 left-1/2 -translate-x-1/2",
  bottom: "-bottom-4 left-1/2 -translate-x-1/2",
  left: "-left-4 top-1/2 -translate-y-1/2",
  right: "-right-4 top-1/2 -translate-y-1/2",
};
function Knob({ side, arrow, color, offset }: { side: Side; arrow: string; color: string; offset?: string }) {
  return (
    <span
      className={`absolute z-20 hidden h-8 w-8 items-center justify-center rounded-full border-2 bg-white text-sm font-bold shadow lg:flex ${SIDE_POS[side]} ${offset ?? ""}`}
      style={{ borderColor: color, color }}
      aria-hidden
    >
      {arrow}
    </span>
  );
}

function ScopeTag({ text, color }: { text: string; color: string }) {
  return (
    <span className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white" style={{ background: color }}>
      {text}
    </span>
  );
}

function SubscriptionCard({ sub, children, stretch = true }: { sub: SubscriptionSpec; children?: ReactNode; stretch?: boolean }) {
  return (
    <div className={`relative z-10 rounded-2xl ${stretch ? "h-full" : "self-start"}`} style={{ borderColor: sub.color }}>
      <div className="h-full rounded-2xl border-2 border-dashed bg-white p-3 shadow-sm" style={{ borderColor: sub.color }}>
      {children}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <ScopeTag text={sub.scope} color={sub.color} />
        <span className="text-xs font-semibold text-slate-500">{sub.title}</span>
      </div>
      <div className="mt-2.5 space-y-2">
        {sub.blocks.map((block) => (
          <div key={block.title} data-block className="rounded-xl border p-2.5" style={{ background: sub.tint, borderColor: `${sub.color}40` }}>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white shadow-sm">
                  <LogoView logo={block.logo} className="h-4.5 w-4.5" />
                </span>
                {block.title}
              </span>
              <Badges value={block.badge} />
            </div>
            <ul className="mt-1.5 space-y-0.5 text-[11.5px] text-slate-600">
              {block.points.map((point) => (
                <li key={point}>• {point}</li>
              ))}
            </ul>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {block.links.map((pkg) => (
                <PkgChip key={pkg.name} pkg={pkg} />
              ))}
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

function AgentPod({ agent, knob }: { agent: AgentSpec; knob: Side }) {
  const arrow = { right: "→", left: "←", top: "↑", bottom: "↓" }[knob];
  return (
    <div className="relative z-10 flex h-full flex-col rounded-2xl border-2 bg-white shadow-sm transition-shadow hover:shadow-lg" style={{ borderColor: agent.color }}>
      <Knob side={knob} arrow={arrow} color={agent.color} />
      <div className="rounded-t-2xl px-4 pb-3 pt-4" style={{ background: agent.tint }}>
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
            <LogoView logo={agent.stackLogo} />
          </span>
          <span className="text-slate-300">+</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
            <LogoView logo={agent.runtimeLogo} />
          </span>
          <span className="ml-auto">
            <ScopeTag text={agent.scope} color={agent.color} />
          </span>
        </div>
        <p className="mt-3 text-base font-bold text-slate-900">
          {agent.title} · {agent.stack}
        </p>
        <p className="flex items-center gap-1.5 text-xs text-slate-600">
          <LogoView logo={agent.languageLogo} className="h-3.5 w-3.5" />
          {agent.language} · runs on {agent.runtime}
        </p>
      </div>
      <div className="flex-1 space-y-2.5 px-4 py-3">
        {KINDS.map((kind) => {
          const entry = agent.packages[kind];
          return (
            <div key={kind}>
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide" style={{ color: KIND[kind].color }}>
                <Icon name={KIND[kind].icon} className="h-3.5 w-3.5" />
                {KIND[kind].label}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1">
                {entry.pkgs.map((pkg) => (
                  <PkgChip key={pkg.name} pkg={pkg} />
                ))}
              </div>
              {entry.note && <p className="mt-0.5 text-[11px] italic text-slate-500">{entry.note}</p>}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-4 py-2.5 text-[11px] font-medium">
        <span className="rounded-full bg-violet-50 px-2 py-0.5 text-violet-700">✦ Models via APIM</span>
        <span className="rounded-full bg-orange-50 px-2 py-0.5 text-orange-700">Registered in Agent 365</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">Peered to hub</span>
      </div>
    </div>
  );
}

// The hub: a mini-map whose spokes mirror the cards around it.
function HubCard({ blueprint }: { blueprint: CloudBlueprint }) {
  const C = { x: 150, y: 120 };
  const spokes: { x: number; y: number; label: string; color: string }[] = [
    { x: 30, y: 22, label: "Ingress", color: COLORS.ingress },
    { x: 150, y: 14, label: "AI platform", color: COLORS.internal },
    { x: 270, y: 22, label: "Egress", color: COLORS.egress },
    { x: 18, y: 120, label: "Sub 1", color: blueprint.agents[0].color },
    { x: 282, y: 120, label: "Sub 2", color: blueprint.agents[1].color },
    { x: 30, y: 218, label: "Data", color: "#ca8a04" },
    { x: 150, y: 226, label: "Sub 3", color: blueprint.agents[2].color },
  ];
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${C.x + 44 * Math.cos(a)},${C.y + 44 * Math.sin(a)}`;
  }).join(" ");
  return (
    <div className="relative z-10 flex h-full flex-col justify-center rounded-2xl border-2 border-slate-700 bg-slate-900 p-4 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <ScopeTag text={blueprint.hub.scope} color="#334155" />
        <span className="text-xs font-semibold text-slate-300">{blueprint.hub.title}</span>
      </div>
      <svg viewBox="0 0 300 240" className="mt-2 h-auto w-full" role="img" aria-label="Hub subscription in the centre, peered to the ingress, AI platform, egress, data and three agent subscriptions.">
        {spokes.map((s) => (
          <line key={s.label} x1={C.x} y1={C.y} x2={s.x} y2={s.y} stroke={s.color} strokeWidth={2} strokeDasharray="5 4" opacity={0.85} />
        ))}
        <polygon points={hex} fill="#1e293b" stroke="#e2e8f0" strokeWidth={2} />
        <text x={C.x} y={C.y - 4} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff" letterSpacing="0.1em">
          HUB
        </text>
        <text x={C.x} y={C.y + 14} textAnchor="middle" fontSize={10} fill="#cbd5e1">
          VNet · DNS · routing
        </text>
        {spokes.map((s) => (
          <g key={`${s.label}-pill`}>
            <rect x={s.x - 32} y={s.y - 10} width={64} height={20} rx={10} fill={s.color} />
            <text x={s.x} y={s.y + 4} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#fff">
              {s.label}
            </text>
          </g>
        ))}
      </svg>
      <ul className="mt-2 space-y-1 text-xs text-slate-300">
        {blueprint.hub.points.map((point) => (
          <li key={point}>• {point}</li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap gap-1">
        {blueprint.hub.links.map((pkg) => (
          <PkgChip key={pkg.name} pkg={pkg} />
        ))}
      </div>
    </div>
  );
}

function ProviderTile({ provider }: { provider: Provider }) {
  return (
    <a
      href={provider.url}
      target="_blank"
      rel="noreferrer"
      data-provider
      className="flex flex-1 flex-col items-center rounded-xl border border-slate-200 bg-white px-2 py-2 text-center shadow-sm transition-transform hover:-translate-y-0.5"
    >
      <LogoView logo={provider.logo} className="h-7 w-7" />
      <span className="mt-1 text-[11px] font-bold leading-tight text-slate-800">{provider.name}</span>
      <span className="text-[10px] leading-tight text-slate-500">{provider.via}</span>
    </a>
  );
}

type EgressGeometry = {
  w: number;
  h: number;
  ax: number;
  ay: number;
  ex: number;
  fcx: number;
  fty: number;
  jy: number;
  tiles: { cx: number; bottom: number }[];
};

// Measures the real card positions so the egress route is drawn exactly, at any width.
function useEgressGeometry() {
  const containerRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<HTMLDivElement>(null);
  const egressRef = useRef<HTMLDivElement>(null);
  const providersRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<EgressGeometry | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const measure = () => {
      const [ai, eg, pv] = [aiRef.current, egressRef.current, providersRef.current];
      const apimBlock = ai?.querySelector("[data-block]");
      const firewallBlock = eg?.querySelector("[data-block]");
      if (!ai || !eg || !pv || !apimBlock || !firewallBlock) return;
      const c = container.getBoundingClientRect();
      const apimRect = apimBlock.getBoundingClientRect();
      const fw = firewallBlock.getBoundingClientRect();
      const egCard = eg.getBoundingClientRect();
      const pvCard = pv.getBoundingClientRect();
      setGeo({
        w: c.width,
        h: c.height,
        ax: apimRect.right - c.left,
        ay: apimRect.top - c.top + apimRect.height / 2,
        ex: fw.left - c.left,
        fcx: fw.left - c.left + fw.width / 2,
        fty: fw.top - c.top,
        jy: (pvCard.bottom + egCard.top) / 2 - c.top,
        tiles: Array.from(pv.querySelectorAll("[data-provider]")).map((tile) => {
          const r = tile.getBoundingClientRect();
          return { cx: r.left - c.left + r.width / 2, bottom: r.bottom - c.top };
        }),
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return { containerRef, aiRef, egressRef, providersRef, geo };
}

// The egress route: APIM block → firewall block → up out of the landing zone → each external provider.
function EgressRoute({ geo }: { geo: EgressGeometry }) {
  const color = COLORS.egress;
  const segments = [
    `M ${geo.ax} ${geo.ay} H ${geo.ex - 6}`,
    `M ${geo.fcx} ${geo.fty} V ${geo.jy}`,
    ...geo.tiles.map((tile) => `M ${geo.fcx} ${geo.jy} H ${tile.cx} V ${tile.bottom + 7}`),
  ];
  const pill = (x: number, y: number, text: string, width: number) => (
    <g>
      <rect x={x - width / 2} y={y - 10} width={width} height={20} rx={10} fill="#fff" stroke={color} strokeWidth={1.5} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={color}>
        {text}
      </text>
    </g>
  );
  return (
    <svg className="pointer-events-none absolute inset-0 z-30 hidden lg:block" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden>
      <defs>
        <marker id="egress-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L10 5L0 10z" fill={color} />
        </marker>
      </defs>
      {segments.map((d) => (
        <path key={`halo-${d}`} d={d} fill="none" stroke={color} strokeOpacity={0.12} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {segments.map((d, i) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={3.5}
          strokeDasharray="0.1 8"
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd={i === 1 ? undefined : "url(#egress-head)"}
        />
      ))}
      {pill((geo.ax + geo.ex) / 2, geo.ay - 20, "model calls", 84)}
      {pill(geo.fcx, geo.jy, "HTTPS · allow-listed FQDNs", 168)}
    </svg>
  );
}

function RuntimeMap({ blueprint }: { blueprint: CloudBlueprint }) {
  const { containerRef, aiRef, egressRef, providersRef, geo } = useEgressGeometry();
  const [a1, a2, a3] = blueprint.agents;
  // Peering spokes from the hub (centre) to the eight cells around it; they only show in the gaps between cards.
  const peering = [
    [0, 0],
    [50, 0],
    [100, 0],
    [0, 50],
    [100, 50],
    [0, 100],
    [50, 100],
  ];
  return (
    <div ref={containerRef} className="relative rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
      {geo && <EgressRoute geo={geo} />}
      {/* Outside the landing zone */}
      <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">Outside the landing zone</p>
      <div className="grid gap-7 lg:grid-cols-3">
        <div className="relative rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50 p-4">
          <Knob side="bottom" arrow="↓" color={COLORS.ingress} />
          <p className="text-[11px] font-bold uppercase tracking-widest text-rose-700">Partner tenant · BYOM</p>
          <p className="font-bold text-slate-900">Partner organisation</p>
          <div className="mt-2 flex items-center gap-1.5 text-[11px]">
            <span className="flex flex-col items-center rounded-xl bg-white px-2 py-1.5 shadow-sm">
              <Icon name="code" className="h-5 w-5 text-rose-600" />
              <span className="font-semibold">Their agent</span>
            </span>
            <span className="text-rose-400">+</span>
            <span className="flex flex-col items-center rounded-xl bg-white px-2 py-1.5 shadow-sm">
              <span className="flex -space-x-1">
                {blueprint.partnerModels.map((provider) => (
                  <span key={provider.name} className="flex h-5 w-5 items-center justify-center rounded-full bg-white ring-1 ring-slate-200">
                    <LogoView logo={provider.logo} className="h-3.5 w-3.5" />
                  </span>
                ))}
              </span>
              <span className="font-semibold">Their model</span>
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600">Calls our MCP tools through the Ingress subscription. We never run their model.</p>
        </div>

        <div className="relative rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
              <MicrosoftMark className="h-5 w-5" />
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-orange-700">Tenant services <Badges value="3" /></p>
              <p className="font-bold text-slate-900">{blueprint.tenantServices.title}</p>
            </div>
          </div>
          <div className="mt-2 flex -space-x-2">
            {PERSONAS.map((p) => (
              <span key={p.name} title={`${p.name} · ${p.role}`} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-white shadow" style={{ background: p.color }}>
                <Icon name="user" className="h-4 w-4" />
              </span>
            ))}
          </div>
          <ul className="mt-2 space-y-0.5 text-xs text-slate-700">
            {blueprint.tenantServices.points.map((point) => (
              <li key={point}>• {point}</li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-1">
            {blueprint.tenantServices.links.map((pkg) => (
              <PkgChip key={pkg.name} pkg={pkg} />
            ))}
          </div>
        </div>

        <div ref={providersRef} className="relative rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-violet-700">External model providers</p>
          <p className="font-bold text-slate-900">Reached only through Egress</p>
          <p className="mt-1 text-xs text-slate-600">APIM holds the keys; the firewall allows only these endpoints.</p>
          <div className="mt-3 flex gap-2">
            {blueprint.externalProviders.map((provider) => (
              <ProviderTile key={provider.name} provider={provider} />
            ))}
          </div>
        </div>
      </div>

      {/* The landing zone */}
      <div className="relative mt-7 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] p-4 [background-size:18px_18px] sm:p-5">
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-700 px-3 py-0.5 text-[11px] font-bold tracking-widest text-white">
          {blueprint.zoneLabel}
        </span>
        <div className="relative">
          <svg className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {peering.map(([x, y]) => (
              <line key={`${x}-${y}`} x1={50} y1={50} x2={x} y2={y} stroke={COLORS.peering} strokeWidth={2} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <div className="relative grid gap-7 lg:grid-cols-3">
            {/* Row 1: the edge and the AI platform */}
            <SubscriptionCard sub={blueprint.ingressSub} stretch={false}>
              <Knob side="right" arrow="→" color={COLORS.ingress} />
            </SubscriptionCard>
            <div ref={aiRef} className="h-full">
              <SubscriptionCard sub={blueprint.aiPlatform} />
            </div>
            <div ref={egressRef} className="self-start">
              <SubscriptionCard sub={blueprint.egressSub} stretch={false} />
            </div>

            {/* Row 2: agents either side of the hub */}
            <AgentPod agent={a1} knob="right" />
            <HubCard blueprint={blueprint} />
            <AgentPod agent={a2} knob="left" />

            {/* Row 3 */}
            <SubscriptionCard sub={blueprint.data} stretch={false} />
            <AgentPod agent={a3} knob="top" />
            <div className="relative z-10 self-start rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Legend</p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                {[
                  { c: COLORS.internal, t: "Internal MCP: agents → APIM → tools" },
                  { c: COLORS.egress, t: "Egress: APIM → Foundry, or → firewall → Anthropic / Bedrock" },
                  { c: COLORS.ingress, t: "Ingress: partner → Front Door → APIM" },
                  { c: COLORS.peering, t: "VNet peering to the hub" },
                ].map((item) => (
                  <li key={item.t} className="flex items-start gap-2">
                    <span className="mt-1.5 h-0.5 w-5 shrink-0 rounded" style={{ background: item.c }} />
                    {item.t}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-indigo-600">Checkpoints</p>
              <ol className="mt-1.5 space-y-1 text-xs text-slate-700">
                {CHECKPOINTS.map((name, i) => (
                  <li key={name} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">{i + 1}</span>
                    {name}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelCards({ blueprint }: { blueprint: CloudBlueprint }) {
  return (
    <div className="mt-4 grid gap-3 lg:grid-cols-3">
      {[blueprint.internal, blueprint.egress, blueprint.ingress].map((channel) => (
        <div key={channel.title} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="h-1.5" style={{ background: channel.color }} />
          <div className="p-4">
            <p className="font-semibold" style={{ color: channel.color }}>
              {channel.title}
            </p>
            <p className="text-xs font-medium text-slate-500">{channel.direction}</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              {channel.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span className="text-slate-400">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-1">
              {channel.policies.map((pkg) => (
                <PkgChip key={pkg.name} pkg={pkg} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PackageTable({ blueprint }: { blueprint: CloudBlueprint }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr>
            <th className="w-36 border-b border-slate-200 px-4 py-3" />
            {blueprint.agents.map((agent) => (
              <th key={agent.title} className="border-b border-slate-200 px-4 py-3" style={{ background: agent.tint }}>
                <span className="flex items-center gap-2 font-semibold text-slate-900">
                  <LogoView logo={agent.stackLogo} className="h-5 w-5" />
                  {agent.title} · {agent.stack.replace(" stack", "")}
                </span>
                <span className="text-xs font-normal text-slate-600">
                  {agent.runtime} · {agent.scope} · {agent.language}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {KINDS.map((kind) => (
            <tr key={kind} className="align-top">
              <th className="border-b border-slate-100 px-4 py-3">
                <span className="flex items-center gap-1.5 font-semibold" style={{ color: KIND[kind].color }}>
                  <Icon name={KIND[kind].icon} className="h-4 w-4" />
                  {KIND[kind].label}
                </span>
              </th>
              {blueprint.agents.map((agent) => (
                <td key={agent.title} className="border-b border-slate-100 px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {agent.packages[kind].pkgs.map((pkg) => (
                      <PkgChip key={pkg.name} pkg={pkg} />
                    ))}
                  </div>
                  {agent.packages[kind].note && <p className="mt-1 text-xs text-slate-500">{agent.packages[kind].note}</p>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SUBSCRIPTIONS: { name: string; holds: string }[] = [
  { name: "Hub", holds: "Hub VNet, peering, routing, private DNS, on-premises connectivity" },
  { name: "AI platform", holds: "API Management (MCP + AI gateway) and Microsoft Foundry model deployments" },
  { name: "Ingress", holds: "Front Door + WAF: the only public entry point, for partner tenants" },
  { name: "Egress", holds: "Azure Firewall + NAT: the only way out, to Anthropic and Bedrock" },
  { name: "Subscriptions 1–3", holds: "Agent 1 (Foundry hosted), Agent 2 (AKS), Agent 3 (App Service)" },
  { name: "Subscription 4", holds: "SQL MCP server (Data API builder) and Azure SQL" },
];

const FLOW = [
  "The user asks an agent from Teams, Microsoft 365 Copilot or a web app, signed in with Entra.",
  "The agent's model client calls APIM in the AI platform subscription. The call travels spoke → hub → AI platform over private endpoints.",
  "APIM applies token limits and caching. For a Foundry model it calls Foundry privately in the same subscription; for Anthropic or Bedrock it sends the call out through the Egress subscription's firewall.",
  "The model picks a tool. The agent's identity package exchanges the user token for an on-behalf-of token carrying the user and the agent identity.",
  "The MCP client calls APIM again (internal MCP). APIM validates the token, checks the agent, logs the call and forwards it through the hub to the SQL MCP server in Subscription 4.",
  "The SQL MCP server runs the query as the user; Azure SQL applies the user's role and row-level security.",
  "A partner's agent follows a different path: partner tenant → Front Door in the Ingress subscription → APIM's partner product → the same MCP tools, using its own model.",
];

export function AgentRuntimeTooling() {
  const blueprint = AZURE;
  return (
    <div className="border-t border-slate-200 py-8">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-semibold text-slate-900">Agent runtime and tooling</h2>
        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">Agent governance, built for real</span>
      </div>
      <p className="mt-3 text-slate-600">
        The governance design above, implemented as a hub-and-spoke landing zone. Three agents run on different stacks
        in their own subscriptions. API Management and Foundry share an AI platform subscription. Ingress and egress
        each have their own subscription at the edge, and every subscription peers to the hub. Anthropic, Bedrock and
        partner organisations stay outside, reachable only through the edge. Click any package or link to open it.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2" role="tablist" aria-label="Cloud">
        {CLOUDS.map((cloud) => (
          <button
            key={cloud.name}
            type="button"
            role="tab"
            aria-selected={cloud.blueprint === blueprint}
            disabled={!cloud.blueprint}
            className={`rounded-full px-3.5 py-1 text-sm font-semibold ${
              cloud.blueprint === blueprint ? "bg-slate-900 text-white" : "cursor-not-allowed border border-dashed border-slate-300 text-slate-400"
            }`}
          >
            {cloud.name}
            {!cloud.blueprint && <span className="ml-1.5 text-[10px] font-medium uppercase">soon</span>}
          </button>
        ))}
      </div>

      <figure className="mt-4">
        <RuntimeMap blueprint={blueprint} />
        <figcaption className="mt-3 text-center text-sm text-slate-500">
          Dashed boxes are subscriptions. The hub&apos;s mini-map mirrors the layout around it; arrow knobs show traffic
          crossing between neighbours. Numbered badges are the five governance checkpoints.
        </figcaption>
      </figure>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Subscriptions and what they hold</h3>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {SUBSCRIPTIONS.map((sub) => (
          <div key={sub.name} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <p className="font-semibold text-slate-900">{sub.name}</p>
            <p className="text-sm text-slate-600">{sub.holds}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">One gateway, three channels</h3>
      <p className="mt-3 text-slate-600">
        API Management, in the AI platform subscription, is the only path to tools and models. Each channel is a
        separate set of APIs and policies.
      </p>
      <ChannelCards blueprint={blueprint} />

      <h3 className="mt-8 text-lg font-semibold text-slate-900">Packages, agent by agent</h3>
      <PackageTable blueprint={blueprint} />

      <h3 className="mt-8 text-lg font-semibold text-slate-900">One request, end to end</h3>
      <ol className="mt-4 space-y-2">
        {FLOW.map((step, i) => (
          <li key={step} className="flex gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-semibold">Check before you build</p>
        <p className="mt-1">
          Several pieces are new or in preview (Foundry hosted agents, Entra Agent ID, Agent 365, Data API builder 2.0),
          and package names have changed during previews. Also confirm that APIM&apos;s LLM policies support the request
          formats of the Anthropic and Bedrock APIs you use. Claude Managed Agents isn&apos;t available on Foundry,
          which is why agent 2 runs its own loop with the Anthropic SDK on AKS.
        </p>
      </div>
    </div>
  );
}
