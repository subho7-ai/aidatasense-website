import bedrockIcon from "../assets/ai-aws-bedrock.svg";
import foundryIcon from "../assets/ai-azure-foundry.svg";
import vertexIcon from "../assets/ai-google-vertex-ai.svg";
import { Icon, SvgIcon } from "./diagramIcons";

// "The AI stack, vendor by vendor": a robot whose body parts are the layers of the
// stack, each wired out to a card listing that layer's tools from each vendor.
// Product names as of Nov 2026.

type Vendor = "aws" | "azure" | "google" | "oss";

const VENDORS: { key: Vendor; name: string; logo?: string }[] = [
  { key: "aws", name: "AWS", logo: bedrockIcon },
  { key: "azure", name: "Microsoft Azure", logo: foundryIcon },
  { key: "google", name: "Google Cloud", logo: vertexIcon },
  { key: "oss", name: "Open source" },
];

const PALETTE = {
  orange: { petal: "#ffedd5", stroke: "#ea580c", head: "#fff7ed", text: "#9a3412" },
  green: { petal: "#dcfce7", stroke: "#16a34a", head: "#f0fdf4", text: "#166534" },
  blue: { petal: "#dbeafe", stroke: "#2563eb", head: "#eff6ff", text: "#1e40af" },
  violet: { petal: "#ede9fe", stroke: "#7c3aed", head: "#f5f3ff", text: "#5b21b6" },
};

type Category = {
  title: string;
  part: string;
  color: keyof typeof PALETTE;
  tools: Record<Vendor, string>;
};

// Ordered clockwise around the robot, starting with the card above its head.
const CATEGORIES: Category[] = [
  {
    title: "Models & serving",
    part: "the brain",
    color: "green",
    tools: {
      aws: "Bedrock · Amazon Nova · SageMaker AI",
      azure: "Foundry Models · Azure OpenAI",
      google: "Gemini · Vertex AI Model Garden",
      oss: "Llama · Qwen · DeepSeek · vLLM · Ollama",
    },
  },
  {
    title: "Multi-agent systems",
    part: "the antenna",
    color: "orange",
    tools: {
      aws: "Bedrock multi-agent · Strands",
      azure: "Agent Framework workflows",
      google: "ADK multi-agent · A2A protocol",
      oss: "LangGraph supervisor · CrewAI",
    },
  },
  {
    title: "AI gateway",
    part: "the headset",
    color: "green",
    tools: {
      aws: "Bedrock prompt routing · API Gateway",
      azure: "API Management AI gateway",
      google: "Apigee AI gateway",
      oss: "LiteLLM · Portkey · Envoy AI Gateway",
    },
  },
  {
    title: "MCP & tool access",
    part: "the hands",
    color: "blue",
    tools: {
      aws: "AgentCore Gateway · AWS MCP Servers",
      azure: "API Management MCP · Azure MCP Server",
      google: "ADK MCP tools · MCP Toolbox",
      oss: "MCP SDKs · FastMCP",
    },
  },
  {
    title: "RAG & vector search",
    part: "the memory",
    color: "orange",
    tools: {
      aws: "Knowledge Bases · OpenSearch · S3 Vectors",
      azure: "Azure AI Search · Foundry IQ",
      google: "Vertex AI Search · RAG Engine",
      oss: "Qdrant · Milvus · Weaviate · pgvector",
    },
  },
  {
    title: "Agent frameworks",
    part: "the core loop",
    color: "violet",
    tools: {
      aws: "Bedrock AgentCore · Strands Agents",
      azure: "Foundry Agent Service · Agent Framework",
      google: "ADK · Vertex AI Agent Engine",
      oss: "LangGraph · CrewAI · LlamaIndex",
    },
  },
  {
    title: "Fine-tuning",
    part: "the training gear",
    color: "green",
    tools: {
      aws: "Bedrock custom models · SageMaker AI",
      azure: "Foundry fine-tuning",
      google: "Vertex AI model tuning",
      oss: "Unsloth · Axolotl · Hugging Face TRL",
    },
  },
  {
    title: "Evals",
    part: "the self-check gauge",
    color: "blue",
    tools: {
      aws: "Bedrock Evaluations",
      azure: "Foundry evaluations",
      google: "Vertex AI Gen AI evaluation",
      oss: "promptfoo · DeepEval · Ragas",
    },
  },
  {
    title: "Guardrails",
    part: "the shield",
    color: "orange",
    tools: {
      aws: "Bedrock Guardrails",
      azure: "AI Content Safety · Prompt Shields",
      google: "Model Armor",
      oss: "NeMo Guardrails · Llama Guard",
    },
  },
  {
    title: "Observability",
    part: "the eyes",
    color: "blue",
    tools: {
      aws: "AgentCore Observability · CloudWatch",
      azure: "Foundry observability · App Insights",
      google: "Agent Engine tracing · Cloud Trace",
      oss: "Langfuse · Arize Phoenix · OpenTelemetry",
    },
  },
];

