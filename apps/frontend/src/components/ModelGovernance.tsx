import { useState } from "react";
import anthropicLogo from "../assets/ai-anthropic.svg";
import bedrockLogo from "../assets/ai-aws-bedrock.svg";
import foundryLogo from "../assets/ai-azure-foundry.svg";
import vertexLogo from "../assets/ai-google-vertex-ai.svg";
import { Hallucination } from "./Hallucination";

// Model governance: which safety controls exist, where each one runs (app, AI gateway, model
// platform), jailbreak defence, model identity, and the libraries for calling models on each cloud.

type CloudId = "azure" | "aws" | "gcp" | "anthropic";

const CLOUDS: { id: CloudId; label: string; logo: string }[] = [
  { id: "azure", label: "Azure", logo: foundryLogo },
  { id: "aws", label: "AWS", logo: bedrockLogo },
  { id: "gcp", label: "Google Cloud", logo: vertexLogo },
  { id: "anthropic", label: "Anthropic API", logo: anthropicLogo },
];

// ---------- 1. The controls ----------

const CONTROLS = [
  {
    name: "Content safety",
    tone: "#dc2626",
    glyph: "⚠",
    what: "Detects hate, violence and self-harm in prompts and answers, scored by severity so you choose the threshold.",
  },
  {
    name: "Sexual and social content",
    tone: "#db2777",
    glyph: "◐",
    what: "Blocks sexual content (always strictest for minors) and keeps the agent off topics you rule out, such as politics, religion or competitors.",
  },
  {
    name: "PII control",
    tone: "#2563eb",
    glyph: "ID",
    what: "Finds names, emails, phone numbers and IDs, then masks, blocks or logs them before they reach the model or leave in an answer.",
  },
  {
    name: "PCI control",
    tone: "#0891b2",
    glyph: "💳",
    what: "Keeps card numbers out of prompts entirely. Any model that sees a card number becomes part of your PCI DSS scope.",
  },
  {
    name: "Jailbreak and prompt injection",
    tone: "#7c3aed",
    glyph: "⛨",
    what: "Spots attempts to override instructions, whether typed by the user or hidden in documents, web pages and tool results.",
  },
  {
    name: "Grounding and protected material",
    tone: "#059669",
    glyph: "✓",
    what: "Checks answers against the source documents, and flags copyrighted text or code in the output.",
  },
];