// Geometry
const W = 1200;
const CX = 600;
const CY = 430;
const CARD_W = 340;
const CARD_H = 150;
const HEAD_H = 34;
const ROW_H = 27;
const SIDE_GAP = 22;
const BOTTOM_Y = 671;
const HEIGHT = BOTTOM_Y + CARD_H + 14;

const BODY = { fill: "#f8fafc", stroke: "#334155", metal: "#e2e8f0" };

type Point = { x: number; y: number };

// Slot 0 is above the robot, 1–4 run down the right, 5 is below, 6–9 run up the left.
function cardPlacement(index: number): { x: number; y: number; anchor: Point } {
  const sideTop = CY - (4 * CARD_H + 3 * SIDE_GAP) / 2;
  if (index === 0) {
    const x = CX - CARD_W / 2;
    return { x, y: 14, anchor: { x: CX, y: 14 + CARD_H } };
  }
  if (index === 5) {
    const x = CX - CARD_W / 2;
    return { x, y: BOTTOM_Y, anchor: { x: CX, y: BOTTOM_Y } };
  }
  if (index >= 1 && index <= 4) {
    const y = sideTop + (index - 1) * (CARD_H + SIDE_GAP);
    const x = W - CARD_W - 12;
    return { x, y, anchor: { x, y: y + CARD_H / 2 } };
  }
  const y = sideTop + (9 - index) * (CARD_H + SIDE_GAP);
  return { x: 12, y, anchor: { x: 12 + CARD_W, y: y + CARD_H / 2 } };
}

// Where each card's wire leaves the robot, in CATEGORIES order.
const PART_POINTS: Point[] = [
  { x: 600, y: 192 }, // brain, top of the dome
  { x: 692, y: 184 }, // antenna tip
  { x: 693, y: 284 }, // headset
  { x: 799, y: 440 }, // plug in the right hand
  { x: 672, y: 469 }, // memory chip
  { x: 600, y: 438 }, // core loop
  { x: 543, y: 540 }, // knee gear
  { x: 530, y: 472 }, // gauge
  { x: 422, y: 424 }, // shield
  { x: 553, y: 280 }, // left eye
];

function wirePath(index: number) {
  const start = PART_POINTS[index];
  const { anchor } = cardPlacement(index);
  if (index === 0 || index === 5) {
    return `M${start.x} ${start.y} L${anchor.x} ${anchor.y}`;
  }
  const dir = anchor.x > CX ? 1 : -1;
  return `M${start.x} ${start.y} C ${start.x + dir * 55} ${start.y}, ${anchor.x - dir * 60} ${anchor.y}, ${anchor.x} ${anchor.y}`;
}

const tone = (index: number) => PALETTE[CATEGORIES[index].color];