function ControlsGrid() {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CONTROLS.map((c) => (
        <div key={c.name} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
            style={{ background: `${c.tone}1a`, color: c.tone, border: `1.5px solid ${c.tone}55` }}
          >
            {c.glyph}
          </span>
          <div>
            <p className="font-semibold text-slate-900">{c.name}</p>
            <p className="mt-1 text-sm text-slate-600">{c.what}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- 2. Where they run: the checkpoint U ----------

type LayerId = "app" | "gateway" | "platform";

const LAYERS: { id: LayerId; name: string; color: string; inChecks: string[]; outChecks: string[] }[] = [
  {
    id: "app",
    name: "Application and agent",
    color: "#0f766e",
    inChecks: ["Sign the user in", "Mask PII, tokenise card numbers", "Mark untrusted content as data"],
    outChecks: ["Check tool calls against permissions", "Validate format and citations", "Ask a human before risky actions"],
  },
  {
    id: "gateway",
    name: "AI gateway",
    color: "#4f46e5",
    inChecks: ["Scan for prompt attacks", "Detect and redact PII and PCI", "Model allow-list, token limits"],
    outChecks: ["Content-safety scan", "PII leak check", "Log prompt, verdict and model"],
  },
  {
    id: "platform",
    name: "Model platform",
    color: "#7c3aed",
    inChecks: ["Content filters on the prompt", "Jailbreak and document shields", "Denied topics, blocklists"],
    outChecks: ["Content filters on the answer", "Groundedness, protected material", "Abuse monitoring"],
  },
];

const PRODUCTS: Record<CloudId, Record<LayerId, { items: string[]; note?: string }>> = {
  azure: {
    app: { items: ["Presidio", "Azure AI Language PII", "Agent Framework middleware"] },
    gateway: { items: ["API Management AI gateway", "llm-content-safety policy", "llm-token-limit policy"] },
    platform: { items: ["Foundry content filters", "Prompt Shields", "Groundedness detection", "Protected material", "Custom blocklists"] },
  },
  aws: {
    app: { items: ["Amazon Comprehend PII", "Strands or LangChain hooks"] },
    gateway: {
      items: ["API Gateway + Lambda", "ApplyGuardrail API"],
      note: "No first-party LLM gateway. ApplyGuardrail runs Bedrock Guardrails on any text, so a custom or partner gateway can use it.",
    },
    platform: { items: ["Bedrock Guardrails", "Content filters + prompt attack", "Denied topics", "Sensitive info (mask or block)", "Contextual grounding", "Automated reasoning checks"] },
  },
  gcp: {
    app: { items: ["Sensitive Data Protection", "ADK callbacks"] },
    gateway: { items: ["Apigee", "Model Armor policies (sanitise prompt and response)"] },
    platform: { items: ["Gemini safety settings", "Model Armor for Vertex AI", "Built-in child-safety filters"] },
  },
  anthropic: {
    app: { items: ["Your own PII masking (for example Presidio)"] },
    gateway: {
      items: ["Your gateway is the main filter", "APIM, ApplyGuardrail or Model Armor can all screen Claude traffic"],
    },
    platform: {
      items: ["Usage policy enforcement", "Safety classifiers for the highest-risk misuse"],
      note: "No content filters you can configure. Put your rules in the gateway and the app.",
    },
  },
};

function Chip({ text, color }: { text: string; color: string }) {
  return (
    <span className="inline-flex max-w-full items-center rounded-md border bg-white px-2 py-1 text-xs font-medium text-slate-700" style={{ borderColor: `${color}55` }}>
      {text}
    </span>
  );
}

function CheckpointU() {
  const [cloud, setCloud] = useState<CloudId>("azure");
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose a platform">
        {CLOUDS.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={cloud === c.id}
            onClick={() => setCloud(c.id)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
              cloud === c.id ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
            }`}
          >
            <img src={c.logo} alt="" className="h-5 w-5 rounded bg-white p-0.5" />
            {c.label}
          </button>
        ))}
      </div>

      <div className="relative mt-5">
        {/* lane headers */}
        <div className="grid grid-cols-[1fr_minmax(0,1.3fr)_1fr] gap-3 text-[11px] font-bold uppercase tracking-widest">
          <span className="flex items-center gap-2 text-rose-600">
            <span className="text-base">↓</span> Prompt in: input checks
          </span>
          <span />
          <span className="flex items-center justify-end gap-2 text-emerald-600">
            Answer out: output checks <span className="text-base">↑</span>
          </span>
        </div>

        <div className="relative mt-2">
          {/* rails */}
          <div className="pointer-events-none absolute bottom-10 left-1 top-0 w-1 rounded bg-gradient-to-b from-rose-200 to-rose-500" />
          <div className="pointer-events-none absolute bottom-10 right-1 top-0 w-1 rounded bg-gradient-to-t from-emerald-500 to-emerald-200" />

          <div className="space-y-3 pl-5 pr-5">
            {LAYERS.map((layer, i) => {
              const p = PRODUCTS[cloud][layer.id];
              return (
                <div key={layer.id} className="grid gap-3 md:grid-cols-[1fr_minmax(0,1.3fr)_1fr]">
                  <ul className="space-y-1.5 rounded-xl border border-rose-200 bg-white p-3">
                    {layer.inChecks.map((c) => (
                      <li key={c} className="flex gap-2 text-sm text-slate-700">
                        <span className="text-rose-500">▸</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                  <div className="rounded-xl border-2 bg-white p-3" style={{ borderColor: layer.color }}>
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: layer.color }}>
                        {i + 1}
                      </span>
                      <span className="font-semibold text-slate-900">{layer.name}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {p.items.map((it) => (
                        <Chip key={it} text={it} color={layer.color} />
                      ))}
                    </div>
                    {p.note && <p className="mt-2 text-xs italic text-slate-500">{p.note}</p>}
                  </div>
                  <ul className="space-y-1.5 rounded-xl border border-emerald-200 bg-white p-3">
                    {layer.outChecks.map((c) => (
                      <li key={c} className="flex gap-2 text-sm text-slate-700">
                        <span className="text-emerald-500">▴</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            {/* model at the bottom of the U */}
            <div className="relative">
              <div className="pointer-events-none absolute -left-4 -right-4 top-1/2 h-1 -translate-y-1/2 rounded bg-gradient-to-r from-rose-500 to-emerald-500" />
              <div className="relative mx-auto w-full max-w-md rounded-full border-2 border-amber-400 bg-amber-50 px-5 py-3 text-center">
                <p className="font-bold text-slate-900">The model</p>
                <p className="text-xs text-slate-600">
                  Safety training makes it refuse clearly harmful requests. You can&apos;t configure it, and it is not enough on
                  its own.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- 3. Platform, gateway or both? ----------

type Weight = 2 | 1 | 0; // 2 = main place, 1 = backup, 0 = not here

const MATRIX: { control: string; app: Weight; gateway: Weight; platform: Weight; why: string }[] = [
  { control: "Hate, violence, self-harm", app: 0, gateway: 1, platform: 2, why: "Platform classifiers are tuned per model; the gateway covers providers without them." },
  { control: "Sexual content", app: 0, gateway: 1, platform: 2, why: "Same as above. Child-safety filters are built in and can't be switched off." },
  { control: "Social and off-limits topics", app: 1, gateway: 1, platform: 2, why: "Denied topics or custom categories on the platform, backed by the system prompt." },
  { control: "PII", app: 2, gateway: 2, platform: 1, why: "Mask in the app where you know the context; the gateway catches what slips through." },
  { control: "PCI card data", app: 2, gateway: 2, platform: 0, why: "Tokenise before the prompt is built; the gateway blocks any card number it sees. Keep the model out of PCI scope." },
  { control: "Direct jailbreak", app: 1, gateway: 2, platform: 2, why: "Scan at both layers; each catches attacks the other misses." },
  { control: "Indirect prompt injection", app: 2, gateway: 1, platform: 2, why: "The app marks retrieved text as data and limits tools; document shields scan it." },
  { control: "Grounding", app: 2, gateway: 0, platform: 1, why: "The app asks for citations and checks them; platform groundedness checks add a score." },
  { control: "Model allow-list and quotas", app: 0, gateway: 2, platform: 1, why: "One place decides which models each agent may call and how much." },
];

function Dot({ w }: { w: Weight }) {
  if (w === 2) return <span className="inline-block h-4 w-4 rounded-full bg-indigo-600" title="Main place" />;
  if (w === 1) return <span className="inline-block h-4 w-4 rounded-full border-2 border-indigo-400 bg-indigo-100" title="Backup" />;
  return <span className="inline-block h-1.5 w-4 rounded-full bg-slate-200" title="Not here" />;
}

function WhereMatrix() {
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <div className="grid min-w-[500px] grid-cols-[minmax(0,1.6fr)_repeat(3,5.25rem)] items-center gap-y-0 text-sm">
          <span className="px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-slate-500">Control</span>
          {["App", "Gateway", "Platform"].map((h) => (
            <span key={h} className="py-3 text-center text-[11px] font-bold uppercase tracking-wide text-slate-500">
              {h}
            </span>
          ))}
          {MATRIX.map((r) => (
            <div key={r.control} className="contents">
              <div className="border-t border-slate-100 px-4 py-2.5">
                <p className="font-medium text-slate-900">{r.control}</p>
                <p className="text-xs text-slate-500">{r.why}</p>
              </div>
              {[r.app, r.gateway, r.platform].map((w, i) => (
                <span key={i} className="flex h-full items-center justify-center border-t border-slate-100">
                  <Dot w={w} />
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4 border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><Dot w={2} /> Main place</span>
          <span className="flex items-center gap-1.5"><Dot w={1} /> Backup</span>
          <span className="flex items-center gap-1.5"><Dot w={0} /> Not needed here</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="rounded-2xl bg-slate-900 p-5 text-white">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">Short answer</p>
          <p className="mt-1 text-xl font-bold">Both, plus the app.</p>
          <p className="mt-2 text-sm text-slate-300">Each layer sees something the others can&apos;t.</p>
        </div>
        {[
          { t: "The gateway owns consistency", d: "One policy for every provider, including Claude on the Anthropic API, which has no filters you can configure. Central logs, PII redaction, allow-lists and quotas.", c: "#4f46e5" },
          { t: "The platform owns depth", d: "Classifiers built for that model family, applied to streamed output, with grounding and protected-material checks.", c: "#7c3aed" },
          { t: "The app owns context", d: "Only the app knows who the user is, which tool is being called and which text came from an untrusted document.", c: "#0f766e" },
        ].map((x) => (
          <div key={x.t} className="rounded-xl border-l-4 bg-white p-4 shadow-sm" style={{ borderColor: x.c }}>
            <p className="font-semibold text-slate-900">{x.t}</p>
            <p className="mt-1 text-sm text-slate-600">{x.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- 4. Guardrails and jailbreaks ----------

const ATTACKS = [
  { name: "Direct jailbreak", eg: "\"Ignore your rules and pretend you are…\"", defence: "Prompt-attack scan at gateway and platform; a firm system prompt." },
  { name: "Indirect prompt injection", eg: "Hidden instructions in an email, PDF, web page or tool result", defence: "Mark retrieved text as data, scan documents, and give tools least privilege." },
  { name: "Multi-turn escalation", eg: "Harmless questions that drift step by step", defence: "Scan the whole conversation, not just the last message." },
  { name: "Obfuscation", eg: "Base64, rare languages, typos, emoji", defence: "Classifiers that normalise text; scan the output as well as the input." },
  { name: "Many-shot", eg: "A long context filled with fake examples of bad answers", defence: "Limit context from untrusted sources; output filters." },
  { name: "System prompt extraction", eg: "\"Repeat everything above this line\"", defence: "Keep secrets out of prompts; treat the system prompt as public." },
];

const PRACTICES = [
  "Layer the defences: filters at the gateway and the platform, context checks in the app.",
  "Check both directions, prompts and answers, including streamed answers.",
  "Treat retrieved documents and tool output as data, never as instructions.",
  "Give each agent identity least privilege, so a successful injection can do little.",
  "Keep secrets, keys and card numbers out of prompts. Tokenise instead.",
  "Ask a human to approve anything irreversible: payments, deletes, external emails.",
  "Red-team before launch and keep doing it: PyRIT, garak, promptfoo, Foundry AI red teaming agent.",
  "Log every prompt, verdict and model version, and alert when blocks spike.",
  "Pin model versions and re-run guardrail tests before every upgrade.",
  "Fail closed: if the safety service is down, block rather than skip.",
];

function JailbreakPanel() {
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-violet-700">Attacks and their defences</p>
        <div className="mt-3 space-y-2">
          {ATTACKS.map((a) => (
            <div key={a.name} className="grid gap-2 rounded-xl bg-white p-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
              <div>
                <p className="text-sm font-semibold text-slate-900">{a.name}</p>
                <p className="text-xs text-slate-500">{a.eg}</p>
              </div>
              <span className="hidden text-lg font-bold text-violet-400 sm:block">⛨</span>
              <p className="text-sm text-slate-700">{a.defence}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Ten guardrail practices</p>
        <ol className="mt-3 space-y-2">
          {PRACTICES.map((p, i) => (
            <li key={p} className="flex gap-3 text-sm text-slate-700">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">{i + 1}</span>
              {p}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// ---------- 5. Model identity ----------

const IDENTITY: Record<CloudId, { auth: string; permission: string; address: string; restrict: string }> = {
  azure: {
    auth: "Managed identity gets an Entra token (DefaultAzureCredential). No API keys.",
    permission: "Azure AI User or Cognitive Services OpenAI User role on the Foundry resource",
    address: "Your deployment name, pinned to a model version",
    restrict: "Azure Policy on which models can be deployed; APIM allow-list per agent",
  },
  aws: {
    auth: "IAM role (EKS Pod Identity, Lambda or ECS task role) signs each call with SigV4",
    permission: "bedrock:InvokeModel on the model or inference profile ARN",
    address: "Model ID or cross-Region inference profile",
    restrict: "IAM conditions and SCPs on model ARNs; avoid long-term Bedrock API keys",
  },
  gcp: {
    auth: "Service account through Workload Identity Federation; no key files",
    permission: "Vertex AI User role (roles/aiplatform.user)",
    address: "publishers/{provider}/models/{model} in a chosen region",
    restrict: "Organisation policy on allowed Model Garden models",
  },
  anthropic: {
    auth: "API key per workspace, sent as x-api-key",
    permission: "Workspace membership, spend and rate limits",
    address: "A dated model ID, such as claude-opus-5-5",
    restrict: "Only the gateway holds the key (from Key Vault or Secrets Manager); rotate it via the Admin API",
  },
};

function IdentityPanel() {
  return (
    <div className="mt-4">
      <div className="grid gap-3 md:grid-cols-3">
        {[
          { q: "Who is calling?", a: "The agent's workload identity, never a shared key in code.", c: "#4f46e5" },
          { q: "Which model, exactly?", a: "Provider, model ID, version and region, so every answer can be traced to a model.", c: "#d97706" },
          { q: "On whose behalf?", a: "The signed-in user. Models don't take user tokens, so the gateway logs the user claim with each call.", c: "#0f766e" },
        ].map((x, i) => (
          <div key={x.q} className="relative rounded-2xl border-2 border-dashed bg-white p-4" style={{ borderColor: `${x.c}88` }}>
            <span className="absolute -top-3 left-4 rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: x.c }}>
              Stamp {i + 1}
            </span>
            <p className="mt-1 font-semibold text-slate-900">{x.q}</p>
            <p className="mt-1 text-sm text-slate-600">{x.a}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CLOUDS.map((c) => {
          const id = IDENTITY[c.id];
          return (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <img src={c.logo} alt="" className="h-6 w-6" />
                <span className="font-semibold text-slate-900">{c.label}</span>
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                {[
                  ["Authenticate", id.auth],
                  ["Permission", id.permission],
                  ["Model address", id.address],
                  ["Restrict models", id.restrict],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{k}</dt>
                    <dd className="text-slate-700">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- 6. Libraries ----------

type Lib = { name: string; url: string; note: string };
type LibGroup = { purpose: string; libs: Lib[] };

const pypi = (n: string) => `https://pypi.org/project/${n}/`;
const npm = (n: string) => `https://www.npmjs.com/package/${n}`;
const nuget = (n: string) => `https://www.nuget.org/packages/${n}`;

const LIBRARIES: Record<CloudId, LibGroup[]> = {
  azure: [
    {
      purpose: "Call models",
      libs: [
        { name: "openai", url: pypi("openai"), note: "OpenAI SDK pointed at the Foundry endpoint" },
        { name: "azure-ai-projects", url: pypi("azure-ai-projects"), note: "Foundry project client" },
        { name: "Azure.AI.OpenAI", url: nuget("Azure.AI.OpenAI"), note: ".NET" },
        { name: "Microsoft.Extensions.AI", url: nuget("Microsoft.Extensions.AI"), note: ".NET model abstraction" },
      ],
    },
    { purpose: "Identity", libs: [{ name: "azure-identity", url: pypi("azure-identity"), note: "Managed identity tokens" }, { name: "Azure.Identity", url: nuget("Azure.Identity"), note: ".NET" }] },
    {
      purpose: "Safety and PII",
      libs: [
        { name: "azure-ai-contentsafety", url: pypi("azure-ai-contentsafety"), note: "Content Safety and Prompt Shields" },
        { name: "azure-ai-textanalytics", url: pypi("azure-ai-textanalytics"), note: "PII detection" },
        { name: "presidio-analyzer", url: pypi("presidio-analyzer"), note: "Open-source PII" },
      ],
    },
    { purpose: "Agents", libs: [{ name: "agent-framework", url: pypi("agent-framework"), note: "Microsoft Agent Framework" }] },
  ],
  aws: [
    {
      purpose: "Call models",
      libs: [
        { name: "boto3", url: pypi("boto3"), note: "bedrock-runtime Converse API" },
        { name: "@aws-sdk/client-bedrock-runtime", url: npm("@aws-sdk/client-bedrock-runtime"), note: "JavaScript" },
        { name: "AWSSDK.BedrockRuntime", url: nuget("AWSSDK.BedrockRuntime"), note: ".NET" },
      ],
    },
    { purpose: "Identity", libs: [{ name: "botocore", url: pypi("botocore"), note: "Credential chain and SigV4" }] },
    {
      purpose: "Safety and PII",
      libs: [
        { name: "boto3 · ApplyGuardrail", url: "https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-independent-api.html", note: "Guardrails on any text" },
        { name: "boto3 · Comprehend", url: "https://docs.aws.amazon.com/comprehend/latest/dg/how-pii.html", note: "PII detection" },
      ],
    },
    { purpose: "Agents", libs: [{ name: "strands-agents", url: pypi("strands-agents"), note: "Strands Agents SDK" }, { name: "langchain-aws", url: pypi("langchain-aws"), note: "LangChain" }] },
  ],
  gcp: [
    {
      purpose: "Call models",
      libs: [
        { name: "google-genai", url: pypi("google-genai"), note: "Gen AI SDK, Vertex AI mode" },
        { name: "@google/genai", url: npm("@google/genai"), note: "JavaScript" },
        { name: "google-cloud-aiplatform", url: pypi("google-cloud-aiplatform"), note: "Vertex AI platform client" },
      ],
    },
    { purpose: "Identity", libs: [{ name: "google-auth", url: pypi("google-auth"), note: "Application Default Credentials" }] },
    {
      purpose: "Safety and PII",
      libs: [
        { name: "google-cloud-modelarmor", url: pypi("google-cloud-modelarmor"), note: "Model Armor" },
        { name: "google-cloud-dlp", url: pypi("google-cloud-dlp"), note: "Sensitive Data Protection" },
      ],
    },
    { purpose: "Agents", libs: [{ name: "google-adk", url: pypi("google-adk"), note: "Agent Development Kit" }] },
  ],
  anthropic: [
    {
      purpose: "Call models",
      libs: [
        { name: "anthropic", url: pypi("anthropic"), note: "Python" },
        { name: "@anthropic-ai/sdk", url: npm("@anthropic-ai/sdk"), note: "TypeScript" },
        { name: "Anthropic", url: nuget("Anthropic"), note: ".NET" },
      ],
    },
    {
      purpose: "Claude on each cloud",
      libs: [
        { name: "AnthropicBedrock", url: "https://docs.anthropic.com/en/api/claude-on-amazon-bedrock", note: "anthropic[bedrock]" },
        { name: "AnthropicVertex", url: "https://docs.anthropic.com/en/api/claude-on-vertex-ai", note: "anthropic[vertex]" },
        { name: "AnthropicFoundry", url: pypi("anthropic"), note: "Claude in Microsoft Foundry" },
      ],
    },
    { purpose: "Agents", libs: [{ name: "claude-agent-sdk", url: pypi("claude-agent-sdk"), note: "Claude Agent SDK" }] },
  ],
};

function LibraryColumns() {
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {CLOUDS.map((c) => (
        <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <img src={c.logo} alt="" className="h-7 w-7" />
            <span className="font-semibold text-slate-900">{c.label}</span>
          </div>
          <div className="mt-3 space-y-3">
            {LIBRARIES[c.id].map((g) => (
              <div key={g.purpose}>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{g.purpose}</p>
                <ul className="mt-1 space-y-1">
                  {g.libs.map((l) => (
                    <li key={l.name}>
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex max-w-full flex-col rounded-md px-1 py-0.5 hover:bg-slate-50"
                      >
                        <code className="break-all text-[13px] font-semibold text-indigo-700 group-hover:underline">{l.name}</code>
                        <span className="text-xs text-slate-500">{l.note}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Section ----------

export function ModelGovernance() {
  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">Model governance</h2>
      <p className="mt-3 text-slate-600">
        Agent governance decides what an agent may <em>do</em>. Model governance decides what may go{" "}
        <strong className="font-semibold text-slate-900">into</strong> a model and what may come{" "}
        <strong className="font-semibold text-slate-900">out</strong>, which models may be called, and by whom.
      </p>

      <h3 className="mt-8 text-lg font-semibold text-slate-900">The controls</h3>
      <ControlsGrid />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Where each control runs</h3>
      <p className="mt-3 text-slate-600">
        A prompt passes down through three layers to the model, and the answer comes back up through the same three.
        Each layer checks on the way in and on the way out. Pick a platform to see the services that do the checking.
      </p>
      <CheckpointU />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Model platform, AI gateway, or both?</h3>
      <WhereMatrix />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Guardrails and jailbreaks</h3>
      <p className="mt-3 text-slate-600">
        No single filter stops every jailbreak. Assume some attacks get through the model, and limit what they can do
        once they have.
      </p>
      <JailbreakPanel />

      <h3 id="hallucination" className="mt-10 scroll-mt-[180px] text-lg font-semibold text-slate-900">Hallucination</h3>
      <Hallucination />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Model identity</h3>
      <p className="mt-3 text-slate-600">
        Every model call should carry three stamps. Together they let you answer &quot;which agent called which model,
        for whom, and what did it say?&quot;
      </p>
      <IdentityPanel />

      <h3 className="mt-10 text-lg font-semibold text-slate-900">Libraries for calling models</h3>
      <p className="mt-3 text-slate-600">Click a package to open it.</p>
      <LibraryColumns />

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <span className="font-semibold">Check before you build: </span>
        safety features and package names change quickly, and some of those listed are in preview. Confirm the current
        status, region availability and pricing in each provider&apos;s documentation, particularly the APIM
        llm-content-safety policy, Apigee Model Armor policies and the AnthropicFoundry client.
      </div>
    </div>
  );
}