function Robot() {
  const brain = tone(0);
  const antenna = tone(1);
  const headset = tone(2);
  const hand = tone(3);
  const memory = tone(4);
  const core = tone(5);
  const gear = tone(6);
  const gauge = tone(7);
  const shield = tone(8);
  const eyes = tone(9);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* Shadow */}
      <ellipse cx={600} cy={608} rx={110} ry={9} fill="#0f172a" opacity={0.08} />

      {/* Arms (behind the torso) */}
      <path d="M512 376 L470 410 L452 436" fill="none" stroke={BODY.stroke} strokeWidth={17} />
      <path d="M512 376 L470 410 L452 436" fill="none" stroke={BODY.metal} strokeWidth={12} />
      <path d="M688 376 L732 408 L758 436" fill="none" stroke={BODY.stroke} strokeWidth={17} />
      <path d="M688 376 L732 408 L758 436" fill="none" stroke={BODY.metal} strokeWidth={12} />

      {/* Legs and feet */}
      <rect x={540} y={500} width={36} height={86} rx={8} fill={BODY.metal} stroke={BODY.stroke} strokeWidth={2} />
      <rect x={624} y={500} width={36} height={86} rx={8} fill={BODY.metal} stroke={BODY.stroke} strokeWidth={2} />
      <rect x={526} y={582} width={60} height={20} rx={9} fill={BODY.fill} stroke={BODY.stroke} strokeWidth={2} />
      <rect x={614} y={582} width={60} height={20} rx={9} fill={BODY.fill} stroke={BODY.stroke} strokeWidth={2} />

      {/* Knee gear: fine-tuning */}
      <circle cx={558} cy={540} r={14} fill="none" stroke={gear.stroke} strokeWidth={6} strokeDasharray="4 3.3" strokeLinecap="butt" />
      <circle cx={558} cy={540} r={10} fill={gear.petal} stroke={gear.stroke} strokeWidth={2} />
      <circle cx={558} cy={540} r={3} fill={gear.stroke} />

      {/* Torso */}
      <rect x={508} y={352} width={184} height={150} rx={22} fill={BODY.fill} stroke={BODY.stroke} strokeWidth={2.2} />
      <rect x={522} y={366} width={156} height={122} rx={14} fill="none" stroke={BODY.metal} strokeWidth={2} />

      {/* Core loop: agent frameworks */}
      <circle cx={600} cy={408} r={34} fill={core.petal} opacity={0.6} />
      <circle cx={600} cy={408} r={28} fill={core.petal} stroke={core.stroke} strokeWidth={2.5} />
      <path d="M614 404 A15 15 0 1 1 604 393.5" fill="none" stroke={core.stroke} strokeWidth={3} />
      <path d="M600 387 L609 393 L601 400 Z" fill={core.stroke} />

      {/* Gauge: evals */}
      <path d="M530 476 A16 16 0 0 1 562 476 Z" fill={gauge.petal} stroke={gauge.stroke} strokeWidth={2} />
      <line x1={546} y1={476} x2={555} y2={464} stroke={gauge.stroke} strokeWidth={2.5} />
      <circle cx={546} cy={476} r={2.5} fill={gauge.stroke} />

      {/* Memory chip: RAG */}
      <rect x={630} y={456} width={42} height={26} rx={4} fill={memory.petal} stroke={memory.stroke} strokeWidth={2} />
      {[638, 647, 656, 665].map((x) => (
        <line key={x} x1={x} y1={462} x2={x} y2={476} stroke={memory.stroke} strokeWidth={2} />
      ))}

      {/* Shield on the left arm: guardrails */}
      <path
        d="M448 392 L474 402 V424 Q474 446 448 457 Q422 446 422 424 V402 Z"
        fill={shield.petal}
        stroke={shield.stroke}
        strokeWidth={2.4}
      />
      <path d="M437 424 L445 432 L460 414" fill="none" stroke={shield.stroke} strokeWidth={3} />

      {/* Right hand holding a plug: MCP & tools */}
      <circle cx={760} cy={440} r={10} fill={BODY.metal} stroke={BODY.stroke} strokeWidth={2} />
      <rect x={768} y={428} width={22} height={24} rx={5} fill={hand.petal} stroke={hand.stroke} strokeWidth={2.2} />
      <line x1={790} y1={434} x2={799} y2={434} stroke={hand.stroke} strokeWidth={3} />
      <line x1={790} y1={446} x2={799} y2={446} stroke={hand.stroke} strokeWidth={3} />

      {/* Neck */}
      <rect x={584} y={334} width={32} height={20} rx={4} fill={BODY.metal} stroke={BODY.stroke} strokeWidth={2} />

      {/* Antenna: multi-agent */}
      <line x1={664} y1={238} x2={688} y2={200} stroke={BODY.stroke} strokeWidth={3} />
      <circle cx={690} cy={194} r={8} fill={antenna.stroke} />
      <path d="M704 182 Q712 194 704 206" fill="none" stroke={antenna.stroke} strokeWidth={2} />
      <path d="M712 174 Q725 194 712 214" fill="none" stroke={antenna.stroke} strokeWidth={2} opacity={0.6} />

      {/* Head */}
      <rect x={520} y={236} width={160} height={100} rx={24} fill={BODY.fill} stroke={BODY.stroke} strokeWidth={2.2} />

      {/* Glass dome with the brain: models */}
      <path d="M542 237 A58 45 0 0 1 658 237 Z" fill="#f0f9ff" stroke={BODY.stroke} strokeWidth={2} />
      <path
        d="M572 230 C566 214 580 202 594 207 C598 199 612 199 616 207 C630 203 638 216 630 228 Z"
        fill={brain.petal}
        stroke={brain.stroke}
        strokeWidth={2}
      />
      <path d="M600 206 V229 M585 214 Q590 220 586 226 M615 214 Q610 220 614 226" fill="none" stroke={brain.stroke} strokeWidth={1.6} />
      <path d="M552 226 Q556 210 572 202" fill="none" stroke="#fff" strokeWidth={3} opacity={0.9} />

      {/* Eyes: observability */}
      {[568, 632].map((x) => (
        <g key={x}>
          <circle cx={x} cy={280} r={15} fill={eyes.petal} stroke={eyes.stroke} strokeWidth={2.2} />
          <circle cx={x} cy={280} r={6.5} fill={eyes.stroke} />
          <circle cx={x + 2.5} cy={277.5} r={2} fill="#fff" />
        </g>
      ))}

      {/* Mouth */}
      <rect x={578} y={306} width={44} height={13} rx={5} fill={BODY.metal} stroke={BODY.stroke} strokeWidth={1.6} />
      {[589, 600, 611].map((x) => (
        <line key={x} x1={x} y1={306} x2={x} y2={319} stroke={BODY.stroke} strokeWidth={1.2} />
      ))}

      {/* Headset on the right ear: AI gateway */}
      <rect x={677} y={265} width={16} height={38} rx={7} fill={headset.petal} stroke={headset.stroke} strokeWidth={2.2} />
      <path d="M685 303 Q686 328 652 328" fill="none" stroke={headset.stroke} strokeWidth={2.4} />
      <circle cx={649} cy={328} r={4.5} fill={headset.stroke} />
    </g>
  );
}

function VendorMark({ vendor, x, y }: { vendor: (typeof VENDORS)[number]; x: number; y: number }) {
  return vendor.logo ? (
    <image href={vendor.logo} x={x} y={y} width={17} height={17} />
  ) : (
    <SvgIcon name="code" x={x} y={y} size={17} color="#475569" />
  );
}

function ToolCard({ category, index }: { category: Category; index: number }) {
  const { x, y } = cardPlacement(index);
  const colors = PALETTE[category.color];
  return (
    <g>
      <rect x={x} y={y} width={CARD_W} height={CARD_H} rx={12} fill="#fff" stroke={colors.stroke} strokeWidth={1.4} />
      <path
        d={`M${x} ${y + 12} a12 12 0 0 1 12 -12 H${x + CARD_W - 12} a12 12 0 0 1 12 12 V${y + HEAD_H} H${x} Z`}
        fill={colors.head}
      />
      <line x1={x} y1={y + HEAD_H} x2={x + CARD_W} y2={y + HEAD_H} stroke={colors.stroke} strokeOpacity={0.25} />
      <circle cx={x + 20} cy={y + HEAD_H / 2} r={11} fill={colors.stroke} />
      <text x={x + 20} y={y + HEAD_H / 2 + 4} fontSize="10.5" fontWeight="700" fill="#fff" textAnchor="middle">
        {String(index + 1).padStart(2, "0")}
      </text>
      <text x={x + 38} y={y + HEAD_H / 2 + 5} fontSize="14" fontWeight="700" fill={colors.text}>
        {category.title}
      </text>
      <text
        x={x + CARD_W - 12}
        y={y + HEAD_H / 2 + 4}
        fontSize="11"
        fontStyle="italic"
        fill={colors.text}
        opacity={0.75}
        textAnchor="end"
      >
        {category.part}
      </text>
      {VENDORS.map((vendor, row) => {
        const rowY = y + HEAD_H + 8 + row * ROW_H;
        return (
          <g key={vendor.key}>
            <VendorMark vendor={vendor} x={x + 12} y={rowY + 3} />
            <text x={x + 38} y={rowY + 16} fontSize="12.5" fill="#1e293b">
              {category.tools[vendor.key]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function AiVendorMap() {
  return (
    <div className="border-t border-slate-200 py-8">
      <h2 className="text-2xl font-semibold text-slate-900">The AI stack, vendor by vendor</h2>
      <p className="mt-3 text-slate-600">
        Think of a production AI agent as a robot. Each part does one job: the brain is the model, the eyes are
        observability, the shield is guardrails. Follow a wire from any part to see which tool each vendor offers for
        that job.
      </p>

      <figure className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${HEIGHT}`}
            className="h-auto w-full min-w-[760px]"
            role="img"
            aria-label={`An AI agent drawn as a robot, with each body part wired to a layer of the stack. ${CATEGORIES.map(
              (c) =>
                `${c.title}, ${c.part}: AWS ${c.tools.aws}; Azure ${c.tools.azure}; Google Cloud ${c.tools.google}; open source ${c.tools.oss}.`,
            ).join(" ")}`}
            fontFamily="Inter, system-ui, sans-serif"
          >
            <Robot />

            {/* Wires from each part to its card */}
            {CATEGORIES.map((category, index) => {
              const start = PART_POINTS[index];
              const colors = PALETTE[category.color];
              return (
                <g key={category.title}>
                  <path d={wirePath(index)} fill="none" stroke={colors.stroke} strokeWidth={2} strokeOpacity={0.85} />
                  <circle cx={start.x} cy={start.y} r={4} fill="#fff" stroke={colors.stroke} strokeWidth={2} />
                </g>
              );
            })}

            {CATEGORIES.map((category, index) => (
              <ToolCard key={category.title} category={category} index={index} />
            ))}
          </svg>
        </div>
        <figcaption className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-600">
          {VENDORS.map((vendor) => (
            <span key={vendor.key} className="flex items-center gap-1.5">
              {vendor.logo ? (
                <img src={vendor.logo} alt="" className="h-4 w-4" />
              ) : (
                <Icon name="code" className="h-4 w-4 text-slate-500" />
              )}
              {vendor.name}
            </span>
          ))}
        </figcaption>
        <p className="mt-2 text-center text-xs text-slate-500">
          Product names as of November 2026. Vendors rename and merge products often, so check each vendor&apos;s docs
          before you commit.
        </p>
      </figure>
    </div>
  );
}
